// src/components/HowToPlay.jsx
import { useContext } from 'react';
import translations from '../translations';
import { LanguageContext } from '../LanguageContext';

const HowToPlay = () => {
  const { language } = useContext(LanguageContext);
  const t = translations[language];
  const steps = [t.step1, t.step2, t.step3, t.step4, t.step5];

  return (
    <div className="page">
      <section className="card card--text">
        <h1 className="title">{t.howToPlay}</h1>
        <ol className="steps">
          {steps.map((step, i) => (
            <li key={i}>
              <span className="steps__num" aria-hidden="true">{i + 1}</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
};

export default HowToPlay;
