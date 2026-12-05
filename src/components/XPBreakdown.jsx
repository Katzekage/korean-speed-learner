import React, { useState, useMemo } from 'react';
import { loadVocabXP } from '../utils';

export default function XPBreakdown({ chapters, onBack }) {
  const [sortBy, setSortBy] = useState('xp');
  const [filterChapter, setFilterChapter] = useState('all');

  const xpData = useMemo(() => {
    const vocabXP = loadVocabXP();
    
    let items = [];
    chapters.forEach((chapter) => {
      if (chapter.cards) {
        chapter.cards.forEach((card) => {
          items.push({
            id: card.id,
            korean: card.korean,
            english: card.english,
            xp: vocabXP[card.id] || 0,
            chapter: chapter.chapter,
          });
        });
      }
    });

    // Filter by chapter
    if (filterChapter !== 'all') {
      items = items.filter(item => item.chapter === parseInt(filterChapter));
    }

    // Sort
    if (sortBy === 'xp') {
      items.sort((a, b) => b.xp - a.xp);
    } else if (sortBy === 'korean') {
      items.sort((a, b) => a.korean.localeCompare(b.korean));
    } else if (sortBy === 'chapter') {
      items.sort((a, b) => a.chapter - b.chapter);
    }

    return items;
  }, [chapters, sortBy, filterChapter]);

  const totalXP = useMemo(() => xpData.reduce((sum, item) => sum + item.xp, 0), [xpData]);
  const masteredCount = useMemo(() => xpData.filter(item => item.xp >= 20).length, [xpData]);

  return (
    <div className="p-4 min-h-screen bg-pitch text-text">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-accent">XP Breakdown</h1>
          <button
            onClick={onBack}
            className="px-4 py-2 bg-card border border-accent/40 hover:border-accent text-text rounded transition-all"
          >
            ← Back
          </button>
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          <div className="bg-card border border-accent/30 rounded p-4">
            <div className="text-sm text-gray-400">Total Words</div>
            <div className="text-2xl font-bold text-accent">{xpData.length}</div>
          </div>
          <div className="bg-card border border-accent/30 rounded p-4">
            <div className="text-sm text-gray-400">Mastered (20 XP)</div>
            <div className="text-2xl font-bold text-green-400">{masteredCount}</div>
          </div>
          <div className="bg-card border border-accent/30 rounded p-4">
            <div className="text-sm text-gray-400">Total XP</div>
            <div className="text-2xl font-bold text-blue-400">{totalXP}</div>
          </div>
          <div className="bg-card border border-accent/30 rounded p-4">
            <div className="text-sm text-gray-400">Avg XP/Word</div>
            <div className="text-2xl font-bold text-purple-400">{xpData.length > 0 ? Math.round(totalXP / xpData.length) : 0}</div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-4 mb-6">
          <div>
            <label className="text-sm text-gray-400 block mb-2">Sort By</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-card border border-accent/30 rounded px-3 py-2 text-text focus:outline-none focus:border-accent"
            >
              <option value="xp">XP (High to Low)</option>
              <option value="korean">Korean A-Z</option>
              <option value="chapter">Chapter</option>
            </select>
          </div>
          <div>
            <label className="text-sm text-gray-400 block mb-2">Chapter</label>
            <select
              value={filterChapter}
              onChange={(e) => setFilterChapter(e.target.value)}
              className="bg-card border border-accent/30 rounded px-3 py-2 text-text focus:outline-none focus:border-accent"
            >
              <option value="all">All Chapters</option>
              {chapters.map(ch => (
                <option key={ch.chapter} value={ch.chapter}>
                  Chapter {ch.chapter}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Word List */}
        <div className="bg-card border border-accent/30 rounded overflow-hidden">
          <div className="sticky top-0 bg-gray-900 border-b border-accent/30 grid grid-cols-12 gap-2 p-3 font-bold text-sm text-gray-400">
            <div className="col-span-1">Ch</div>
            <div className="col-span-4">Korean</div>
            <div className="col-span-5">English</div>
            <div className="col-span-2 text-right">XP</div>
          </div>
          
          <div className="max-h-96 overflow-y-auto">
            {xpData.map((item) => (
              <div key={item.id} className="grid grid-cols-12 gap-2 p-3 border-b border-accent/10 hover:bg-gray-900/50 transition-colors">
                <div className="col-span-1 text-sm text-gray-500">{item.chapter}</div>
                <div className="col-span-4 text-sm font-ko text-accent">{item.korean}</div>
                <div className="col-span-5 text-sm text-gray-300">{item.english}</div>
                <div className="col-span-2 text-right">
                  <span
                    className={`inline-block px-2 py-1 rounded text-sm font-bold ${
                      item.xp >= 20
                        ? 'bg-green-900/50 text-green-400'
                        : item.xp >= 10
                        ? 'bg-blue-900/50 text-blue-400'
                        : item.xp > 0
                        ? 'bg-yellow-900/50 text-yellow-400'
                        : 'bg-gray-900/50 text-gray-500'
                    }`}
                  >
                    {item.xp}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {xpData.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-400">No words to display</p>
          </div>
        )}
      </div>
    </div>
  );
}
