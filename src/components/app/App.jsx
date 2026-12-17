import { Routes, Route } from 'react-router-dom';
import TempLanding from '../../pages/TempLanding.jsx';
import HomePage from '../../pages/HomePage.jsx';
import './App.css';
import Header from '../header/Header.jsx';
import CritterGame from '../../pages/CritterGame.jsx';

export default function App() {
  return (
    <div className="App">
      {/* Put <Header /> inside only the routes that should display it. */}
      <Routes>
        <Route path="/" element={<><Header /><TempLanding /></>} />
        <Route path="/3d-dev" element={<HomePage />} />
        <Route path="/critter-game" element={<CritterGame />} />
      </Routes>
    </div>
  );
}
