// src/components/About.jsx
import { useContext } from 'react';
import translations from '../translations';
import { LanguageContext } from '../LanguageContext';

const About = () => {
  const { language } = useContext(LanguageContext);
  const t = translations[language];

  return (
    <div className="page">
      <section className="card card--text">
        <h1 className="title">{t.about}</h1>
        <p className="prose">{t.aboutDescription}</p>
      </section>
    </div>
  );
};

export default About;
