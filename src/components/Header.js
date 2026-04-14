import React from 'react';
import { Link } from 'react-router-dom';
import './Header.css';

const Header = () => {
  return (
    <header className="header">
      <h1 style={{ textAlign: 'center', width: '100%' }}>Typing Game</h1>      <nav>
        <ul>
          <li style={{ textAlign: 'right' }}><Link to="/">Home</Link></li>
          <li style={{ textAlign: 'right' }}><Link to="/game">Play </Link></li>          {/* <li><Link to="/leaderboard">Leaderboard</Link></li> */}
        </ul>
      </nav>
    </header>
  );
};

export default Header;