import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import Sidebar from './components/Sidebar';
import Home from './pages/Home';
import Game from './pages/Game';
import BeginnerGame from './pages/games/BeginnerGame';
import IntermediateGame from './pages/games/IntermediateGame';
import AdvancedGame from './pages/games/AdvancedGame';
import ProGame from './pages/games/ProGame';
import MasterGame from './pages/games/MasterGame';
import ChampionGame from './pages/games/ChampionGame';
import Leaderboard from './pages/Leaderboard';
import Settings from './pages/Settings';
import './AppRouter.css';

const AppRouter = () => {
  return (
    <Router>
      <div className="app">
        <Header />
        <div className="main-content">
          <Sidebar />
          <div className="content">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/game" element={<Game />} />
              <Route path="/game/beginner" element={<BeginnerGame />} />
              <Route path="/game/intermediate" element={<IntermediateGame />} />
              <Route path="/game/advanced" element={<AdvancedGame />} />
              <Route path="/game/pro" element={<ProGame />} />
              <Route path="/game/master" element={<MasterGame />} />
              <Route path="/game/champion" element={<ChampionGame />} />
              <Route path="/leaderboard" element={<Leaderboard />} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
          </div>
        </div>
        <Footer />
      </div>
    </Router>
  );
};

export default AppRouter;