import { useState, useContext, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { runTransaction } from 'firebase/firestore';
import { firestore } from '../firebase';
import audioManager from '../audioManager';
import translations from '../translations';
import { LanguageContext } from '../LanguageContext';
import { useFlashMessage } from '../utils/useFlashMessage';
import {
  MAX_NAME_LENGTH,
  MAX_PLAYERS,
  gameRef,
  getActiveGame,
  normalizeGameCode,
  normalizeName,
} from '../utils/game';

class JoinError extends Error {}

// Adds the player in a transaction so two people can't grab the same name at once.
const joinGame = (code, name) =>
  runTransaction(firestore, async (tx) => {
    const ref = gameRef(code);
    const snap = await tx.get(ref);
    if (!snap.exists()) throw new JoinError('gameNotFound');
    const data = snap.data();
    const players = data.players || [];
    const isMine =
      localStorage.getItem('joinedGameCode') === code || localStorage.getItem('gameCode') === code;

    if (players.includes(name)) {
      // Same device coming back (refresh / re-scan) is allowed; someone else with the name is not.
      if (isMine && localStorage.getItem('userName') === name) return data.status;
      throw new JoinError('nameTaken');
    }
    if (data.status === 'started') throw new JoinError('gameAlreadyStarted');
    if (players.length >= MAX_PLAYERS) throw new JoinError('gameFull');

    tx.update(ref, { players: [...players, name] });
    return data.status;
  });

const Join = () => {
  const { gameCode: routeCode } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [inputPlayerName, setInputPlayerName] = useState(
    location.state?.userName || localStorage.getItem('userName') || '',
  );
  const [inputGameCode, setInputGameCode] = useState(routeCode || '');
  const [busy, setBusy] = useState(false);
  const [message, flash] = useFlashMessage();
  const { language } = useContext(LanguageContext);
  const t = translations[language];
  const autoJoinTried = useRef(false);

  const handleJoinGame = async (rawName, rawCode) => {
    const name = normalizeName(rawName);
    const code = normalizeGameCode(rawCode);
    if (!name || !code) {
      audioManager.playFail();
      flash(!name ? t.enterYourName : t.enterGameCode);
      return;
    }

    setBusy(true);
    try {
      // Already playing in a different game (hosted or joined)? Leave that one first.
      const active = await getActiveGame(localStorage.getItem('userName'));
      if (active && active.code !== code) throw new JoinError('alreadyInGame');
      const status = await joinGame(code, name);
      localStorage.setItem('joinedGameCode', code);
      localStorage.setItem('userName', name);
      audioManager.playGameStart();
      navigate(status === 'started' ? `/game/${code}` : `/lobby/${code}`, { state: { userName: name } });
    } catch (error) {
      audioManager.playFail();
      if (error instanceof JoinError) {
        flash(t[error.message]);
      } else {
        console.error('Error joining game:', error);
        flash(t.connectionError);
      }
    } finally {
      setBusy(false);
    }
  };

  // Opening a /join/:code link (e.g. from the QR code) with a saved name joins straight away.
  useEffect(() => {
    if (routeCode && inputPlayerName && !autoJoinTried.current) {
      autoJoinTried.current = true;
      handleJoinGame(inputPlayerName, routeCode);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeCode]);

  const handleSubmit = () => {
    if (busy) return;
    audioManager.playButtonClick();
    if (!inputPlayerName.trim() || !(inputGameCode || routeCode)) {
      audioManager.playFail();
      flash(t.fillAllFields);
      return;
    }
    handleJoinGame(inputPlayerName, routeCode || inputGameCode);
  };

  const handleReturn = () => {
    audioManager.playButtonClick();
    navigate('/choose', { state: { userName: inputPlayerName } });
  };

  return (
    <div className="page">
      {message && <p className="message" role="status">{message}</p>}
      <section className="card">
        <h1 className="title">{t.joinGame}</h1>
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmit();
          }}
        >
          {routeCode ? (
            <p className="code-badge code-badge--small" dir="ltr">{routeCode.toLowerCase()}</p>
          ) : (
            <input
              type="text"
              className="field field--code"
              placeholder={t.enterGameCode}
              aria-label={t.enterGameCode}
              value={inputGameCode}
              maxLength={12}
              dir="ltr"
              autoCapitalize="none"
              autoCorrect="off"
              autoComplete="off"
              spellCheck={false}
              onChange={(e) => setInputGameCode(e.target.value)}
            />
          )}
          <input
            type="text"
            className="field"
            placeholder={t.enterYourName}
            aria-label={t.enterYourName}
            value={inputPlayerName}
            maxLength={MAX_NAME_LENGTH}
            autoComplete="nickname"
            onChange={(e) => setInputPlayerName(e.target.value)}
          />
          <button type="submit" className="btn btn--primary btn--block" disabled={busy}>
            {busy ? '…' : t.joinGame}
          </button>
          <button type="button" className="btn btn--neutral btn--block" onClick={handleReturn}>
            {t.return}
          </button>
        </form>
      </section>
    </div>
  );
};

export default Join;
