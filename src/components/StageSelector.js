import React from 'react';
import './StageSelector.css';

const StageSelector = ({ maxStages, currentStage, onStageSelect }) => {
  return (
    <div className="stage-selector">
      {Array.from({ length: maxStages }, (_, i) => i + 1).map((stageNumber) => (
        <button
          key={stageNumber}
          type="button"
          className={`stage-button ${stageNumber === currentStage ? 'active' : ''}`}
          onClick={() => onStageSelect(stageNumber)}
        >
          Stage {stageNumber}
        </button>
      ))}
    </div>
  );
};

export default StageSelector;