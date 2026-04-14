import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import StageSelector from '../../components/StageSelector';
import ProgressDisplay from '../../components/ProgressDisplay';
import './IntermediateGame.css';

const IntermediateGame = () => {
  const letterPairs = useMemo(() => [
    'th', 'er', 'in', 'an', 're', 'on', 'at', 'en', 'es', 'ed',
    'te', 'al', 'it', 'as', 'le', 'is', 'or', 'st', 'nt', 'ar'
  ], []);

  const maxStages = 5;
  const pairsPerStage = 4;
  const numbersPerStage2 = 20;
  const itemsPerStage34 = 20;
  const itemsStage5 = 20;
  const timerPerItem = 5;
  const timerPerItemStage5 = 5;

  // Generate random unique 2-digit numbers from 00 to 99
  const generateRandomNumbers = () => {
    const allNumbers = Array.from({ length: 100 }, (_, i) => 
      i.toString().padStart(2, '0')
    );
    const shuffled = [...allNumbers].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, numbersPerStage2);
  };

  // Generate 20 random shuffled letter pairs from the full set
  const generateRandomPairsStage3 = () => {
    const shuffled = [...letterPairs].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, itemsPerStage34);
  };

  // Generate 20 random 2-digit numbers for stage 4
  const generateRandomNumbersStage4 = () => {
    const allNumbers = Array.from({ length: 100 }, (_, i) => 
      i.toString().padStart(2, '0')
    );
    const shuffled = [...allNumbers].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, itemsPerStage34);
  };

  // Generate 20 random 3-character alphanumeric combinations for stage 5
  const generateRandomAlphanumericStage5 = () => {
    const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
    const combinations = [];
    for (let i = 0; i < itemsStage5; i++) {
      let combo = '';
      for (let j = 0; j < 3; j++) {
        combo += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      combinations.push(combo);
    }
    return combinations;
  };

  const [randomNumbers, setRandomNumbers] = useState(generateRandomNumbers());
  const [randomPairsStage3, setRandomPairsStage3] = useState(generateRandomPairsStage3());
  const [randomNumbersStage4, setRandomNumbersStage4] = useState(generateRandomNumbersStage4());
  const [randomAlphanumericStage5, setRandomAlphanumericStage5] = useState(generateRandomAlphanumericStage5());

  const [stage, setStage] = useState(1);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [input, setInput] = useState('');
  const [score, setScore] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [pairStatus, setPairStatus] = useState(() => {
    // Initialize based on stage
    if (stage === 2) return Array(numbersPerStage2).fill('pending');
    if (stage === 3 || stage === 4) return Array(itemsPerStage34).fill('pending');
    return Array(letterPairs.length).fill('pending');
  });
  const [totalTime, setTotalTime] = useState(0);
  const [startTime, setStartTime] = useState(null);
  const [itemTimer, setItemTimer] = useState(timerPerItem);

  const getTimerForStage = (stageNum) => {
    if (stageNum === 5) return timerPerItemStage5;
    return timerPerItem;
  };
  
  const totalTimerRef = useRef(null);
  const itemTimerRef = useRef(null);

  const getPairsForStage = useCallback((stageNumber) => {
    if (stageNumber === 2) return randomNumbers;
    if (stageNumber === 3) return randomPairsStage3;
    if (stageNumber === 4) return randomNumbersStage4;
    if (stageNumber === 5) return randomAlphanumericStage5;
    const startIndex = (stageNumber - 1) * pairsPerStage;
    return letterPairs.slice(startIndex, startIndex + pairsPerStage);
  }, [randomNumbers, randomPairsStage3, randomNumbersStage4, randomAlphanumericStage5, letterPairs, pairsPerStage]);

  const nextPair = useCallback(() => {
    setInput('');
    setItemTimer(getTimerForStage(stage));

    const getMaxIndex = () => {
      if (stage === 1) return letterPairs.length - 1;
      if (stage === 2 || stage === 3 || stage === 4) return itemsPerStage34 - 1;
      if (stage === 5) return itemsStage5 - 1;
      return pairsPerStage - 1;
    };

    const maxIndex = getMaxIndex();

    if (currentWordIndex < maxIndex) {
      const nextIndex = currentWordIndex + 1;
      setCurrentWordIndex(nextIndex);
      setPairStatus(prev => {
        const next = [...prev];
        next[nextIndex] = 'current';
        return next;
      });
    } else {
      setCompleted(true);
      setIsActive(false);
    }
  }, [stage, currentWordIndex, letterPairs.length, itemsPerStage34, itemsStage5, pairsPerStage]);

  useEffect(() => {
    if (isActive) {
      totalTimerRef.current = setInterval(() => {
        setTotalTime(Date.now() - startTime);
      }, 100);
    } else {
      if (totalTimerRef.current) {
        clearInterval(totalTimerRef.current);
      }
    }
    return () => {
      if (totalTimerRef.current) {
        clearInterval(totalTimerRef.current);
      }
    };
  }, [isActive, startTime]);

  // Timer for individual items in stages 3, 4, and 5
  useEffect(() => {
    if (isActive && (stage === 3 || stage === 4 || stage === 5)) {
      if (itemTimer > 0) {
        itemTimerRef.current = setTimeout(() => {
          setItemTimer(itemTimer - 1);
        }, 1000);
      } else if (itemTimer === 0) {
        // Time's up, mark as incorrect and move to next
        setPairStatus(prev => {
          const next = [...prev];
          next[currentWordIndex] = 'incorrect';
          return next;
        });
        nextPair();
      }
    }
    return () => clearTimeout(itemTimerRef.current);
  }, [isActive, itemTimer, stage, currentWordIndex, nextPair]);

  useEffect(() => {
    let targetPair;
    let globalIndex;
    
    if (stage === 1) {
      // Stage 1: work through all pairs sequentially
      targetPair = letterPairs[currentWordIndex];
      globalIndex = currentWordIndex;
    } else if (stage === 3) {
      // Stage 3: random pairs with timer
      targetPair = randomPairsStage3[currentWordIndex];
      globalIndex = currentWordIndex;
    } else if (stage === 4) {
      // Stage 4: random numbers with timer
      targetPair = randomNumbersStage4[currentWordIndex];
      globalIndex = currentWordIndex;
    } else if (stage === 5) {
      // Stage 5: random alphanumeric with timer
      targetPair = randomAlphanumericStage5[currentWordIndex];
      globalIndex = currentWordIndex;
    } else {
      // Stage 2: work through stage pairs
      const stagePairs = getPairsForStage(stage);
      targetPair = stagePairs[currentWordIndex];
      globalIndex = currentWordIndex;
    }
    
    if (input === targetPair) {
      // Correct input
      setPairStatus(prev => {
        const next = [...prev];
        next[globalIndex] = 'correct';
        return next;
      });
      setScore(prevScore => prevScore + 1);
      nextPair();
    } else if (input.length === targetPair.length && input !== '') {
      // Wrong input (same length but different)
      setPairStatus(prev => {
        const next = [...prev];
        next[globalIndex] = 'incorrect';
        return next;
      });
      nextPair();
    }
  }, [input, currentWordIndex, stage, getPairsForStage, letterPairs, randomPairsStage3, randomNumbersStage4, randomAlphanumericStage5, nextPair]);

  const selectStage = (selectedStage) => {
    if (totalTimerRef.current) {
      clearInterval(totalTimerRef.current);
    }
    if (itemTimerRef.current) {
      clearTimeout(itemTimerRef.current);
    }
    setStage(selectedStage);
    setCurrentWordIndex(0);
    setInput('');
    setScore(0);
    setIsActive(false);
    setCompleted(false);
    setTotalTime(0);
    setStartTime(null);
    setItemTimer(getTimerForStage(selectedStage));
    // Reinitialize pairStatus based on new stage
    if (selectedStage === 2) {
      setRandomNumbers(generateRandomNumbers());
      setPairStatus(Array(numbersPerStage2).fill('pending'));
    } else if (selectedStage === 3) {
      setRandomPairsStage3(generateRandomPairsStage3());
      setPairStatus(Array(itemsPerStage34).fill('pending'));
    } else if (selectedStage === 4) {
      setRandomNumbersStage4(generateRandomNumbersStage4());
      setPairStatus(Array(itemsPerStage34).fill('pending'));
    } else if (selectedStage === 5) {
      setRandomAlphanumericStage5(generateRandomAlphanumericStage5());
      setPairStatus(Array(itemsStage5).fill('pending'));
    } else {
      setPairStatus(Array(letterPairs.length).fill('pending'));
    }
  };

  const startGame = () => {
    setIsActive(true);
    setStartTime(Date.now());
    setItemTimer(getTimerForStage(stage));
    setPairStatus(prev => {
      const next = [...prev];
      next[0] = 'current';
      return next;
    });
  };

  const handleInputChange = (e) => {
    if (!isActive) {
      startGame();
    }
    setInput(e.target.value);
  };

  // const resetGame = () => {
  //   setCurrentWordIndex(0);
  //   setInput('');
  //   setScore(0);
  //   setIsActive(false);
  //   setCompleted(false);
  //   setTotalTime(0);
  //   setStartTime(null);
  //   setItemTimer(getTimerForStage(stage));
  //   if (stage === 2) {
  //     setRandomNumbers(generateRandomNumbers());
  //     setPairStatus(Array(numbersPerStage2).fill('pending'));
  //   } else if (stage === 3) {
  //     setRandomPairsStage3(generateRandomPairsStage3());
  //     setPairStatus(Array(itemsPerStage34).fill('pending'));
  //   } else if (stage === 4) {
  //     setRandomNumbersStage4(generateRandomNumbersStage4());
  //     setPairStatus(Array(itemsPerStage34).fill('pending'));
  //   } else if (stage === 5) {
  //     setRandomAlphanumericStage5(generateRandomAlphanumericStage5());
  //     setPairStatus(Array(itemsStage5).fill('pending'));
  //   } else {
  //     setPairStatus(Array(letterPairs.length).fill('pending'));
  //   }
  // };

  const formatTime = (milliseconds) => {
    const seconds = Math.floor(milliseconds / 1000);
    const ms = Math.floor((milliseconds % 1000) / 10);
    return `${seconds}.${ms.toString().padStart(2, '0')}s`;
  };

  if (completed) {
    if (stage === 1) {
      // Stage 1 completion - all 20 pairs done
      return (
        <div className="completion-screen">
          <h2>🎉 Stage 1 Complete! 🎉</h2>
          <p>You've completed the overview of all 20 letter pairs!</p>
          <p>Correct: {pairStatus.filter(status => status === 'correct').length}/{letterPairs.length}</p>
          <p>Accuracy: {Math.round((pairStatus.filter(status => status === 'correct').length / letterPairs.length) * 100)}%</p>
          <p>Total time: {formatTime(totalTime)}</p>
          <div className="stage-navigation">
            <button onClick={() => selectStage(2)}>Start Stage 2</button>
            <button onClick={() => selectStage(1)}>Try Again</button>
          </div>
        </div>
      );
    } else if (stage === 2) {
      // Stage 2 completion - 20 random numbers done
      return (
        <div className="completion-screen">
          <h2>🎉 Stage 2 Complete! 🎉</h2>
          <p>You've mastered 20 random 2-digit numbers!</p>
          <p>Correct: {pairStatus.filter(status => status === 'correct').length}/{numbersPerStage2}</p>
          <p>Accuracy: {Math.round((pairStatus.filter(status => status === 'correct').length / numbersPerStage2) * 100)}%</p>
          <p>Total time: {formatTime(totalTime)}</p>
          <div className="stage-navigation">
            <button onClick={() => selectStage(3)}>Start Stage 3</button>
            <button onClick={() => selectStage(2)}>Try Again</button>
          </div>
        </div>
      );
    } else if (stage === 3) {
      // Stage 3 completion - 20 random letter pairs with timer
      return (
        <div className="completion-screen">
          <h2>🎉 Stage 3 Complete! 🎉</h2>
          <p>You've mastered 20 random letter pairs under pressure!</p>
          <p>Correct: {pairStatus.filter(status => status === 'correct').length}/{itemsPerStage34}</p>
          <p>Accuracy: {Math.round((pairStatus.filter(status => status === 'correct').length / itemsPerStage34) * 100)}%</p>
          <p>Total time: {formatTime(totalTime)}</p>
          <div className="stage-navigation">
            <button onClick={() => selectStage(4)}>Start Stage 4</button>
            <button onClick={() => selectStage(3)}>Try Again</button>
          </div>
        </div>
      );
    } else if (stage === 4) {
      // Stage 4 completion - 20 random numbers with timer
      return (
        <div className="completion-screen">
          <h2>🎉 Stage 4 Complete! 🎉</h2>
          <p>You've mastered 20 random 2-digit numbers under pressure!</p>
          <p>Correct: {pairStatus.filter(status => status === 'correct').length}/{itemsPerStage34}</p>
          <p>Accuracy: {Math.round((pairStatus.filter(status => status === 'correct').length / itemsPerStage34) * 100)}%</p>
          <p>Total time: {formatTime(totalTime)}</p>
          <div className="stage-navigation">
            <button onClick={() => selectStage(5)}>Start Stage 5</button>
            <button onClick={() => selectStage(4)}>Try Again</button>
          </div>
        </div>
      );
    } else if (stage === 5) {
      // Stage 5 completion - 20 random alphanumeric with timer
      return (
        <div className="completion-screen">
          <h2>🎉 Stage 5 Complete! 🎉</h2>
          <p>You've mastered 20 random 3-character alphanumeric codes under pressure!</p>
          <p>Correct: {pairStatus.filter(status => status === 'correct').length}/{itemsStage5}</p>
          <p>Accuracy: {Math.round((pairStatus.filter(status => status === 'correct').length / itemsStage5) * 100)}%</p>
          <p>Total time: {formatTime(totalTime)}</p>
          <div className="stage-navigation">
            <button onClick={() => selectStage(5)}>Try Again</button>
            <button onClick={() => selectStage(1)}>Back to Start</button>
          </div>
        </div>
      );
    }
  }

  const progressItems = [];
  let additionalInfo = null;
  const completedCount = pairStatus.filter(status => status !== 'pending').length;
  if (stage === 1) {
    progressItems.push({ label: 'Overall Progress', value: `${completedCount}/${letterPairs.length}` });
  } else if (stage === 2) {
    progressItems.push({ label: 'Numbers Progress', value: `${completedCount}/${numbersPerStage2}` });
  } else if (stage === 3) {
    progressItems.push({ label: 'Letter Pairs Progress', value: `${completedCount}/${itemsPerStage34}` });
    additionalInfo = `Time Left: ${itemTimer}s`;
  } else if (stage === 4) {
    progressItems.push({ label: 'Numbers Progress', value: `${completedCount}/${itemsPerStage34}` });
    additionalInfo = `Time Left: ${itemTimer}s`;
  } else if (stage === 5) {
    progressItems.push({ label: 'Alphanumeric Progress', value: `${completedCount}/${itemsStage5}` });
    additionalInfo = `Time Left: ${itemTimer}s`;
  } else {
    progressItems.push({ label: `Stage ${stage} Progress`, value: `${currentWordIndex + 1}/${pairsPerStage}` });
    progressItems.push({ label: 'Overall', value: `${completedCount}/${letterPairs.length}` });
  }

  return (
    <div className="intermediate-game">
      <div className="header-section">
        <div>
          <h2>{stage === 2 ? 'Intermediate Numbers Challenge' : stage === 3 ? 'Intermediate Random Pairs (Timed)' : stage === 4 ? 'Intermediate Random Numbers (Timed)' : stage === 5 ? 'Intermediate Alphanumeric Challenge (Timed)' : 'Intermediate Letter Pairs Challenge'}</h2>
          <p className="stage-label">Stage {stage} of {maxStages}</p>
          <div className="stage-selector">
            <StageSelector
              maxStages={maxStages}
              currentStage={stage}
              onStageSelect={selectStage}
            />
          </div>
        </div>
        <ProgressDisplay progressItems={progressItems} score={score} additionalInfo={additionalInfo} />
      </div>
      
      <div className="word-display">
        <div className="target-word">
          {stage === 3 && randomPairsStage3[currentWordIndex]
            ? randomPairsStage3[currentWordIndex]
            : stage === 4 && randomNumbersStage4[currentWordIndex]
            ? randomNumbersStage4[currentWordIndex]
            : stage === 5 && randomAlphanumericStage5[currentWordIndex]
            ? randomAlphanumericStage5[currentWordIndex]
            : getPairsForStage(stage)[currentWordIndex]
          }
        </div>
      </div>
      
      {/* Display items based on stage */}
      <div className={`pairs-grid ${stage === 2 || stage === 4 || stage === 5 ? 'numbers-grid' : ''}`}>
        {stage === 1 
          ? letterPairs.map((pair, index) => (
              <div 
                key={index} 
                className={`pair-item ${pairStatus[index]}`}
              >
                {pair}
              </div>
            ))
          : stage === 2
          ? randomNumbers.map((number, index) => (
              <div 
                key={index} 
                className={`pair-item number-item ${pairStatus[index]}`}
              >
                {number}
              </div>
            ))
          : stage === 3
          ? randomPairsStage3.map((pair, index) => (
              <div 
                key={index} 
                className={`pair-item ${pairStatus[index]}`}
              >
                {pair}
              </div>
            ))
          : stage === 4
          ? randomNumbersStage4.map((number, index) => (
              <div 
                key={index} 
                className={`pair-item number-item ${pairStatus[index]}`}
              >
                {number}
              </div>
            ))
          : stage === 5
          ? randomAlphanumericStage5.map((code, index) => (
              <div 
                key={index} 
                className={`pair-item number-item ${pairStatus[index]}`}
              >
                {code}
              </div>
            ))
          : getPairsForStage(stage).map((pair, index) => {
              const globalIndex = (stage - 1) * pairsPerStage + index;
              return (
                <div 
                  key={index} 
                  className={`pair-item ${pairStatus[globalIndex]}`}
                >
                  {pair}
                </div>
              );
            })
        }
      </div>
      
      <div className="input-section">
        <input
          type="text"
          value={input}
          onChange={handleInputChange}
          placeholder="Type the letter pair here..."
          autoFocus
        />
      </div>
      {!isActive && currentWordIndex === 0 && (
        <div className="start-message">
          <p>Click in the input box to start {stage === 1 ? 'the overview' : stage === 2 ? 'the numbers challenge' : `Stage ${stage}`}</p>
          {stage === 1 ? (
            <p>Type all 20 letter pairs to get familiar with them!</p>
          ) : stage === 2 ? (
            <p>Type 20 random 2-digit numbers from 00 to 99!</p>
          ) : stage === 3 ? (
            <p>Type 20 random letter pairs - you have 5 seconds per pair!</p>
          ) : stage === 4 ? (
            <p>Type 20 random 2-digit numbers - you have 5 seconds per number!</p>
          ) : stage === 5 ? (
            <p>Type 20 random 3-character alphanumeric codes - you have 3 seconds per code!</p>
          ) : (
            <p>Type letter pairs - no time limit per pair.</p>
          )}
          <p>Your {stage === 1 || stage === 2 ? 'total' : 'stage'} completion time will be tracked.</p>
        </div>
      )}
    </div>
  );
};

export default IntermediateGame;