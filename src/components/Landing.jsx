// src/components/Landing.jsx
import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import audioManager from '../audioManager';
import translations from '../translations';
import { LanguageContext } from '../LanguageContext';
import { useFlashMessage } from '../utils/useFlashMessage';
import { MAX_NAME_LENGTH, normalizeName } from '../utils/game';

const Landing = () => {
  const [name, setName] = useState(localStorage.getItem('userName') || '');
  const [message, flash] = useFlashMessage();
  const { language } = useContext(LanguageContext);
  const navigate = useNavigate();
  const t = translations[language];
  const hasName = Boolean(localStorage.getItem('userName'));

  const handleStart = (event) => {
    event.preventDefault();
    audioManager.playButtonClick();
    const cleanName = normalizeName(name);
    if (!cleanName) {
      audioManager.playFail();
      flash(t.enterYourName);
      return;
    }
    localStorage.setItem('userName', cleanName);
    navigate('/choose', { state: { userName: cleanName } });
  };

  return (
    <div className="page">
      {message && <p className="message" role="status">{message}</p>}
      <section className="card card--hero">
        <div className="hero-cards" aria-hidden="true">
          <span className="mini-card">?</span>
          <span className="mini-card mini-card--odd">!</span>
          <span className="mini-card">?</span>
        </div>
        <h1 className="title">{t.welcome}</h1>
        <form className="stack" onSubmit={handleStart}>
          <input
            type="text"
            className="field"
            placeholder={t.enterName}
            value={name}
            maxLength={MAX_NAME_LENGTH}
            autoComplete="nickname"
            onChange={(e) => setName(e.target.value)}
            aria-label={t.enterYourName}
          />
          <button type="submit" className="btn btn--primary btn--block">
            {hasName ? t.updateName : t.start}
          </button>
        </form>
      </section>
    </div>
  );
};

export default Landing;
