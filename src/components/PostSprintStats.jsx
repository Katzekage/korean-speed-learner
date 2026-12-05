import React, { useEffect, useState } from 'react';
import { loadVocabXP, getTotalCurrentXP, calculateLevelProgress, getLevelCurve } from '../utils';

export default function PostSprintStats({ stats, onBack }) {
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
    const vocabXP = loadVocabXP();
    const totalXP = getTotalCurrentXP(vocabXP);
    const levelProgress = calculateLevelProgress(totalXP);
    setProgress(levelProgress);
  }, []);

  const curve = getLevelCurve();
  const percentOfTotal = Math.round((progress.totalXP / curve.maxXPPossible) * 100);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-8 px-6 bg-pitch">
      <h1 className="text-5xl font-bold text-accent">Sprint Complete! 🎉</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 w-full max-w-3xl">
        <div className="bg-card border-2 border-accent/30 rounded-lg p-6 text-center">
          <p className="text-gray-400 mb-2">Accuracy</p>
          <p className="text-4xl font-bold text-accent">{stats.accuracy}%</p>
        </div>

        <div className="bg-card border-2 border-accent/30 rounded-lg p-6 text-center">
          <p className="text-gray-400 mb-2">Avg Speed</p>
          <p className="text-4xl font-bold text-accent">{stats.avgSpeed}ms</p>
        </div>

        <div className="bg-card border-2 border-accent/30 rounded-lg p-6 text-center">
          <p className="text-gray-400 mb-2">Personal Best</p>
          <p className="text-4xl font-bold text-accent">{stats.personalBest}ms</p>
        </div>

        <div className="bg-card border-2 border-accent/30 rounded-lg p-6 text-center">
          <p className="text-gray-400 mb-2">Streak</p>
          <p className="text-4xl font-bold text-accent">{stats.currentStreak}</p>
        </div>
      </div>

      {/* Level Progress */}
      <div className="bg-card border-2 border-accent/30 rounded-lg p-6 w-full max-w-3xl">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-white mb-4">Level Progress</h2>
          
          <div className="flex justify-between items-baseline mb-4 gap-4">
            <div>
              <div className="text-4xl font-bold" style={{ color: progress.color }}>
                {progress.currentLevel}
              </div>
              <div className="text-sm text-gray-400">{progress.currentName}</div>
              <div className="text-xs text-gray-500 mt-1">Ch {progress.chapters}</div>
            </div>
            <div className="flex-1">
              <div className="text-right mb-2">
                <span className="text-sm text-gray-300">Next: </span>
                <span className="text-2xl font-bold" style={{ color: '#10b981' }}>{progress.nextLevel}</span>
              </div>
              <div className="text-right">
                <span className="text-lg font-bold text-accent">{progress.percentToNext}%</span>
                <span className="text-xs text-gray-400 ml-2">to {progress.nextLevel}</span>
              </div>
            </div>
          </div>

          {/* Tier Progress Bar */}
          <div className="mb-4">
            <div className="flex justify-between text-xs text-gray-500 mb-1">
              <span>{progress.xpInCurrentTier.toLocaleString()} XP</span>
              <span>{progress.xpForCurrentTier.toLocaleString()} XP needed</span>
            </div>
            <div className="w-full h-6 bg-gray-900 rounded-full overflow-hidden border border-gray-700">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${progress.percentToNext}%`,
                  backgroundColor: progress.color,
                }}
              />
            </div>
          </div>

          {/* Overall Progress */}
          <div className="p-3 bg-gray-950 rounded border border-gray-800">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs text-gray-400">Overall Progression</span>
              <span className="text-sm font-bold text-accent">{progress.totalXP.toLocaleString()} / {curve.maxXPPossible.toLocaleString()} XP ({percentOfTotal}%)</span>
            </div>
            <div className="w-full h-3 bg-gray-700 rounded-full overflow-hidden border border-gray-700">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${percentOfTotal}%`,
                  backgroundColor: progress.color,
                }}
              />
            </div>
          </div>
        </div>

        {progress.isMaxed && (
          <div className="p-3 bg-purple-900/30 border border-purple-700 rounded text-center">
            <div className="text-lg font-bold text-purple-300">🎉 You reached C2 Mastery!</div>
          </div>
        )}
      </div>

      <button
        onClick={onBack}
        className="px-8 py-4 bg-accent text-pitch font-bold text-lg rounded-lg hover:bg-opacity-90 transition-all"
      >
        Back to Home
      </button>
    </div>
  );
}
