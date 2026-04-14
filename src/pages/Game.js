import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Game = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const typingLevel = localStorage.getItem('typingLevel');
    if (typingLevel) {
      navigate(`/game/${typingLevel.toLowerCase()}`);
    } else {
      navigate('/');
    }
  }, [navigate]);

  return (
    <div>
      <h2>Loading your game...</h2>
    </div>
  );
};

export default Game;