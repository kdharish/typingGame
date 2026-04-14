import React, { useState, useEffect, useRef, useCallback } from 'react';
import './BeginnerGame.css';
import ProgressDisplay from '../../components/ProgressDisplay';

const BeginnerGame = () => {
  const alphabets = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const maxStages = 5;

  const getLetterTimeForStage = (stageNumber) => {
    if (stageNumber === 2) return 5;
    if (stageNumber === 4) return 5;
    if (stageNumber >= 3) return 3;
    return null;
  };

  const getRandomUnseenIndex = (statusArray) => {
    const remaining = statusArray
      .map((status, index) => (status === '' ? index : null))
      .filter(index => index !== null);
    return remaining.length > 0 ? remaining[Math.floor(Math.random() * remaining.length)] : null;
  };

  const [stage, setStage] = useState(1);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [activeIndex, setActiveIndex] = useState(null);
  const [input, setInput] = useState('');
  const [score, setScore] = useState(0);
  const [stageCompleted, setStageCompleted] = useState(false);
  const [finalCompleted, setFinalCompleted] = useState(false);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [letterTime, setLetterTime] = useState(stage > 1 ? 3 : null);
  const [letterStatus, setLetterStatus] = useState(Array(alphabets.length).fill(''));
  const intervalRef = useRef(null);
  const countdownRef = useRef(null);

  const finishStage = useCallback(() => {
    if (countdownRef.current) {
      clearInterval(countdownRef.current);
    }
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    setIsTimerRunning(false);
    setIsPaused(false);
    if (stage >= maxStages) {
      setFinalCompleted(true);
    } else {
      setStageCompleted(true);
    }
  }, [stage, maxStages]);

  const markLetterFailed = useCallback(() => {
    if (stage >= 4) {
      if (activeIndex === null) return;
      const nextStatus = [...letterStatus];
      nextStatus[activeIndex] = 'failed';
      setLetterStatus(nextStatus);
      setInput('');
      const nextIndex = getRandomUnseenIndex(nextStatus);
      if (nextIndex === null) {
        finishStage();
      } else {
        setActiveIndex(nextIndex);
      }
      return;
    }

    setLetterStatus(prev => {
      const next = [...prev];
      next[currentIndex] = 'failed';
      return next;
    });
    setInput('');
    if (currentIndex < alphabets.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      finishStage();
    }
  }, [stage, activeIndex, letterStatus, currentIndex, alphabets.length, finishStage]);

  useEffect(() => {
    if (!input) return;
    const uppercaseInput = input.toUpperCase();

    if (stage >= 4) {
      if (activeIndex === null) return;
      if (uppercaseInput === alphabets[activeIndex]) {
        const nextStatus = [...letterStatus];
        nextStatus[activeIndex] = 'completed';
        setLetterStatus(nextStatus);
        setScore(prevScore => prevScore + 1);
        setInput('');
        const nextIndex = getRandomUnseenIndex(nextStatus);
        if (nextIndex === null) {
          finishStage();
        } else {
          setActiveIndex(nextIndex);
        }
      } else {
        setInput('');
      }
      return;
    }

    if (uppercaseInput === alphabets[currentIndex]) {
      if (stage > 1) {
        setLetterStatus(prev => {
          const next = [...prev];
          next[currentIndex] = 'completed';
          return next;
        });
      }
      setScore(prevScore => prevScore + 1);
      setInput('');
      if (currentIndex < alphabets.length - 1) {
        setCurrentIndex(currentIndex + 1);
      } else {
        finishStage();
      }
    }
  }, [input, currentIndex, activeIndex, stage, letterStatus, finishStage]);

  useEffect(() => {
    setLetterTime(getLetterTimeForStage(stage));
    setLetterStatus(Array(alphabets.length).fill(''));
    if (stage >= 4) {
      setActiveIndex(getRandomUnseenIndex(Array(alphabets.length).fill('')));
    } else {
      setActiveIndex(null);
    }
  }, [stage]);

  useEffect(() => {
    if (stage > 1 && !isPaused && !stageCompleted && !finalCompleted) {
      if (countdownRef.current) {
        clearInterval(countdownRef.current);
      }
      setLetterTime(getLetterTimeForStage(stage));
      countdownRef.current = setInterval(() => {
        setLetterTime(prev => prev - 1);
      }, 1000);
      return () => {
        if (countdownRef.current) {
          clearInterval(countdownRef.current);
        }
      };
    }
  }, [currentIndex, activeIndex, stage, isPaused, stageCompleted, finalCompleted]);

  useEffect(() => {
    if (stage > 1 && letterTime === 0 && !stageCompleted && !finalCompleted) {
      markLetterFailed();
    }
  }, [letterTime, stage, stageCompleted, finalCompleted, markLetterFailed]);

  const startTimer = () => {
    setIsTimerRunning(true);
    intervalRef.current = setInterval(() => {
      setTimeElapsed(prev => prev + 1);
    }, 1000);
  };

  const pauseTimer = () => {
    setIsPaused(true);
    setIsTimerRunning(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    if (countdownRef.current) {
      clearInterval(countdownRef.current);
    }
  };

  const resumeTimer = () => {
    setIsPaused(false);
    if (!isTimerRunning) {
      startTimer();
    }
  };

  const nextStage = () => {
    const nextStageNumber = stage + 1;
    setStage(nextStageNumber);
    setCurrentIndex(0);
    setInput('');
    setStageCompleted(false);
    setLetterStatus(Array(alphabets.length).fill(''));
    setLetterTime(getLetterTimeForStage(nextStageNumber));
  };

  const selectStage = (selectedStage) => {
    if (countdownRef.current) {
      clearInterval(countdownRef.current);
    }
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    setStage(selectedStage);
    setCurrentIndex(0);
    setActiveIndex(null);
    setInput('');
    setScore(0);
    setStageCompleted(false);
    setFinalCompleted(false);
    setIsPaused(false);
    setIsTimerRunning(false);
    setLetterStatus(Array(alphabets.length).fill(''));
    setLetterTime(getLetterTimeForStage(selectedStage));
  };

  const handleInputChange = (e) => {
    if (isPaused) return;
    if (!isTimerRunning) {
      startTimer();
    }
    setInput(e.target.value);
  };

  const stage4Progress = letterStatus.filter(status => status !== '').length + (activeIndex !== null ? 1 : 0);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (finalCompleted) {
    return (
      <div className="completion-screen">
        <h2>🏁 Challenge Complete! 🏁</h2>
        <p>You've finished all {maxStages} stages of the beginner challenge.</p>
        <p>Final score: {score}/{alphabets.length * maxStages}</p>
        <p>Total time: {formatTime(timeElapsed)}</p>
        <button onClick={() => window.location.reload()}>Play Again</button>
      </div>
    );
  }

  if (stageCompleted) {
    return (
      <div className="completion-screen">
        <h2>🎉 Stage {stage} Complete! 🎉</h2>
        <p>Ready for the next challenge?</p>
        <p>Current score: {score}/{alphabets.length * stage}</p>
        <button onClick={nextStage}>Start Stage {stage + 1}</button>
      </div>
    );
  }

  return (
    <div className="beginner-game">
      <div className="header-section">
        <div>
          <h2>Learn Uppercase Letters! 🌟</h2>
          <p className="stage-label">Stage {stage} of {maxStages}</p>
          <div className="stage-selector">
            {Array.from({ length: maxStages }, (_, i) => i + 1).map((stageNumber) => (
              <button
                key={stageNumber}
                type="button"
                className={`stage-button ${stageNumber === stage ? 'active' : ''}`}
                onClick={() => selectStage(stageNumber)}
              >
                Stage {stageNumber}
              </button>
            ))}
          </div>
        </div>
        <ProgressDisplay progressItems={[{ label: 'Progress', value: `${stage === 4 ? stage4Progress : currentIndex + 1}/${alphabets.length}` }]} score={score} />
      </div>
      <div className="timer-section">
        <div className="timer">Time: {formatTime(timeElapsed)}</div>
        <button 
          onClick={isPaused ? resumeTimer : pauseTimer} 
          className={`pause-btn ${isPaused ? 'resume' : 'pause'}`}
        >
          {isPaused ? 'Resume' : 'Pause'}
        </button>
      </div>
      <div className="alphabet-display">
        {alphabets.split('').map((letter, index) => {
          const status = letterStatus[index];
          const isActive = stage >= 4 && index === activeIndex;
          const content = stage >= 4
            ? (status === 'completed' || isActive ? letter : '')
            : letter;
          const className = stage >= 4
            ? `letter ${isActive ? 'target' : status === 'failed' ? 'failed' : status === 'completed' ? 'stage4-completed' : 'hidden'} ${isPaused ? 'paused' : ''}`
            : `letter ${index === currentIndex ? 'current' : status === 'failed' ? 'failed' : index < currentIndex ? 'completed' : ''} ${isPaused ? 'paused' : ''}`;

          return (
            <span key={index} className={className}>
              {content}
            </span>
          );
        })}
      </div>
      <div className="input-section">
        <p>{stage >= 4 ? 'Press the green letter within the time limit:' : 'Type this letter:'}</p>
        <div className={`current-letter ${stage >= 4 ? 'stage4-target' : ''}`}>
          {stage >= 4 ? (activeIndex !== null ? alphabets[activeIndex] : '') : alphabets[currentIndex]}
          {stage > 1 && (
            <span className="letter-countdown">{letterTime}</span>
          )}
        </div>
        <input
          type="text"
          value={input}
          onChange={handleInputChange}
          maxLength="1"
          autoFocus
          disabled={isPaused}
          className={`letter-input ${isPaused ? 'disabled' : ''}`}
        />
        {isPaused && <p className="pause-message">Timer is paused. Click Resume to continue.</p>}
      </div>
    </div>
  );
};

export default BeginnerGame;