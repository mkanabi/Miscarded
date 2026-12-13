import { useState, useContext, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDoc } from 'firebase/firestore';
import audioManager from '../audioManager';
import { LanguageContext } from '../LanguageContext';
import translations from '../translations';
import { clearGameStorage, endGame, gameRef, leaveGame } from '../utils/game';

const Header = () => {
  const navigate = useNavigate();
  // Header re-renders on every navigation, so these stay in step with localStorage.
  const storedGameCode = localStorage.getItem('gameCode');
  const joinedGameCode = localStorage.getItem('joinedGameCode');
  const storedUserName = localStorage.getItem('userName');
  const { language, setLanguage } = useContext(LanguageContext);
  // Re-render when music / effects settings change.
  const [, setAudioVersion] = useState(0);
  useEffect(() => audioManager.subscribe(() => setAudioVersion((v) => v + 1)), []);
  const { musicEnabled, sfxEnabled } = audioManager;

  const handleEndGame = async () => {
    audioManager.playButtonClick();
    if (!storedGameCode) return;
    try {
      await endGame(storedGameCode);
    } catch (error) {
      console.error('Error ending game:', error);
      clearGameStorage(storedGameCode);
    }
    navigate('/choose');
  };

  const handleChangeUserName = () => {
    audioManager.playButtonClick();
    navigate('/', { state: { resetName: true } });
  };

  const handleReturnToGame = async (gameCode) => {
    audioManager.playButtonClick();
    if (!gameCode) return;
    try {
      const snap = await getDoc(gameRef(gameCode));
      if (!snap.exists()) {
        clearGameStorage(gameCode);
        navigate('/choose');
        return;
      }
      const data = snap.data();
      if (data.status === 'started') {
        navigate(`/game/${gameCode}`);
      } else if (gameCode === storedGameCode && data.host === storedUserName) {
        navigate('/host');
      } else {
        navigate(`/lobby/${gameCode}`);
      }
    } catch (error) {
      console.error('Error returning to game:', error);
    }
  };

  const handleLeaveGame = async () => {
    audioManager.playButtonClick();
    if (!joinedGameCode) return;
    try {
      await leaveGame(joinedGameCode, storedUserName);
    } catch (error) {
      console.error('Error leaving game:', error);
      clearGameStorage(joinedGameCode);
    }
    navigate('/choose');
  };

  const handleLogoClick = () => {
    audioManager.playButtonClick();
    if (storedUserName) {
      navigate('/choose', { state: { userName: storedUserName } });
    } else {
      navigate('/');
    }
  };

  const go = (path) => {
    audioManager.playButtonClick();
    navigate(path);
  };

  const t = translations[language];
  const inHostedGame = Boolean(storedGameCode);
  const inJoinedGame = Boolean(joinedGameCode && joinedGameCode !== storedGameCode);

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <button type="button" className="logo" onClick={handleLogoClick}>
          Mis<span>Carded</span>
        </button>

        <div className="header-actions">
          <Menu label={t.about} icon="☰" ariaLabel="Menu">
            <button onClick={() => go('/how-to-play')}>{t.howToPlay}</button>
            <button onClick={() => go('/about')}>{t.about}</button>
            <button onClick={() => go('/contacts')}>{t.contacts}</button>
          </Menu>

          {storedUserName && (
            <Menu label={storedUserName} icon="👤" ariaLabel={storedUserName} wide>
              <button onClick={handleChangeUserName}>{t.updateUserName}</button>
              {inHostedGame && (
                <>
                  <button onClick={() => handleReturnToGame(storedGameCode)}>{t.returnToGame}</button>
                  <button className="danger" onClick={handleEndGame}>{t.endGame}</button>
                </>
              )}
              {inJoinedGame && (
                <>
                  <button onClick={() => handleReturnToGame(joinedGameCode)}>{t.returnToGame}</button>
                  <button className="danger" onClick={handleLeaveGame}>{t.leaveGame}</button>
                </>
              )}
            </Menu>
          )}

          <label className="lang-select">
            <span className="visually-hidden">{t.language}</span>
            <select value={language} onChange={(e) => setLanguage(e.target.value)}>
              <option value="en">English</option>
              <option value="ku">کوردی</option>
              <option value="ar">العربية</option>
            </select>
          </label>

          <button
            type="button"
            className={`icon-button sound-button${musicEnabled ? ' is-on' : ''}`}
            onClick={() => audioManager.toggleMusic()}
            aria-pressed={musicEnabled}
            aria-label={t.music}
            title={t.music}
          >
            {musicEnabled ? <MusicOnIcon /> : <MusicOffIcon />}
          </button>
          <button
            type="button"
            className={`icon-button sound-button${sfxEnabled ? ' is-on' : ''}`}
            onClick={() => audioManager.toggleSfx()}
            aria-pressed={sfxEnabled}
            aria-label={t.soundEffects}
            title={t.soundEffects}
          >
            {sfxEnabled ? <SpeakerOnIcon /> : <SpeakerOffIcon />}
          </button>
        </div>
      </div>
    </header>
  );
};

// Tap/click menu (hover-only menus don't work on phones). Closes on outside click, Escape or choosing an item.
const Menu = ({ label, icon, ariaLabel, wide, children }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className={`menu${open ? ' is-open' : ''}`} ref={ref}>
      <button
        type="button"
        className={`menu__trigger${wide ? ' menu__trigger--wide' : ''}`}
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => setOpen((v) => !v)}
      >
        <span aria-hidden="true">{icon}</span>
        {wide && <span className="menu__label">{label}</span>}
      </button>
      {open && (
        <div className="menu__panel" role="menu" onClick={() => setOpen(false)}>
          {children}
        </div>
      )}
    </div>
  );
};

const SpeakerOnIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
    <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" />
    <path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
  </svg>
);

const SpeakerOffIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
    <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" />
    <path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const MusicOnIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
    <path d="M9 17V5l11-2v12" stroke="currentColor" strokeWidth="2" fill="none" strokeLinejoin="round" />
    <circle cx="6.5" cy="17.5" r="2.5" fill="currentColor" />
    <circle cx="17.5" cy="15.5" r="2.5" fill="currentColor" />
  </svg>
);

const MusicOffIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
    <path d="M9 17V5l11-2v12" stroke="currentColor" strokeWidth="2" fill="none" strokeLinejoin="round" opacity="0.5" />
    <circle cx="6.5" cy="17.5" r="2.5" fill="currentColor" opacity="0.5" />
    <circle cx="17.5" cy="15.5" r="2.5" fill="currentColor" opacity="0.5" />
    <path d="M3 3l18 18" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);

export default Header;
