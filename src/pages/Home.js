import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './Home.css';

const Home = () => {
  const [age, setAge] = useState('');
  const [typingLevel, setTypingLevel] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (age && typingLevel) {
      setSubmitted(true);
      // Store in localStorage for later use
      localStorage.setItem('userAge', age);
      localStorage.setItem('typingLevel', typingLevel);
    }
  };

  if (submitted) {
    return (
      <div className="welcome-message">
        <h2>Welcome to the Typing Game!</h2>
        <p>Age: {age}</p>
        <p>Typing Level: {typingLevel}</p>
        <p>Let's start improving your typing skills!</p>
        <Link to={`/game/${typingLevel.toLowerCase()}`}>
          <button>Start Playing</button>
        </Link>
      </div>
    );
  }

  return (
    <div className="home">
      <h2>Welcome to the Typing Game!</h2>
      <p>This game is designed for all ages. Improve your typing skills in a fun way.</p>
      <p>Please tell us a bit about yourself to personalize your experience:</p>
      <form onSubmit={handleSubmit} className="user-form">
        <div className="form-group">
          <label htmlFor="age">Your Age:</label>
          <input
            type="number"
            id="age"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            min="1"
            max="120"
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="typingLevel">Your Typing Skill Level:</label>
          <select
            id="typingLevel"
            value={typingLevel}
            onChange={(e) => setTypingLevel(e.target.value)}
            required
          >
            <option value="">Select your level</option>
            <option value="Beginner">Beginner</option>
            <option  value="Intermediate">Intermediate </option>
            <option disabled value="Advanced">Advanced(Coming Soon)</option>
            <option disabled value="Pro">Pro(Coming Soon)</option>
            <option disabled value="Master">Master(Coming Soon)</option>
            {/* <option value="Champion">Champion</option> */}
          </select>
        </div>
        <button type="submit">Continue</button>
      </form>
    </div>
  );
};

export default Home;