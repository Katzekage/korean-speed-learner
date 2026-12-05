import React, { useEffect } from 'react';

export default function ChapterBlueprint({ chapter, onStart }) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.code === 'Space' || e.key === 'Enter') {
        e.preventDefault();
        onStart();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onStart]);

  return (
    <div className="fixed inset-0 bg-pitch/95 backdrop-blur-sm z-50 flex items-center justify-center p-6">
      <div className="bg-card border-2 border-accent rounded-lg p-8 max-w-2xl">
        <h1 className="text-4xl font-bold text-accent mb-2">Chapter {chapter.chapter}</h1>
        <h2 className="text-2xl text-text mb-6">{chapter.title}</h2>

        <div className="space-y-4 mb-8">
          {chapter.blueprint.map((point, idx) => (
            <div key={idx} className="flex gap-4">
              <div className="text-accent font-bold text-xl">{idx + 1}.</div>
              <p className="text-lg text-gray-300 flex-1">{point}</p>
            </div>
          ))}
        </div>

        <button
          onClick={onStart}
          className="w-full px-6 py-4 bg-accent text-pitch font-bold text-lg rounded-lg hover:bg-opacity-90 transition-all"
        >
          Start Sprint (Space or Enter)
        </button>

        <p className="text-center text-sm text-gray-500 mt-4">Press B anytime to toggle this blueprint</p>
      </div>
    </div>
  );
}
