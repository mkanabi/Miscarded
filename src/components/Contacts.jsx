// src/components/Contacts.jsx
import { useContext } from 'react';
import translations from '../translations';
import { LanguageContext } from '../LanguageContext';

const CONTACT_EMAIL = 'mkanabi@protonmail.com';

const ContactUs = () => {
  const { language } = useContext(LanguageContext);
  const t = translations[language];

  return (
    <div className="page">
      <section className="card card--text">
        <h1 className="title">{t.contacts}</h1>
        <p className="prose">{t.contactDescription}</p>
        <a className="btn btn--secondary" href={`mailto:${CONTACT_EMAIL}`} dir="ltr">
          ✉️ {CONTACT_EMAIL}
        </a>
      </section>
    </div>
  );
};

export default ContactUs;
