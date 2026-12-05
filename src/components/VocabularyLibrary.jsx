import React, { useState, useEffect } from 'react';
import { loadVocabXP } from '../utils';

export default function VocabularyLibrary({ chapters, onBack }) {
  const [allWords, setAllWords] = useState([]);
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!chapters || chapters.length === 0) return;

    const vocabXP = loadVocabXP();
    
    const words = chapters.flatMap(ch => 
      (ch.cards || []).map(card => {
        const xp = vocabXP[card.id] || 0;
        let status = 'new';
        if (xp >= 20) status = 'mastered';
        else if (xp >= 10) status = 'learning';
        else if (xp > 0) status = 'struggling';
        
        return {
          id: card.id,
          korean: card.korean,
          english: card.english || card.romanization || '',
          chapter: ch.chapter,
          chapterTitle: ch.title,
          xp: xp,
          status: status,
        };
      })
    );

    setAllWords(words);
  }, [chapters]);

  const filtered = allWords
    .filter(w => {
      if (filterStatus === 'mastered') return w.xp >= 20;
      if (filterStatus === 'learning') return w.xp >= 10 && w.xp < 20;
      if (filterStatus === 'struggling') return w.xp > 0 && w.xp < 10;
      if (filterStatus === 'new') return w.xp === 0;
      return true;
    })
    .filter(w => w.korean.includes(searchTerm) || w.english.toLowerCase().includes(searchTerm.toLowerCase()));

  const stats = {
    total: allWords.length,
    mastered: allWords.filter(w => w.xp >= 20).length,
    learning: allWords.filter(w => w.xp >= 10 && w.xp < 20).length,
    struggling: allWords.filter(w => w.xp > 0 && w.xp < 10).length,
    new: allWords.filter(w => w.xp === 0).length,
  };

  const getXPColor = (xp) => {
    if (xp >= 20) return 'text-green-400';
    if (xp >= 10) return 'text-blue-400';
    if (xp > 0) return 'text-yellow-400';
    return 'text-gray-500';
  };

  return (
    <div className="p-4 min-h-screen flex flex-col gap-4">
      {/* Back Button at Top */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-accent">📚 Vocabulary</h1>
        <button
          onClick={onBack}
          className="px-3 py-1 bg-accent text-pitch font-bold rounded text-sm hover:bg-opacity-90"
        >
          ← Back
        </button>
      </div>

      {/* Stats */}
      <div className="flex gap-3 text-xs bg-card border border-accent/30 rounded p-2">
        <span>Total: <strong className="text-accent">{stats.total}</strong></span>
        <span>✅ <strong className="text-green-400">{stats.mastered}</strong></span>
        <span>🟡 <strong className="text-blue-400">{stats.learning}</strong></span>
        <span>🟠 <strong className="text-yellow-400">{stats.struggling}</strong></span>
        <span>⭕ <strong className="text-gray-500">{stats.new}</strong></span>
      </div>

      {/* Controls */}
      <div className="flex gap-2">
        <input
          type="text"
          placeholder="Search..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1 px-2 py-1 bg-card border border-accent/30 rounded text-text text-sm placeholder-gray-500"
        />
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-2 py-1 bg-card border border-accent/30 rounded text-text text-sm"
        >
          <option value="all">All</option>
          <option value="mastered">✅ Mastered (20 XP)</option>
          <option value="learning">🟡 Learning (10-19 XP)</option>
          <option value="struggling">🟠 Struggling (1-9 XP)</option>
          <option value="new">⭕ New (0 XP)</option>
        </select>
      </div>

      {/* Word List - Minimal */}
      <div className="flex-1 overflow-y-auto text-sm font-mono border border-accent/20 rounded">
        <div className="sticky top-0 bg-gray-900 border-b border-accent/20 grid grid-cols-12 gap-2 p-2 text-xs text-gray-400">
          <div className="col-span-1">Ch</div>
          <div className="col-span-4">Korean</div>
          <div className="col-span-5">English</div>
          <div className="col-span-2 text-right">XP</div>
        </div>
        {filtered.map(word => (
          <div key={word.id} className="grid grid-cols-12 gap-2 p-2 border-b border-accent/10 hover:bg-gray-900/50 transition-colors">
            <div className="col-span-1 text-xs text-gray-500">{word.chapter}</div>
            <div className="col-span-4 text-accent font-ko">{word.korean}</div>
            <div className="col-span-5 text-gray-300">{word.english}</div>
            <div className={`col-span-2 text-right font-bold ${getXPColor(word.xp)}`}>{word.xp}</div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="p-4 text-center text-gray-400">No words found</div>
        )}
      </div>
    </div>
  );
}
