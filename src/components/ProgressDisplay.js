import React from 'react';
import './ProgressDisplay.css';

const ProgressDisplay = ({ progressItems, score, additionalInfo }) => {
  return (
    <div className="progress">
      {progressItems.map((item, index) => (
        <p key={index}>{item.label}: {item.value}</p>
      ))}
      <p>Score: {score}</p>
      {additionalInfo && <p>{additionalInfo}</p>}
    </div>
  );
};

export default ProgressDisplay;