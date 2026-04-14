import React from 'react';
import { Link } from 'react-router-dom';
import './Sidebar.css';

const Sidebar = () => {
  return (
    <aside className="sidebar" style={{border: '1px solid #333', borderRadius: '8px'}}>
      <h2>Menu</h2>
      <ul>
        <li><Link to="/">Home</Link></li>
        <li><Link to="/game">Play Game</Link></li>
        {/* <li><Link to="/leaderboard">Leaderboard</Link></li>
        <li><Link to="/settings">Settings</Link></li> */}
      </ul>
    </aside>
  );
};

export default Sidebar;