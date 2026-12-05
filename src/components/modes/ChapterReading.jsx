import React, { useState, useEffect, useRef } from 'react';

export default function ChapterReading({ chapter, chapters, onBack }) {
  const [timer, setTimer] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const textRef = useRef(null);

  // Create sentences from chapter words
  const generateSentences = () => {
    if (!chapter?.cards || chapter.cards.length === 0) return [];
    
    return chapter.cards.slice(0, Math.min(10, chapter.cards.length)).map((card, idx) => ({
      id: idx,
      korean: card.korean,
      english: card.english || '',
      chunks: card.breakdown || [],
    }));
  };

  const sentences = generateSentences();
  const [currentSentenceIdx, setCurrentSentenceIdx] = useState(0);
  const [highlightedId, setHighlightedId] = useState(null);

  // Timer
  useEffect(() => {
    let interval;
    if (isRunning) {
      interval = setInterval(() => {
        setTimer(t => t + 10);
      }, 10);
    }
    return () => clearInterval(interval);
  }, [isRunning]);

  if (sentences.length === 0) {
    return (
      <div className="p-4 min-h-screen flex flex-col items-center justify-center bg-pitch text-text">
        <p className="text-lg mb-4">No words in this chapter yet.</p>
        <button
          onClick={onBack}
          className="px-4 py-2 bg-accent text-pitch font-bold rounded hover:bg-opacity-90"
        >
          Back
        </button>
      </div>
    );
  }

  const currentSentence = sentences[currentSentenceIdx];
  const formatTime = (ms) => {
    const seconds = Math.floor(ms / 1000);
    const milliseconds = ms % 1000;
    return `${seconds}.${String(milliseconds).padStart(3, '0')}s`;
  };

  const handlePhraseClick = (korean, english) => {
    setHighlightedId(currentSentence.id);
    
    // Speak the word
    const utterance = new SpeechSynthesisUtterance(korean);
    utterance.lang = 'ko-KR';
    utterance.rate = 0.95;
    speechSynthesis.speak(utterance);
    
    // Highlight duration
    setTimeout(() => {
      setHighlightedId(null);
    }, 1500);
  };

  const handleNext = () => {
    if (currentSentenceIdx < sentences.length - 1) {
      setCurrentSentenceIdx(currentSentenceIdx + 1);
    } else {
      onBack();
    }
  };

  const handlePrev = () => {
    if (currentSentenceIdx > 0) {
      setCurrentSentenceIdx(currentSentenceIdx - 1);
    }
  };

  return (
    <div className="p-4 min-h-screen bg-pitch text-text flex flex-col gap-4">
      {/* Back Button */}
      <button
        onClick={onBack}
        className="px-3 py-2 bg-accent text-pitch font-bold rounded text-sm hover:bg-opacity-90 self-start"
      >
        Back
      </button>

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-accent">Ch{chapter.chapter} Reading</h1>
          <p className="text-sm text-gray-400">{chapter.title} • {currentSentenceIdx + 1} / {sentences.length}</p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-mono text-accent">{formatTime(timer)}</div>
          <button
            onClick={() => setIsRunning(!isRunning)}
            className="px-2 py-1 mt-1 bg-accent text-pitch text-xs font-bold rounded hover:bg-opacity-90"
          >
            {isRunning ? 'Pause' : 'Start'}
          </button>
        </div>
      </div>

      {/* Korean Text */}
      <div className="bg-card border border-accent/30 rounded p-4">
        <div
          ref={textRef}
          className="text-3xl font-bold text-accent text-center leading-relaxed break-words"
        >
          {currentSentence.korean}
        </div>
      </div>

      {/* English Translation */}
      <div className="bg-card border border-accent/30 rounded p-4">
        <p className="text-lg text-text">{currentSentence.english}</p>
      </div>

      {/* Phrase Buttons */}
      <div className="bg-card border border-accent/30 rounded p-4">
        <p className="text-xs text-gray-500 mb-3">Click each word to hear pronunciation</p>
        <div className="flex flex-wrap gap-2">
          {currentSentence.chunks && currentSentence.chunks.length > 0 ? (
            currentSentence.chunks.map((chunk, idx) => (
              <button
                key={idx}
                onClick={() => handlePhraseClick(chunk.chunk, chunk.meaning)}
                className={`px-3 py-2 rounded text-sm font-bold transition-all ${
                  highlightedId === currentSentence.id
                    ? 'bg-green-600 text-white'
                    : 'bg-gray-700 text-text hover:bg-gray-600'
                }`}
              >
                <div className="text-sm">{chunk.chunk}</div>
                <div className="text-xs text-gray-300">{chunk.meaning || chunk.type}</div>
              </button>
            ))
          ) : (
            <button
              onClick={() => handlePhraseClick(currentSentence.korean, currentSentence.english)}
              className={`px-4 py-2 rounded text-sm font-bold transition-all ${
                highlightedId === currentSentence.id
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-700 text-text hover:bg-gray-600'
              }`}
            >
              Speak
            </button>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="flex gap-2 justify-between">
        <button
          onClick={handlePrev}
          disabled={currentSentenceIdx === 0}
          className="px-4 py-2 bg-gray-700 text-text font-bold rounded hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          ← Previous
        </button>
        
        <div className="flex gap-2">
          <button
            onClick={() => setTimer(0)}
            className="px-4 py-2 bg-gray-700 text-text font-bold rounded hover:bg-gray-600 text-sm"
          >
            Reset Time
          </button>
        </div>

        <button
          onClick={handleNext}
          className="px-4 py-2 bg-accent text-pitch font-bold rounded hover:bg-opacity-90"
        >
          {currentSentenceIdx === sentences.length - 1 ? 'Finish' : 'Next →'}
        </button>
      </div>
    </div>
  );
}
