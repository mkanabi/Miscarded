import { useContext } from 'react';
import translations from '../translations';
import { LanguageContext } from '../LanguageContext';

const Footer = () => {
  const { language } = useContext(LanguageContext);

  return (
    <footer className="site-footer">
      <p>&copy; {new Date().getFullYear()} {translations[language].copyright}</p>
    </footer>
  );
};

export default Footer;
