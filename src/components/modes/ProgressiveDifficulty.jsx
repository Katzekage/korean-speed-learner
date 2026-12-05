import React, { useState, useEffect, useCallback } from 'react';

export default function ProgressiveDifficulty({ chapters, onComplete, onBack }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [sentences, setSentences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userAnswer, setUserAnswer] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [results, setResults] = useState([]);

  const handleNext = useCallback(() => {
    setResults(prev => [...prev, { korean: sentences[currentIndex]?.korean, userAnswer, correct: false }]);
    setRevealed(false);
    setUserAnswer('');

    if (currentIndex < sentences.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      onComplete({
        mode: 'progressive_difficulty',
        totalCards: sentences.length,
        totalTime: 0,
        accuracy: 0,
        avgSpeed: 0,
      });
    }
  }, [currentIndex, sentences.length, userAnswer, onComplete]);

  useEffect(() => {
    // Build list of learned words based on localStorage progress
    const progress = JSON.parse(localStorage.getItem('progress') || '{}');
    const learnedWords = new Set();
    const learnedWordData = {};

    Object.values(progress).forEach(ch => {
      Object.entries(ch.cards || {}).forEach(([cardId, cardData]) => {
        if (cardData.level === 'instant' || cardData.level === 'ok') {
          // Find the actual Korean word from chapters
          learnedWords.add(cardId);
        }
      });
    });

    // Extract words and their Korean forms from chapters
    chapters.forEach(ch => {
      (ch.cards || []).forEach(card => {
        if (learnedWords.has(card.id)) {
          learnedWordData[card.id] = card.korean;
        }
      });
    });

    // Build progressive sentences: take cards that have example_sentence
    const progressiveSentences = [];
    chapters.forEach(ch => {
      (ch.cards || []).forEach(card => {
        if (card.example_sentence) {
          progressiveSentences.push({
            korean: card.example_sentence,
            english: card.english,
            difficulty: learnedWords.has(card.id) ? 'learned' : 'new',
            newWords: [card.korean],
          });
        }
      });
    });

    // Sort by difficulty: show easier (learned word sentences) first
    const sorted = progressiveSentences
      .filter(s => s.difficulty === 'learned')
      .slice(0, 10)
      .concat(progressiveSentences.filter(s => s.difficulty === 'new').slice(0, 10));

    setSentences(sorted);
    setLoading(false);
  }, [chapters]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === ' ') {
        e.preventDefault();
        if (!revealed) {
          setRevealed(true);
        }
      } else if (e.key === 'Escape') {
        onBack();
      } else if (revealed && (e.key === '1' || e.key === '2' || e.key === '3')) {
        handleNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [revealed, handleNext, onBack]);

  if (loading) {
    return (
      <div className="min-h-screen bg-pitch text-text flex items-center justify-center">
        <p className="text-gray-400">Loading progressive sentences...</p>
      </div>
    );
  }

  if (sentences.length === 0) {
    return (
      <div className="min-h-screen bg-pitch text-text flex flex-col items-center justify-center gap-4 p-4">
        <p className="text-gray-400">No sentences available</p>
        <button onClick={onBack} className="px-4 py-2 bg-accent text-pitch font-bold rounded">
          Back
        </button>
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

      <div className="text-sm text-gray-400">
        Sentence {currentIndex + 1} of {sentences.length} 
        {sentence.difficulty === 'learned' ? ' (Learned)' : ' (New)'}
      </div>

      <div className="text-center max-w-2xl">
        <div className="text-5xl font-bold text-accent mb-6">{sentence.korean}</div>

        {!revealed && (
          <button
            onClick={() => setRevealed(true)}
            className="px-6 py-3 bg-accent text-pitch font-bold rounded-lg hover:bg-opacity-90"
          >
            Reveal Meaning (Space)
          </button>
        )}

        {revealed && (
          <div className="space-y-4">
            <div className="text-xl text-gray-300 mb-4">
              <span className="text-gray-500">Meaning: </span>
              {sentence.english}
            </div>

            <div className="flex gap-2">
              <button
                onClick={handleNext}
                className="flex-1 px-4 py-2 bg-green-600 text-text font-bold rounded hover:bg-green-700"
              >
                Got it (1) → Next
              </button>
              <button
                onClick={handleNext}
                className="flex-1 px-4 py-2 bg-yellow-600 text-text font-bold rounded hover:bg-yellow-700"
              >
                Struggled (2) → Next
              </button>
              <button
                onClick={handleNext}
                className="flex-1 px-4 py-2 bg-red-600 text-text font-bold rounded hover:bg-red-700"
              >
                Missed (3) → Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
