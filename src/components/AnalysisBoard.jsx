import React, { useState, useEffect } from 'react';

export default function AnalysisBoard({ chapters, onBack }) {
  const [stats, setStats] = useState({
    totalSprints: 0,
    totalCards: 0,
    overallAccuracy: 0,
    bestSpeed: 0,
    chapterStats: {},
  });

  useEffect(() => {
    if (!chapters || chapters.length === 0) return;

    const progress = JSON.parse(localStorage.getItem('progress') || '{}');
    const sprintHistory = JSON.parse(localStorage.getItem('sprintHistory') || '[]');

    let totalCards = 0;
    let totalAccuracy = 0;
    let sprintCount = 0;
    let bestSpeed = Infinity;
    const chapterStats = {};

    chapters.forEach(ch => {
      chapterStats[ch.id] = {
        chapter: ch.chapter,
        title: ch.title,
        totalCards: (ch.cards || []).length,
        mastered: 0,
        learning: 0,
        accuracy: 0,
      };
    });

    sprintHistory.forEach(sprint => {
      sprintCount++;
      totalCards += sprint.totalCards || 0;
      totalAccuracy += sprint.accuracy || 0;
      
      if (sprint.avgSpeed && sprint.avgSpeed < bestSpeed) {
        bestSpeed = sprint.avgSpeed;
      }

      if (sprint.chapterId && chapterStats[sprint.chapterId]) {
        chapterStats[sprint.chapterId].accuracy += sprint.accuracy;
      }
    });

    Object.keys(progress).forEach(chId => {
      const ch = progress[chId];
      Object.values(ch.cards || {}).forEach(card => {
        if (card.level === 'instant') {
          chapterStats[chId].mastered++;
        } else if (card.level === 'ok') {
          chapterStats[chId].learning++;
        }
      });
    });

    setStats({
      totalSprints: sprintCount,
      totalCards,
      overallAccuracy: sprintCount > 0 ? Math.round(totalAccuracy / sprintCount) : 0,
      bestSpeed: bestSpeed === Infinity ? 0 : bestSpeed,
      chapterStats,
    });
  }, [chapters]);

  const totalMastered = Object.values(stats.chapterStats).reduce((sum, ch) => sum + ch.mastered, 0);
  const masteryPercent = Object.values(stats.chapterStats).reduce((sum, ch) => {
    const total = ch.totalCards;
    if (total === 0) return sum;
    return sum + (ch.mastered / total) * 100;
  }, 0) / chapters.length;

  return (
    <div className="p-4 min-h-screen flex flex-col gap-4">
      {/* Back Button */}
      <button
        onClick={onBack}
        className="px-3 py-2 bg-accent text-pitch font-bold rounded text-sm hover:bg-opacity-90 self-start"
      >
        Back
      </button>

      {/* Header & Key Stats */}
      <div>
        <h1 className="text-2xl font-bold text-accent">📊 Statistics</h1>
        <div className="flex gap-4 text-sm mt-2 font-mono">
          <span>Sprints: <strong>{stats.totalSprints}</strong></span>
          <span>Cards: <strong>{stats.totalCards}</strong></span>
          <span>Accuracy: <strong>{stats.overallAccuracy}%</strong></span>
          <span>Best Speed: <strong>{stats.bestSpeed}ms</strong></span>
          <span>Mastered: <strong>{totalMastered}</strong></span>
        </div>
      </div>

      {/* Overall Progress Bar */}
      <div>
        <div className="flex justify-between text-xs mb-1">
          <span className="text-gray-400">Overall Mastery</span>
          <span className="text-accent font-bold">{Math.round(masteryPercent)}%</span>
        </div>
        <div className="w-full bg-gray-800 rounded h-2 overflow-hidden">
          <div
            className="bg-accent h-full transition-all"
            style={{ width: `${masteryPercent}%` }}
          />
        </div>
      </div>

      {/* Chapter List */}
      <div className="flex-1 overflow-y-auto text-sm">
        <div className="font-mono space-y-1">
          {chapters.map(ch => {
            const chStats = stats.chapterStats[ch.id];
            if (!chStats) return null;
            
            const masteryPct = chStats.totalCards > 0 
              ? Math.round((chStats.mastered / chStats.totalCards) * 100)
              : 0;

            return (
              <div key={ch.id} className="border-b border-gray-900 py-1">
                <div className="flex justify-between items-center">
                  <div className="flex-1">
                    <span className="text-accent font-bold">Ch{ch.chapter}</span>
                    <span className="text-gray-400 ml-2 truncate">{ch.title}</span>
                  </div>
                  <div className="flex gap-3 ml-4 whitespace-nowrap">
                    <span className="text-gray-500">{chStats.mastered}/{chStats.totalCards}</span>
                    <span className="font-bold text-accent">{masteryPct}%</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer */}
    </div>
  );
}
