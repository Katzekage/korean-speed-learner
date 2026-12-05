import React from 'react';
import VocabStats from './VocabStats';

export default function HomeScreen({ chapters, onChapterSelect, onChapterReadingSelect, onChapterTexts, onBossMix, onVocabLibrary, onAnalysis, onHanja, onProgressiveDifficulty, onImprovedReading, onXPBreakdown }) {
  return (
    <div className="p-4 min-h-screen flex flex-col gap-4">
      {/* Header */}
      <div className="text-left">
        <h1 className="text-3xl font-bold text-accent">한글 속도 학습</h1>
        <p className="text-sm text-gray-400">Korean Speed Learner • {chapters.length} chapters</p>
      </div>

      {/* Vocab Stats Widget */}
      <VocabStats />

      {/* Top Controls */}
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={onVocabLibrary}
          className="px-3 py-2 bg-card border border-accent/40 hover:border-accent text-text font-semibold text-sm rounded transition-all"
        >
          📚 Vocab
        </button>
        <button
          onClick={onAnalysis}
          className="px-3 py-2 bg-card border border-accent/40 hover:border-accent text-text font-semibold text-sm rounded transition-all"
        >
          📊 Stats
        </button>
        <button
          onClick={onXPBreakdown}
          className="px-3 py-2 bg-card border border-accent/40 hover:border-accent text-text font-semibold text-sm rounded transition-all"
        >
          ⚡ XP
        </button>
        <button
          onClick={onHanja}
          className="px-3 py-2 bg-card border border-accent/40 hover:border-accent text-text font-semibold text-sm rounded transition-all"
        >
          📖 Hanja
        </button>
      </div>

      {/* Chapters Grid - Ultra Compact (Fit on One Screen) */}
      <div className="grid grid-cols-6 gap-1 w-full">
        {chapters.map((chapter) => (
          <div key={chapter.id} className="border border-accent/20 rounded p-1 hover:border-accent transition-all">
            <div className="text-xs font-bold text-accent">Ch{chapter.chapter}</div>
            <div className="text-xs text-text leading-tight truncate">{chapter.title}</div>
            <div className="flex flex-col gap-0.5 mt-1">
              <button
                onClick={() => onChapterSelect(chapter.id)}
                className="w-full px-1 py-0.5 bg-accent text-pitch text-xs font-bold rounded hover:bg-opacity-90 transition-all"
              >
                Sprint
              </button>
              <div className="flex gap-0.5">
                <button
                  onClick={() => onChapterReadingSelect(chapter.id)}
                  className="flex-1 px-1 py-0.5 bg-blue-600 text-pitch text-xs font-bold rounded hover:bg-opacity-90 transition-all"
                >
                  Read
                </button>
                <button
                  onClick={() => onChapterTexts(chapter.id)}
                  className="flex-1 px-1 py-0.5 bg-purple-600 text-pitch text-xs font-bold rounded hover:bg-opacity-90 transition-all"
                >
                  Text
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

