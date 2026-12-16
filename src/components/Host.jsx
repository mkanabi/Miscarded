import { useState, useEffect, useContext } from 'react';
import { setDoc, onSnapshot, updateDoc, Timestamp } from 'firebase/firestore';
import { useNavigate, useLocation } from 'react-router-dom';
import { QRCodeCanvas } from 'qrcode.react';
import audioManager from '../audioManager';
import translations from '../translations';
import { LanguageContext } from '../LanguageContext';
import { useFlashMessage } from '../utils/useFlashMessage';
import PlayerList from './PlayerList';
import { MIN_PLAYERS, endGame, gameRef, generateGameCode, getActiveGame } from '../utils/game';

const GAME_TTL_MS = 24 * 60 * 60 * 1000;

// Shared across mounts so React StrictMode's double effect doesn't create two games.
let pendingCreation = null;

const createGame = async (userName) => {
  const code = generateGameCode();
  await setDoc(gameRef(code), {
    host: userName,
    players: [userName],
    status: 'waiting',
    words: [],
    round: 0,
    createdAt: Timestamp.now(),
    // Enable a Firestore TTL policy on `expireAt` to auto-delete abandoned games.
    expireAt: Timestamp.fromMillis(Date.now() + GAME_TTL_MS),
  });
  localStorage.setItem('gameCode', code);
  return code;
};

const getOrCreateGame = async (userName) => {
  const active = await getActiveGame(userName);
  if (active) {
    // Already hosting this one: reuse it.
    if (active.isHost && active.code === localStorage.getItem('gameCode')) {
      return { code: active.code, status: active.data.status };
    }
    // Playing in someone else's game: must leave it before hosting.
    return { elsewhere: active };
  }
  if (!pendingCreation) {
    pendingCreation = createGame(userName).finally(() => {
      pendingCreation = null;
    });
  }
  return { code: await pendingCreation, status: 'waiting' };
};

const Host = () => {
  const location = useLocation();
  const userName = location.state?.userName || localStorage.getItem('userName');
  const [gameCode, setGameCode] = useState('');
  const [players, setPlayers] = useState([userName]);
  const [message, flash] = useFlashMessage();
  const navigate = useNavigate();
  const { language } = useContext(LanguageContext);
  const t = translations[language];

  // Background music plays only while waiting in the lobby.
  useEffect(() => {
    audioManager.enterLobby();
    return () => audioManager.leaveLobby();
  }, []);

  useEffect(() => {
    if (!userName) {
      navigate('/');
      return undefined;
    }

    let cancelled = false;
    let unsubscribe = null;

    getOrCreateGame(userName)
      .then(({ code, status, elsewhere }) => {
        if (cancelled) return;
        if (elsewhere) {
          navigate('/choose', { replace: true });
          return;
        }
        if (status === 'started') {
          navigate(`/game/${code}`);
          return;
        }
        setGameCode(code);
        let lastCount = null;
        unsubscribe = onSnapshot(gameRef(code), (snap) => {
          if (!snap.exists()) return;
          const list = snap.data().players || [];
          audioManager.playersChanged(lastCount, list.length);
          lastCount = list.length;
          setPlayers(list);
        });
      })
      .catch((error) => {
        console.error('Error creating game:', error);
        if (!cancelled) flash(t.connectionError);
      });

    return () => {
      cancelled = true;
      if (unsubscribe) unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userName, navigate]);

  const startGame = async () => {
    audioManager.playButtonClick();
    if (players.length < MIN_PLAYERS) {
      audioManager.playFail();
      flash(t.needPlayers);
      return;
    }

    try {
      await updateDoc(gameRef(gameCode), {
        status: 'started',
        words: [],
        event: { type: 'started', at: Date.now() },
      });
      navigate(`/game/${gameCode}`);
      audioManager.playGameStart();
    } catch (error) {
      console.error('Error starting game:', error);
      flash(t.startGameError);
    }
  };

  const exitGame = async () => {
    audioManager.playButtonClick();
    try {
      if (gameCode) await endGame(gameCode);
    } catch (error) {
      console.error('Error ending game:', error);
    }
    navigate('/choose', { state: { userName } });
  };

  const handleReturn = () => {
    audioManager.playButtonClick();
    navigate('/choose', { state: { userName } });
  };

  const joinUrl = gameCode ? `${window.location.origin}/join/${gameCode}` : '';
  const enough = players.length >= MIN_PLAYERS;

  const copyLink = async () => {
    audioManager.playButtonClick();
    try {
      if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
        await navigator.share({ title: 'MisCarded', url: joinUrl });
        return;
      }
      await navigator.clipboard.writeText(joinUrl);
      flash(t.linkCopied);
    } catch {
      /* user cancelled share / clipboard blocked */
    }
  };

  return (
    <div className="page">
      {message && <p className="message" role="status">{message}</p>}
      <section className="card">
        <p className="eyebrow">{t.gameCode}</p>
        <p className="code-badge" dir="ltr">{gameCode || '· · · · ·'}</p>

        <div className="qr-frame">
          {joinUrl ? <QRCodeCanvas value={joinUrl} size={150} aria-label={t.scanToJoin} /> : <div className="qr-placeholder" />}
        </div>
        <p className="hint">{t.scanToJoin}</p>
        <button className="btn btn--ghost btn--small" onClick={copyLink} disabled={!joinUrl}>
          🔗 {t.copyLink}
        </button>

        <div className="section-head">
          <h2 className="subtitle">{t.players}</h2>
          <span className={`count${enough ? ' count--ok' : ''}`}>{players.length}/{MIN_PLAYERS}+</span>
        </div>
        <PlayerList players={players} host={userName} me={userName} hostLabel={t.host} youLabel={t.you} />
        {!enough && <p className="hint">{t.needPlayers}</p>}

        <div className="actions">
          <button className="btn btn--primary btn--block" onClick={startGame} disabled={!gameCode}>
            ▶ {t.startGame}
          </button>
          <div className="actions__row">
            <button className="btn btn--neutral" onClick={handleReturn}>{t.return}</button>
            <button className="btn btn--danger-outline" onClick={exitGame}>{t.exitGame}</button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Host;
