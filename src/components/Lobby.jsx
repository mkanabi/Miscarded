// src/components/Lobby.jsx
import { useContext, useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { onSnapshot, updateDoc } from 'firebase/firestore';
import audioManager from '../audioManager';
import translations from '../translations';
import { LanguageContext } from '../LanguageContext';
import { useFlashMessage } from '../utils/useFlashMessage';
import PlayerList from './PlayerList';
import { MIN_PLAYERS, clearGameStorage, describeEvent, gameRef, leaveGame } from '../utils/game';

const Lobby = () => {
  const { gameCode } = useParams();
  const userName = localStorage.getItem('userName');
  const [players, setPlayers] = useState([]);
  const [host, setHost] = useState('');
  const [message, flash] = useFlashMessage();
  const navigate = useNavigate();
  const { language } = useContext(LanguageContext);
  const t = translations[language];
  const tRef = useRef(t);
  tRef.current = t;
  const lastEventAt = useRef(Date.now());
  const leaving = useRef(false);

  // Background music plays only while waiting in the lobby.
  useEffect(() => {
    audioManager.enterLobby();
    return () => audioManager.leaveLobby();
  }, []);

  useEffect(() => {
    if (!gameCode || !userName) {
      navigate(gameCode ? `/join/${gameCode}` : '/');
      return undefined;
    }

    let leaveTimer = null;
    let lastCount = null;
    const unsubscribe = onSnapshot(
      gameRef(gameCode),
      (snap) => {
        if (leaving.current) return;
        if (!snap.exists() || snap.data().status === 'ended') {
          clearGameStorage(gameCode);
          flash(tRef.current.gameEnded);
          leaveTimer = setTimeout(() => navigate('/choose'), 2500);
          return;
        }
        const data = snap.data();
        if (!(data.players || []).includes(userName)) {
          clearGameStorage(gameCode);
          navigate(`/join/${gameCode}`);
          return;
        }
        const list = data.players || [];
        audioManager.playersChanged(lastCount, list.length);
        lastCount = list.length;
        setPlayers(list);
        setHost(data.host);
        if (data.status === 'started') {
          navigate(`/game/${gameCode}`);
          return;
        }
        if (data.event && data.event.at > lastEventAt.current) {
          lastEventAt.current = data.event.at;
          flash(describeEvent(data.event, tRef.current));
        }
      },
      (error) => {
        console.error('Lobby listener error:', error);
        flash(tRef.current.connectionError);
      },
    );

    return () => {
      clearTimeout(leaveTimer);
      unsubscribe();
    };
  }, [gameCode, userName, navigate, flash]);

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
      audioManager.playGameStart();
    } catch (error) {
      console.error('Error starting game:', error);
      flash(t.startGameError);
    }
  };

  const exitGame = async () => {
    audioManager.playButtonClick();
    leaving.current = true;
    try {
      await leaveGame(gameCode, userName);
    } catch (error) {
      console.error('Error leaving game:', error);
    }
    navigate('/choose');
  };

  const isHost = host === userName;

  return (
    <div className="page">
      {message && <p className="message" role="status">{message}</p>}
      <section className="card">
        <p className="eyebrow">{t.gameCode}</p>
        <p className="code-badge code-badge--small" dir="ltr">{gameCode}</p>

        <div className="section-head">
          <h2 className="subtitle">{t.players}</h2>
          <span className={`count${players.length >= MIN_PLAYERS ? ' count--ok' : ''}`}>
            {players.length}/{MIN_PLAYERS}+
          </span>
        </div>
        <PlayerList players={players} host={host} me={userName} hostLabel={t.host} youLabel={t.you} />

        {!isHost && (
          <p className="waiting">
            <span className="dots" aria-hidden="true"><i /><i /><i /></span>
            {t.waitingForHost}
          </p>
        )}

        <div className="actions">
          {isHost && (
            <button onClick={startGame} className="btn btn--primary btn--block">▶ {t.startGame}</button>
          )}
          <button onClick={exitGame} className="btn btn--danger-outline btn--block">{t.exitGame}</button>
        </div>
      </section>
    </div>
  );
};

export default Lobby;
