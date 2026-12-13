import { BrowserRouter as Router, Navigate, Route, Routes } from 'react-router-dom';
import { LanguageProvider } from './LanguageContext';
import Landing from './components/Landing';
import Choose from './components/Choose';
import Host from './components/Host';
import Join from './components/Join';
import Lobby from './components/Lobby';
import Game from './components/Game';
import Header from './components/Header';
import Footer from './components/Footer';
import ContactUs from './components/Contacts';
import About from './components/About';
import HowToPlay from './components/HowToPlay';
import './App.css';

const App = () => (
  <LanguageProvider>
    <Router>
      <Header />
      <main className="main">
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/choose" element={<Choose />} />
        <Route path="/host" element={<Host />} />
        <Route path="/join" element={<Join />} />
        <Route path="/join/:gameCode" element={<Join />} />
        <Route path="/lobby/:gameCode" element={<Lobby />} />
        <Route path="/game/:gameCode" element={<Game />} />
        <Route path="/about" element={<About />} />
        <Route path="/contacts" element={<ContactUs />} />
        <Route path="/how-to-play" element={<HowToPlay />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </main>
      <Footer />
    </Router>
  </LanguageProvider>
);

export default App;
