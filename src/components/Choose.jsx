// src/components/Choose.jsx
import { useContext, useEffect, useState } from 'react';
import { Navigate, useNavigate, useLocation } from 'react-router-dom';
import audioManager from '../audioManager';
import translations from '../translations';
import { LanguageContext } from '../LanguageContext';
import { activeGamePath, getActiveGame, leaveGame } from '../utils/game';

const Choose = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const userName = location.state?.userName || localStorage.getItem('userName');
  const { language } = useContext(LanguageContext);
  const t = translations[language];
  // undefined = still checking, null = not in a game
  const [active, setActive] = useState(undefined);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getActiveGame(userName).then((game) => {
      if (!cancelled) setActive(game);
    });
    return () => {
      cancelled = true;
    };
  }, [userName]);

  if (!userName) return <Navigate to="/" replace />;

  const go = (path) => {
    audioManager.playButtonClick();
    navigate(path, { state: { userName } });
  };

  const handleLeave = async () => {
    audioManager.playButtonClick();
    setBusy(true);
    try {
      await leaveGame(active.code, userName);
    } catch (error) {
      console.error('Error leaving game:', error);
    }
    setActive(null);
    setBusy(false);
  };

  if (active) {
    return (
      <div className="page">
        <section className="card">
          <p className="eyebrow">👋 {userName}</p>
          <h1 className="title">{t.alreadyInGame}</h1>
          <p className="code-badge code-badge--small" dir="ltr">{active.code}</p>
          <p className="hint">{t.leaveFirst}</p>
          <div className="actions">
            <button className="btn btn--primary btn--block" onClick={() => go(activeGamePath(active))}>
              ▶ {t.returnToGame}
            </button>
            <button className="btn btn--danger-outline btn--block" onClick={handleLeave} disabled={busy}>
              {t.leaveGame}
            </button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="page">
      <section className="card">
        <p className="eyebrow">👋 {userName}</p>
        <h1 className="title">{t.chooseOption}</h1>
        <div className="choice-grid">
          <button className="choice choice--host" onClick={() => go('/host')} disabled={active === undefined}>
            <span className="choice__icon" aria-hidden="true">👑</span>
            <span>{t.hostGame}</span>
          </button>
          <button className="choice choice--join" onClick={() => go('/join')} disabled={active === undefined}>
            <span className="choice__icon" aria-hidden="true">🎟️</span>
            <span>{t.joinGame}</span>
          </button>
        </div>
      </section>
    </div>
  );
};

export default Choose;
