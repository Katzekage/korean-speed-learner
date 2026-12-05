export function speak(text, rate = 0.95) {
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ko-KR';
    utterance.rate = rate;
    utterance.onerror = (error) => {
      console.error('Speech synthesis error:', error);
    };
    window.speechSynthesis.speak(utterance);
  } catch (err) {
    console.error('speak() failed:', err);
  }
}

export function colorizeBreakdown(breakdown) {
  const colorMap = {
    topic_particle: 'text-amber-400',
    subject_particle: 'text-cyan-400',
    object_particle: 'text-cyan-400',
    location_particle: 'text-violet-400',
    verb_stem: 'text-emerald-400',
    tense_ending: 'text-emerald-400',
    noun: 'text-text',
    verb: 'text-text',
    copula: 'text-text',
    syllable: 'text-text',
    hanja: 'text-yellow-600',
  };

  return breakdown.map((item, idx) => ({
    ...item,
    color: colorMap[item.type] || 'text-text',
  }));
}

export function saveProgress(chapterId, cardId, result) {
  const progress = JSON.parse(localStorage.getItem('progress') || '{}');
  if (!progress[chapterId]) {
    progress[chapterId] = { cards: {}, stats: {} };
  }
  progress[chapterId].cards[cardId] = {
    ...result,
    timestamp: Date.now(),
  };
  localStorage.setItem('progress', JSON.stringify(progress));
}

export function loadProgress(chapterId) {
  const progress = JSON.parse(localStorage.getItem('progress') || '{}');
  return progress[chapterId] || null;
}

export function getAllWords() {
  const progress = JSON.parse(localStorage.getItem('progress') || '{}');
  return progress;
}

// ===== XP & LEVEL SYSTEM =====

export function calculateXP(level) {
  // level: 'miss', 'ok', 'instant'
  if (level === 'miss') return 0;
  if (level === 'ok') return 2;
  if (level === 'instant') return 5;
  return 0;
}

export function capWordXP(currentXP, newXP) {
  // Max 20 XP per word (can't spam learn)
  return Math.min(currentXP + newXP, 20);
}

export function calculateVocabLevel(vocabXPData) {
  // vocabXPData: { wordId: xpAmount, ... }
  // Level 0-100 based on how many words are at 20 XP
  
  if (!vocabXPData || Object.keys(vocabXPData).length === 0) {
    return { level: 0, totalWords: 0, masteredWords: 0, percentage: 0 };
  }
  
  const totalWords = Object.keys(vocabXPData).length;
  const masteredWords = Object.values(vocabXPData).filter(xp => xp >= 20).length;
  const percentage = Math.round((masteredWords / totalWords) * 100);
  const level = Math.floor(percentage);
  
  return {
    level,
    totalWords,
    masteredWords,
    percentage,
  };
}

export function getLanguageLevel(percentage) {
  // Map percentage to language proficiency level
  if (percentage < 20) return 'A1';
  if (percentage < 35) return 'A2';
  if (percentage < 50) return 'B1';
  if (percentage < 70) return 'B2';
  if (percentage < 85) return 'C1';
  return 'C2';
}

export function getLevelCurve() {
  // Game-like level progression curve
  // 185 chapters, 5752 words, 115040 max XP possible (all at 20 XP each)
  return {
    maxWordsTotal: 5752,
    maxXPPossible: 115040, // 5752 * 20
    totalChapters: 185,
    tiers: [
      {
        level: 'A1',
        name: 'Beginner',
        xpRequired: 0,
        xpMax: 23008, // 20% of 115040
        percentageMin: 0,
        percentageMax: 20,
        chapters: '1-37', // roughly 20% of 185
        color: '#6366f1', // Indigo
      },
      {
        level: 'A2',
        name: 'Elementary',
        xpRequired: 23008,
        xpMax: 40264, // 35% of 115040
        percentageMin: 20,
        percentageMax: 35,
        chapters: '38-64', // roughly 20% more
        color: '#3b82f6', // Blue
      },
      {
        level: 'B1',
        name: 'Intermediate',
        xpRequired: 40264,
        xpMax: 57520, // 50% of 115040
        percentageMin: 35,
        percentageMax: 50,
        chapters: '65-92',
        color: '#10b981', // Green
      },
      {
        level: 'B2',
        name: 'Upper Intermediate',
        xpRequired: 57520,
        xpMax: 80528, // 70% of 115040
        percentageMin: 50,
        percentageMax: 70,
        chapters: '93-130',
        color: '#f59e0b', // Amber
      },
      {
        level: 'C1',
        name: 'Advanced',
        xpRequired: 80528,
        xpMax: 97784, // 85% of 115040
        percentageMin: 70,
        percentageMax: 85,
        chapters: '131-157',
        color: '#ef4444', // Red
      },
      {
        level: 'C2',
        name: 'Mastery',
        xpRequired: 97784,
        xpMax: 115040, // 100%
        percentageMin: 85,
        percentageMax: 100,
        chapters: '158-185',
        color: '#8b5cf6', // Purple
      },
    ],
  };
}

export function getTotalCurrentXP(vocabXPData) {
  // Sum all XP from all words
  if (!vocabXPData || Object.keys(vocabXPData).length === 0) {
    return 0;
  }
  return Object.values(vocabXPData).reduce((sum, xp) => sum + xp, 0);
}

export function calculateLevelProgress(totalXP) {
  // Returns: { currentLevel, nextLevel, totalXP, xpInCurrentTier, xpToNextTier, percentToNext }
  const curve = getLevelCurve();
  
  let currentTier = curve.tiers[0];
  let nextTier = curve.tiers[1];
  
  for (let i = 0; i < curve.tiers.length; i++) {
    const tier = curve.tiers[i];
    if (totalXP >= tier.xpRequired && totalXP <= tier.xpMax) {
      currentTier = tier;
      nextTier = curve.tiers[i + 1] || tier; // If at max, nextTier = currentTier
      break;
    }
  }
  
  const xpInCurrentTier = totalXP - currentTier.xpRequired;
  const tierSize = currentTier.xpMax - currentTier.xpRequired;
  const xpToNextTier = Math.max(0, currentTier.xpMax - totalXP);
  const percentToNext = Math.round((xpInCurrentTier / tierSize) * 100);
  
  return {
    currentLevel: currentTier.level,
    currentName: currentTier.name,
    nextLevel: nextTier.level,
    nextName: nextTier.name,
    totalXP,
    xpInCurrentTier,
    xpToNextTier,
    xpForCurrentTier: tierSize,
    percentToNext,
    chapters: currentTier.chapters,
    color: currentTier.color,
    isMaxed: totalXP >= curve.tiers[curve.tiers.length - 1].xpMax,
  };
}

export function getLevelColor(level) {
  // Color gradient based on level
  if (level < 20) return '#6366f1'; // Indigo
  if (level < 35) return '#3b82f6'; // Blue
  if (level < 50) return '#10b981'; // Green
  if (level < 70) return '#f59e0b'; // Amber
  if (level < 85) return '#ef4444'; // Red
  return '#8b5cf6'; // Purple
}

export function loadVocabXP() {
  const stored = localStorage.getItem('vocabXP');
  return stored ? JSON.parse(stored) : {};
}

export function saveVocabXP(vocabXPData) {
  localStorage.setItem('vocabXP', JSON.stringify(vocabXPData));
}

export function getWordXP(wordId) {
  const vocabXP = loadVocabXP();
  return vocabXP[wordId] || 0;
}

export function updateWordXP(wordId, xpToAdd) {
  const vocabXP = loadVocabXP();
  const currentXP = vocabXP[wordId] || 0;
  vocabXP[wordId] = capWordXP(currentXP, xpToAdd);
  saveVocabXP(vocabXP);
  
  // If word reaches 20 XP, record as mastered
  if (vocabXP[wordId] === 20) {
    recordMastered(wordId);
  }
  
  return vocabXP[wordId];
}

export function getInstantCount(wordId) {
  const instant = JSON.parse(localStorage.getItem('instantCount') || '{}');
  return instant[wordId] || 0;
}

export function updateInstantCount(wordId) {
  const instant = JSON.parse(localStorage.getItem('instantCount') || '{}');
  instant[wordId] = (instant[wordId] || 0) + 1;
  localStorage.setItem('instantCount', JSON.stringify(instant));
  return instant[wordId];
}

export function resetInstantCount(wordId) {
  const instant = JSON.parse(localStorage.getItem('instantCount') || '{}');
  instant[wordId] = 0;
  localStorage.setItem('instantCount', JSON.stringify(instant));
}

export function checkForInstantBonus(wordId) {
  // Returns 20 if word has 3+ consecutive instant responses, otherwise null
  const count = getInstantCount(wordId);
  if (count >= 3) {
    return 20; // Max XP bonus
  }
  return null;
}

export function recordMastered(wordId) {
  const mastered = JSON.parse(localStorage.getItem('masteredWords') || '[]');
  if (!mastered.includes(wordId)) {
    mastered.push(wordId);
    localStorage.setItem('masteredWords', JSON.stringify(mastered));
  }
}
