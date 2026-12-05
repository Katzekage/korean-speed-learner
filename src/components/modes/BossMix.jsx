import React, { useState, useEffect } from 'react';
import { speak, colorizeBreakdown, calculateXP, updateWordXP, getInstantCount, updateInstantCount, resetInstantCount, checkForInstantBonus } from '../../utils';

export default function BossMix({ chapters, onComplete, onBack }) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [reactionTime, setReactionTime] = useState(null);
  const [startTime, setStartTime] = useState(Date.now());
  const [cards20, setCards20] = useState(() => {
    const allCards = chapters.flatMap(ch => ch.cards);
    return allCards.sort(() => Math.random() - 0.5).slice(0, 20);
  });
  const [results, setResults] = useState([]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.code === 'Space' || e.key === 'Enter') && !revealed) {
        e.preventDefault();
        const time = Date.now() - startTime;
        setReactionTime(time);
        setRevealed(true);
        if (cards20[currentIdx].korean) {
          speak(cards20[currentIdx].korean, 0.95);
        }
      } else if (e.key === '1' && revealed) {
        handleFeedback('miss');
      } else if (e.key === '2' && revealed) {
        handleFeedback('ok');
      } else if (e.key === '3' && revealed) {
        handleFeedback('instant');
      } else if (e.key === 'r' || e.key === 'R') {
        if (cards20[currentIdx].korean) {
          speak(cards20[currentIdx].korean, 0.95);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [revealed, currentIdx, cards20]);

  const handleFeedback = (level) => {
    const wordId = cards20[currentIdx].id;
    
    // Calculate XP for this card
    let xpGained = calculateXP(level);
    
    // Handle instant streak bonus
    if (level === 'instant') {
      const instantCount = updateInstantCount(wordId);
      const bonus = checkForInstantBonus(wordId);
      if (bonus) {
        xpGained = bonus; // Set to 20 XP max
      }
    } else {
      // Reset instant count on non-instant response
      resetInstantCount(wordId);
    }
    
    // Update word XP
    updateWordXP(wordId, xpGained);
    
    const result = {
      cardId: wordId,
      reactionTime,
      level,
      xpGained,
    };

    setResults([...results, result]);

    if (currentIdx + 1 >= 20) {
      const accuracyCalc = results.length > 0 
        ? Math.round((results.filter(r => r.level !== 'miss').length / results.length) * 100)
        : 0;
      const speedCalc = results.length > 0
        ? Math.round(results.reduce((sum, r) => sum + (r.reactionTime || 0), 0) / results.length)
        : 0;
      const bestSpeedCalc = results.length > 0
        ? Math.min(...results.map(r => r.reactionTime || Infinity))
        : 0;

      const stats = {
        totalCards: 20,
        accuracy: accuracyCalc,
        avgSpeed: speedCalc || 0,
        personalBest: bestSpeedCalc === Infinity ? 0 : bestSpeedCalc,
        currentStreak: results.length > 0 ? results.filter(r => r.level !== 'miss').length : 0,
      };
      onComplete(stats);
    } else {
      setCurrentIdx(currentIdx + 1);
      setRevealed(false);
      setReactionTime(null);
      setStartTime(Date.now());
    }
  };

  const card = cards20[currentIdx];
  const progressPercent = Math.round(((currentIdx + 1) / 20) * 100);
  const colorized = revealed && card?.breakdown ? colorizeBreakdown(card.breakdown) : [];

  if (!card) return null;

  return (
    <div className="flex flex-col h-screen bg-pitch">
      <div className="h-1 bg-accent" style={{ width: `${progressPercent}%` }} />

      <button
        onClick={onBack}
        className="px-3 py-2 bg-accent text-pitch font-bold rounded text-sm hover:bg-opacity-90 self-start m-4"
      >
        Back
      </button>

      <div className="flex-1 flex flex-col items-center justify-center gap-8 px-6">
        <div className="text-sm text-gray-500">
          Boss Mix - Card {currentIdx + 1} / 20
        </div>

        <div className="text-5xl md:text-6xl font-bold text-accent text-center min-w-full font-ko">
          {card.korean}
        </div>

        {!revealed && (
          <p className="text-gray-500 text-center">Press <kbd className="bg-card px-2 py-1 rounded">Space</kbd> to reveal</p>
        )}

        {revealed && (
          <div className="space-y-6 w-full max-w-3xl">
            {card.english && (
              <div className="bg-card border-2 border-accent/30 rounded-lg p-6">
                <p className="text-gray-400 mb-3">English</p>
                <p className="text-2xl text-text">{card.english}</p>
              </div>
            )}

            {card.breakdown && (
              <div className="bg-card border-2 border-accent/30 rounded-lg p-6">
                <p className="text-gray-400 mb-3">Breakdown</p>
                <div className="flex flex-wrap gap-3 justify-center">
                  {colorized.map((item, idx) => (
                    <div key={idx} className="text-center">
                      <div className={`text-2xl font-bold font-ko ${item.color}`}>
                        {item.chunk}
                      </div>
                      <p className="text-xs text-gray-500">{item.meaning}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {card.cloze_prompt && (
              <div className="bg-card border-2 border-accent/30 rounded-lg p-6 text-center">
                <p className="text-gray-400 mb-2">{card.cloze_prompt}</p>
                <p className="text-3xl text-accent font-bold font-ko">{card.cloze_answer}</p>
              </div>
            )}

            <div className="text-right text-sm text-gray-500">
              <span className={reactionTime > 4500 ? 'text-red-400' : 'text-accent'}>
                {reactionTime}ms
              </span>
            </div>

            <div className="flex gap-4 justify-center">
              <button
                onClick={() => handleFeedback('miss')}
                className="px-6 py-3 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700"
              >
                1: Miss
              </button>
              <button
                onClick={() => handleFeedback('ok')}
                className="px-6 py-3 bg-yellow-600 text-white font-bold rounded-lg hover:bg-yellow-700"
              >
                2: Got It
              </button>
              <button
                onClick={() => handleFeedback('instant')}
                className="px-6 py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700"
              >
                3: Instant
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
