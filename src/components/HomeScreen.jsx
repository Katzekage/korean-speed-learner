import React from 'react';
import VocabStats from './VocabStats';

export default function HomeScreen({ chapters, onChapterSelect, onChapterReadingSelect, onChapterTexts, onBossMix, onVocabLibrary, onAnalysis, onHanja, onProgressiveDifficulty, onImprovedReading, onXPBreakdown }) {
  return (
    <div className="w-full min-h-screen flex flex-col gap-3 md:gap-4 p-3 md:p-4 bg-pitch text-text overflow-x-hidden">
      {/* Header - Mobile optimized */}
      <div className="text-left">
        <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-accent">한글 속도 학습</h1>
        <p className="text-xs md:text-sm text-gray-400">Korean Speed Learner • {chapters.length} chapters</p>
      </div>

      {/* Vocab Stats Widget */}
      <VocabStats />

      {/* Top Controls - Mobile Stack, Tablet Row */}
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={onVocabLibrary}
          className="px-2 md:px-3 py-1.5 md:py-2 bg-card border border-accent/40 hover:border-accent text-text font-semibold text-xs md:text-sm rounded transition-all active:opacity-70"
        >
          📚 Vocab
        </button>
        <button
          onClick={onAnalysis}
          className="px-2 md:px-3 py-1.5 md:py-2 bg-card border border-accent/40 hover:border-accent text-text font-semibold text-xs md:text-sm rounded transition-all active:opacity-70"
        >
          📊 Stats
        </button>
        <button
          onClick={onXPBreakdown}
          className="px-2 md:px-3 py-1.5 md:py-2 bg-card border border-accent/40 hover:border-accent text-text font-semibold text-xs md:text-sm rounded transition-all active:opacity-70"
        >
          ⚡ XP
        </button>
        <button
          onClick={onHanja}
          className="px-2 md:px-3 py-1.5 md:py-2 bg-card border border-accent/40 hover:border-accent text-text font-semibold text-xs md:text-sm rounded transition-all active:opacity-70"
        >
          📖 Hanja
        </button>
      </div>

      {/* Chapters Grid - Responsive */}
      <div className="grid grid-cols-5 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-1 w-full">
        {chapters.map((chapter) => (
          <div key={chapter.id} className="border border-accent/20 rounded p-0.5 md:p-1 hover:border-accent transition-all bg-card/30">
            <div className="text-xs font-bold text-accent text-center">Ch{chapter.chapter}</div>
            <div className="text-xs text-text leading-tight truncate text-center hidden sm:block">{chapter.title}</div>
            <div className="flex flex-col gap-0.5 mt-1">
              <button
                onClick={() => onChapterSelect(chapter.id)}
                className="w-full px-1 py-0.5 bg-accent text-pitch text-xs font-bold rounded hover:bg-opacity-90 transition-all active:opacity-70"
              >
                S
              </button>
              <div className="flex gap-0.5">
                <button
                  onClick={() => onChapterReadingSelect(chapter.id)}
                  className="flex-1 px-0.5 py-0.5 bg-blue-600 text-pitch text-xs font-bold rounded hover:bg-opacity-90 transition-all active:opacity-70"
                  title="Reading"
                >
                  R
                </button>
                <button
                  onClick={() => onChapterTexts(chapter.id)}
                  className="flex-1 px-0.5 py-0.5 bg-purple-600 text-pitch text-xs font-bold rounded hover:bg-opacity-90 transition-all active:opacity-70"
                  title="Texts"
                >
                  T
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

