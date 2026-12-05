import React, { useState, useEffect, useCallback } from 'react';

export default function ReadingSpeed({ cards, onComplete, onBack }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timer, setTimer] = useState(null);
  const [reading, setReading] = useState(false);
  const [results, setResults] = useState([]);

  const card = cards[currentIndex];

  const handleStart = useCallback(() => {
    setTimer(0);
    setReading(true);
  }, []);

  const handleComplete = useCallback(() => {
    const timeSeconds = timer / 1000;
    const wordCount = card.korean.split(' ').length;
    const wordsPerMinute = Math.round((wordCount / timeSeconds) * 60);

    const newResults = [
      ...results,
      {
        korean: card.korean,
        timeMs: timer,
        wpm: wordsPerMinute,
      },
    ];

    setResults(newResults);
    setReading(false);
    setTimer(null);

    if (currentIndex < cards.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      const avgWpm = Math.round(
        newResults.reduce((sum, r) => sum + r.wpm, 0) / (newResults.length + 1)
      );
      onComplete({
        mode: 'reading_speed',
        totalCards: cards.length,
        totalTime: newResults.reduce((sum, r) => sum + r.timeMs, 0) + timer,
        avgWpm,
        results: newResults,
      });
    }
  }, [timer, card.korean, results, currentIndex, cards.length, onComplete]);

  useEffect(() => {
    if (!reading || timer === null) return;

    const interval = setInterval(() => {
      setTimer(t => t + 10);
    }, 10);

    return () => clearInterval(interval);
  }, [reading, timer]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === ' ') {
        e.preventDefault();
        if (!reading && timer === null) {
          handleStart();
        } else if (reading) {
          handleComplete();
        }
      } else if (e.key === 'Escape') {
        onBack();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [reading, timer, handleStart, handleComplete, onBack]);

  if (!reading && timer === null) {
    return (
      <div className="min-h-screen bg-pitch text-text flex flex-col items-center justify-center gap-6 p-4">
        <button
          onClick={onBack}
          className="px-3 py-2 bg-accent text-pitch font-bold rounded text-sm hover:bg-opacity-90 self-start"
        >
          Back
        </button>

        <div className="text-center">
          <div className="text-6xl font-bold text-accent mb-4">{card.korean}</div>
          <div className="text-sm text-gray-400 mb-6">Card {currentIndex + 1} of {cards.length}</div>
          <button
            onClick={handleStart}
            className="px-6 py-3 bg-accent text-pitch font-bold rounded-lg hover:bg-opacity-90"
          >
            Start Reading (Space)
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-pitch text-text flex flex-col items-center justify-center gap-6 p-4">
      <button
        onClick={onBack}
        className="px-3 py-2 bg-accent text-pitch font-bold rounded text-sm hover:bg-opacity-90 self-start"
      >
        Back
      </button>

      <div className="text-sm text-gray-400">Reading... {(timer / 1000).toFixed(2)}s</div>
      <div className="text-center">
        <div className="text-6xl font-bold text-accent mb-6">{card.korean}</div>
        <button
          onClick={handleComplete}
          className="px-6 py-3 bg-accent text-pitch font-bold rounded-lg hover:bg-opacity-90"
        >
          Done Reading (Space)
        </button>
      </div>
    </div>
  );
}
