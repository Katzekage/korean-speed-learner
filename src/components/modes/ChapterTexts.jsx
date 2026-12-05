import React, { useState, useEffect, useRef } from 'react';

export default function ChapterTexts({ chapter, chapterIndex, chapters, onBack }) {
  const [texts, setTexts] = useState([]);
  const [currentTextIdx, setCurrentTextIdx] = useState(0);
  const [highlightedPhrase, setHighlightedPhrase] = useState(null);
  const textRef = useRef(null);

  useEffect(() => {
    // Load chapter readings
    fetch('/data/chapter_readings.json')
      .then(res => res.json())
      .then(data => {
        const reading = data.readings.find(r => r.chapter === chapter.chapter);
        if (reading) {
          setTexts(reading.texts);
        }
      })
      .catch(err => console.error('Failed to load chapter readings:', err));
  }, [chapter]);

  if (texts.length === 0) {
    return (
      <div className="p-4 min-h-screen flex flex-col items-center justify-center bg-pitch text-text">
        <p className="text-lg mb-4">Loading reading materials...</p>
        <button
          onClick={onBack}
          className="px-4 py-2 bg-accent text-pitch font-bold rounded hover:bg-opacity-90"
        >
          Back
        </button>
      </div>
    );
  }

  const currentText = texts[currentTextIdx];

  const speakPhrase = (phrase) => {
    const utterance = new SpeechSynthesisUtterance(phrase);
    utterance.lang = 'ko-KR';
    utterance.rate = 0.9;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  };

  const handlePhraseClick = (phrase) => {
    const phraseText = typeof phrase === 'string' ? phrase : phrase.kr;
    setHighlightedPhrase(phraseText);
    speakPhrase(phraseText);
  };

  const renderTextWithHighlight = () => {
    if (!highlightedPhrase) return currentText.korean;

    const regex = new RegExp(`(${highlightedPhrase})`, 'g');
    const parts = currentText.korean.split(regex);

    return (
      <div className="flex flex-wrap gap-0 leading-relaxed">
        {parts.map((part, idx) => (
          <span
            key={idx}
            className={part === highlightedPhrase ? 'bg-green-600 text-white px-1 rounded font-bold' : ''}
          >
            {part}
          </span>
        ))}
      </div>
    );
  };

  const handleNext = () => {
    if (currentTextIdx < texts.length - 1) {
      setCurrentTextIdx(currentTextIdx + 1);
      setHighlightedPhrase(null);
    }
  };

  const handlePrevious = () => {
    if (currentTextIdx > 0) {
      setCurrentTextIdx(currentTextIdx - 1);
      setHighlightedPhrase(null);
    }
  };

  const handleSpeakFull = () => {
    speakPhrase(currentText.korean);
  };

  return (
    <div className="p-4 min-h-screen flex flex-col gap-4 bg-pitch text-text">
      {/* Back Button */}
      <button
        onClick={onBack}
        className="px-3 py-2 bg-accent text-pitch font-bold rounded text-sm hover:bg-opacity-90 self-start"
      >
        Back
      </button>

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-accent">Ch{chapter.chapter} Reading Practice</h1>
        <p className="text-sm text-gray-400">{currentText.title}</p>
        <div className="text-xs text-gray-500 mt-1">
          Text {currentTextIdx + 1} of {texts.length}
        </div>
      </div>

      {/* Main Content Area - Side by Side */}
      <div className="flex-1 flex flex-col lg:flex-row gap-4 overflow-hidden">
        {/* Korean Text (Left) */}
        <div className="flex-1 flex flex-col gap-2 overflow-y-auto border border-gray-800 p-4 rounded bg-gray-950">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-gray-500">🇰🇷 Korean Text</span>
            <button
              onClick={handleSpeakFull}
              className="px-2 py-1 bg-blue-700 text-pitch text-xs font-bold rounded hover:bg-opacity-90"
            >
              🔊 Speak All
            </button>
          </div>
          <div ref={textRef} className="text-lg leading-relaxed text-text">
            {renderTextWithHighlight()}
          </div>
        </div>

        {/* English Translation (Right) */}
        <div className="flex-1 flex flex-col gap-2 overflow-y-auto border border-gray-800 p-4 rounded bg-gray-950">
          <div className="text-sm text-gray-500 mb-2">🇬🇧 English Translation</div>
          <div className="text-lg leading-relaxed text-gray-300">
            {currentText.english}
          </div>
        </div>
      </div>

      {/* Phrases Section */}
      <div className="border-t border-gray-800 pt-4">
        <div className="text-sm font-bold text-accent mb-3">Click phrase to highlight & hear pronunciation</div>
        <div className="flex flex-wrap gap-2">
          {currentText.phrases.map((phrase, idx) => {
            const phraseText = typeof phrase === 'string' ? phrase : phrase.kr;
            const phraseEn = typeof phrase === 'string' ? '' : phrase.en;
            return (
              <button
                key={idx}
                onClick={() => handlePhraseClick(phrase)}
                className={`px-3 py-2 rounded text-sm font-mono transition ${
                  highlightedPhrase === phraseText
                    ? 'bg-green-600 text-white border-green-500 border'
                    : 'bg-green-700 text-white border border-green-600 hover:bg-green-600'
                }`}
              >
                {phraseText}
              </button>
            );
          })}
        </div>
      </div>

      {/* Controls */}
      <div className="flex gap-2 justify-center">
        <button
          onClick={handlePrevious}
          disabled={currentTextIdx === 0}
          className="px-4 py-2 bg-gray-900 text-gray-400 disabled:opacity-50 rounded font-bold hover:text-text"
        >
          ← Previous
        </button>
        <button
          onClick={() => setHighlightedPhrase(null)}
          className="px-4 py-2 bg-gray-900 text-gray-400 rounded font-bold hover:text-accent"
        >
          Clear Highlight
        </button>
        <button
          onClick={handleNext}
          disabled={currentTextIdx === texts.length - 1}
          className="px-4 py-2 bg-gray-900 text-gray-400 disabled:opacity-50 rounded font-bold hover:text-text"
        >
          Next →
        </button>
      </div>
    </div>
  );
}
