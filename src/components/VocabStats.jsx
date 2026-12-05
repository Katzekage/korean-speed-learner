import React, { useState, useEffect } from 'react';
import { loadVocabXP, getTotalCurrentXP, calculateLevelProgress, getLevelCurve } from '../utils';

export default function VocabStats() {
  const [progress, setProgress] = useState({
    currentLevel: 'A1',
    currentName: 'Beginner',
    nextLevel: 'A2',
    nextName: 'Elementary',
    totalXP: 0,
    xpInCurrentTier: 0,
    xpToNextTier: 23008,
    xpForCurrentTier: 23008,
    percentToNext: 0,
    chapters: '1-37',
    color: '#6366f1',
    isMaxed: false,
  });

  useEffect(() => {
    const updateStats = () => {
      const vocabXP = loadVocabXP();
      const totalXP = getTotalCurrentXP(vocabXP);
      const levelProgress = calculateLevelProgress(totalXP);
      setProgress(levelProgress);
    };

    updateStats();
    // Update every second to reflect changes
    const interval = setInterval(updateStats, 1000);
    return () => clearInterval(interval);
  }, []);

  const curve = getLevelCurve();
  const percentOfTotal = Math.round((progress.totalXP / curve.maxXPPossible) * 100);

  return (
    <div className="p-4 bg-gray-900 border border-gray-800 rounded-lg">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-sm font-bold text-accent">Level Progression</h3>
        <span className="text-xs text-gray-400">{progress.totalXP.toLocaleString()} / {curve.maxXPPossible.toLocaleString()} XP</span>
      </div>

      {/* Current Level & Next Level */}
      <div className="flex justify-between items-baseline mb-4 gap-4">
        <div>
          <div className="text-4xl font-bold" style={{ color: progress.color }}>
            {progress.currentLevel}
          </div>
          <div className="text-xs text-gray-400">{progress.currentName}</div>
          <div className="text-xs text-gray-500 mt-1">Ch {progress.chapters}</div>
        </div>
        <div className="flex-1">
          <div className="text-right mb-2">
            <span className="text-sm text-gray-300">Next: </span>
            <span className="text-lg font-bold" style={{ color: '#10b981' }}>{progress.nextLevel}</span>
            <span className="text-xs text-gray-400 ml-2">({progress.nextName})</span>
          </div>
          <div className="text-right">
            <span className="text-xs font-bold text-accent">{progress.percentToNext}%</span>
            <span className="text-xs text-gray-400 ml-1">to {progress.nextLevel}</span>
          </div>
        </div>
      </div>

      {/* Tier Progress Bar */}
      <div className="mb-4">
        <div className="flex justify-between text-xs text-gray-500 mb-1">
          <span>{progress.xpInCurrentTier.toLocaleString()} XP</span>
          <span>{progress.xpForCurrentTier.toLocaleString()} XP needed</span>
        </div>
        <div className="w-full h-5 bg-gray-800 rounded-full overflow-hidden border border-gray-700">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${progress.percentToNext}%`,
              backgroundColor: progress.color,
            }}
          />
        </div>
      </div>

      {/* Overall Progress */}
      <div className="mb-4 p-3 bg-gray-950 rounded border border-gray-800">
        <div className="flex justify-between items-center mb-2">
          <span className="text-xs text-gray-400">Overall Progress (All Levels)</span>
          <span className="text-sm font-bold text-accent">{percentOfTotal}%</span>
        </div>
        <div className="w-full h-3 bg-gray-700 rounded-full overflow-hidden border border-gray-700">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${percentOfTotal}%`,
              backgroundColor: progress.color,
            }}
          />
        </div>
      </div>

      {/* Level Curve Legend */}
      <div className="space-y-1 text-xs">
        <div className="font-bold text-gray-300 mb-2">Level Curve (Game-Style)</div>
        {curve.tiers.map((tier, idx) => (
          <div key={tier.level} className="flex justify-between items-center px-2 py-1 rounded bg-gray-950/50">
            <div className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded"
                style={{ backgroundColor: tier.color }}
              />
              <span className="font-bold" style={{ color: tier.color }}>
                {tier.level}
              </span>
              <span className="text-gray-500">({tier.name})</span>
            </div>
            <div className="text-right text-gray-400">
              <span>{tier.percentageMin}-{tier.percentageMax}% • </span>
              <span className="text-xs">Ch {tier.chapters}</span>
            </div>
          </div>
        ))}
      </div>

      {progress.isMaxed && (
        <div className="mt-3 p-2 bg-purple-900/30 border border-purple-700 rounded text-center">
          <div className="text-sm font-bold text-purple-300">🎉 Reached C2 Mastery!</div>
        </div>
      )}
    </div>
  );
}
