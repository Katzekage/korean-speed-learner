import React, { useState, useEffect } from 'react';
import './App.css';
import HomeScreen from './components/HomeScreen';
import ChapterBlueprint from './components/ChapterBlueprint';
import HangulSpeedBlitz from './components/modes/HangulSpeedBlitz';
import PatternRecognition from './components/modes/PatternRecognition';
import CloseProduction from './components/modes/CloseProduction';
import BossMix from './components/modes/BossMix';
import ProgressiveDifficulty from './components/modes/ProgressiveDifficulty';
import ImprovedReading from './components/modes/ImprovedReading';
import ChapterReading from './components/modes/ChapterReading';
import ChapterTexts from './components/modes/ChapterTexts';
import PostSprintStats from './components/PostSprintStats';
import VocabularyLibrary from './components/VocabularyLibrary';
import AnalysisBoard from './components/AnalysisBoard';
import HanjaDictionary from './components/HanjaDictionary';
import XPBreakdown from './components/XPBreakdown';
import VocabStats from './components/VocabStats';
import chaptersIndex from './data/chapters/chapters_index.json';
import { saveProgress } from './utils';

export default function App() {
  const [screen, setScreen] = useState('home');
  const [selectedChapter, setSelectedChapter] = useState(null);
  const [showBlueprint, setShowBlueprint] = useState(false);
  const [sprintStats, setSprintStats] = useState(null);
  const [chapters, setChapters] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load all chapters on mount
  useEffect(() => {
    const loadChapters = async () => {
      try {
        const loadedChapters = await Promise.all(
          chaptersIndex.chapters.map(async (meta) => {
            const response = await fetch(`/data/chapters/${meta.file}`);
            if (!response.ok) throw new Error(`Failed to load ${meta.file}`);
            return response.json();
          })
        );
        setChapters(loadedChapters);
        setLoading(false);
      } catch (err) {
        console.error('Error loading chapters:', err);
        setLoading(false);
      }
    };
    loadChapters();
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'b' || e.key === 'B') {
        setShowBlueprint(!showBlueprint);
      }
      if (e.key === 'Escape') {
        setScreen('home');
        setSelectedChapter(null);
        setShowBlueprint(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showBlueprint]);

  const handleChapterSelect = (chapterId) => {
    const chapter = chapters.find(c => c.id === chapterId);
    setSelectedChapter(chapter);
    setShowBlueprint(true);
  };

  const handleStartSprint = () => {
    setShowBlueprint(false);
    if (selectedChapter.mode === 'hangul_speed_blitz') {
      setScreen('hangul_blitz');
    } else if (selectedChapter.mode === 'pattern_recognition') {
      setScreen('pattern_recognition');
    } else if (selectedChapter.mode === 'cloze_production') {
      setScreen('cloze_production');
    }
  };

  const handleBossMix = () => {
    setScreen('boss_mix');
  };

  const handleChapterReadingSelect = (chapterId) => {
    const chapterIndex = chapters.findIndex(c => c.id === chapterId);
    if (chapterIndex === -1) return;
    
    // Collect words from chapter 0 to current chapter (progressive)
    const readingCards = chapters.slice(0, chapterIndex + 1)
      .flatMap(ch => ch.cards || [])
      .map(card => ({
        korean: card.korean,
        english: card.english,
      }));
    
    setSelectedChapter({ 
      id: chapterId,
      cards: readingCards,
      title: chapters[chapterIndex].title,
      chapter: chapters[chapterIndex].chapter
    });
    setScreen('chapter_reading');
  };

  const handleChapterTexts = (chapterId) => {
    const chapterIndex = chapters.findIndex(c => c.id === chapterId);
    if (chapterIndex === -1) return;
    
    setSelectedChapter({
      id: chapterId,
      title: chapters[chapterIndex].title,
      chapter: chapters[chapterIndex].chapter,
      index: chapterIndex
    });
    setScreen('chapter_texts');
  };

  const handleProgressiveDifficulty = () => {
    setScreen('progressive_difficulty');
  };

  const handleImprovedReading = () => {
    setScreen('improved_reading');
  };

  const handleSprintComplete = (stats) => {
    // Save sprint to history
    const history = JSON.parse(localStorage.getItem('sprintHistory') || '[]');
    history.push({
      ...stats,
      chapterId: selectedChapter?.id,
      timestamp: Date.now(),
    });
    localStorage.setItem('sprintHistory', JSON.stringify(history));

    setSprintStats(stats);
    setScreen('post_sprint');
  };

  const handleBackToHome = () => {
    setScreen('home');
    setSelectedChapter(null);
    setSprintStats(null);
  };

  return (
    <div className="app bg-pitch text-text min-h-screen flex flex-col">
      {loading && (
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <p className="text-text mb-4">Loading chapters...</p>
            <div className="text-sm text-text-muted">Found {chaptersIndex.total_chapters} chapters ({chaptersIndex.total_words} words)</div>
          </div>
        </div>
      )}

      {!loading && (
        <>
          {showBlueprint && selectedChapter && (
            <ChapterBlueprint chapter={selectedChapter} onStart={handleStartSprint} />
          )}

      {screen === 'home' && (
        <HomeScreen 
          chapters={chapters}
          onChapterSelect={handleChapterSelect}
          onChapterReadingSelect={handleChapterReadingSelect}
          onChapterTexts={handleChapterTexts}
          onBossMix={handleBossMix}
          onProgressiveDifficulty={handleProgressiveDifficulty}
          onImprovedReading={handleImprovedReading}
          onVocabLibrary={() => setScreen('vocab_library')}
          onAnalysis={() => setScreen('analysis_board')}
          onHanja={() => setScreen('hanja_dict')}
          onXPBreakdown={() => setScreen('xp_breakdown')}
        />
      )}

      {screen === 'hangul_blitz' && (
        <HangulSpeedBlitz
          cards={selectedChapter.cards}
          onComplete={handleSprintComplete}
          onBack={handleBackToHome}
        />
      )}

      {screen === 'pattern_recognition' && (
        <PatternRecognition
          cards={selectedChapter.cards}
          onComplete={handleSprintComplete}
          onBack={handleBackToHome}
        />
      )}

      {screen === 'cloze_production' && (
        <CloseProduction
          cards={selectedChapter.cards}
          onComplete={handleSprintComplete}
          onBack={handleBackToHome}
        />
      )}

      {screen === 'boss_mix' && (
        <BossMix
          chapters={chapters}
          onComplete={handleSprintComplete}
          onBack={handleBackToHome}
        />
      )}

      {screen === 'chapter_reading' && (
        <ChapterReading
          chapter={selectedChapter}
          chapters={chapters}
          onBack={handleBackToHome}
        />
      )}

      {screen === 'chapter_texts' && (
        <ChapterTexts
          chapter={selectedChapter}
          chapterIndex={selectedChapter?.index}
          chapters={chapters}
          onBack={handleBackToHome}
        />
      )}

      {screen === 'progressive_difficulty' && (
        <ProgressiveDifficulty
          chapters={chapters}
          onComplete={handleSprintComplete}
          onBack={handleBackToHome}
        />
      )}

      {screen === 'improved_reading' && (
        <ImprovedReading onBack={handleBackToHome} />
      )}

      {screen === 'post_sprint' && (
        <PostSprintStats stats={sprintStats} onBack={handleBackToHome} />
      )}

      {screen === 'vocab_library' && (
        <VocabularyLibrary chapters={chapters} onBack={handleBackToHome} />
      )}

      {screen === 'analysis_board' && (
        <AnalysisBoard chapters={chapters} onBack={handleBackToHome} />
      )}

      {screen === 'hanja_dict' && (
        <HanjaDictionary chapters={chapters} onBack={handleBackToHome} />
      )}

      {screen === 'xp_breakdown' && (
        <XPBreakdown chapters={chapters} onBack={handleBackToHome} />
      )}
        </>
      )}
    </div>
  );
}
