import React, { useState, useEffect } from 'react';

const HANGUL_GUIDE = {
  consonants: [
    { korean: 'ㄱ', romanized: 'g', english: 'g as in "go"', name: 'giyeok' },
    { korean: 'ㄲ', romanized: 'kk', english: 'double g (harder)', name: 'ssang-giyeok' },
    { korean: 'ㄴ', romanized: 'n', english: 'n as in "no"', name: 'nieun' },
    { korean: 'ㄷ', romanized: 'd', english: 'd as in "do"', name: 'digeut' },
    { korean: 'ㄸ', romanized: 'tt', english: 'double d (harder)', name: 'ssang-digeut' },
    { korean: 'ㄹ', romanized: 'r/l', english: 'r or l sound (depends on position)', name: 'rieul' },
    { korean: 'ㅁ', romanized: 'm', english: 'm as in "me"', name: 'mieum' },
    { korean: 'ㅂ', romanized: 'b', english: 'b as in "be"', name: 'bieup' },
    { korean: 'ㅃ', romanized: 'pp', english: 'double b (harder)', name: 'ssang-bieup' },
    { korean: 'ㅅ', romanized: 's', english: 's as in "see"', name: 'siot' },
    { korean: 'ㅆ', romanized: 'ss', english: 'double s (harder)', name: 'ssang-siot' },
    { korean: 'ㅇ', romanized: 'ng', english: 'silent or ng at end', name: 'ieung' },
    { korean: 'ㅈ', romanized: 'j', english: 'j as in "just"', name: 'jieut' },
    { korean: 'ㅉ', romanized: 'jj', english: 'double j (harder)', name: 'ssang-jieut' },
    { korean: 'ㅊ', romanized: 'ch', english: 'ch as in "chop"', name: 'chieut' },
    { korean: 'ㅋ', romanized: 'k', english: 'k as in "king" (harder than ㄱ)', name: 'kieuk' },
    { korean: 'ㅌ', romanized: 't', english: 't as in "top" (harder than ㄷ)', name: 'tieut' },
    { korean: 'ㅍ', romanized: 'p', english: 'p as in "pick" (harder than ㅂ)', name: 'pieup' },
    { korean: 'ㅎ', romanized: 'h', english: 'h as in "hello"', name: 'hieuh' },
  ],
  vowels: [
    { korean: 'ㅏ', romanized: 'a', english: 'ah as in "father"', name: 'a' },
    { korean: 'ㅑ', romanized: 'ya', english: 'yah as in "yard"', name: 'ya' },
    { korean: 'ㅓ', romanized: 'eo', english: 'uh as in "bud"', name: 'eo' },
    { korean: 'ㅕ', romanized: 'yeo', english: 'yuh sound', name: 'yeo' },
    { korean: 'ㅗ', romanized: 'o', english: 'o as in "go"', name: 'o' },
    { korean: 'ㅛ', romanized: 'yo', english: 'yo as in "yoga"', name: 'yo' },
    { korean: 'ㅜ', romanized: 'u', english: 'oo as in "moon"', name: 'u' },
    { korean: 'ㅠ', romanized: 'yu', english: 'yoo as in "you"', name: 'yu' },
    { korean: 'ㅡ', romanized: 'eu', english: 'eu (no English equivalent, like German ü)', name: 'eu' },
    { korean: 'ㅣ', romanized: 'i', english: 'ee as in "see"', name: 'i' },
    { korean: 'ㅐ', romanized: 'ae', english: 'ae as in "cat" (slight diff from ㅏ)', name: 'ae' },
    { korean: 'ㅒ', romanized: 'yae', english: 'yae sound', name: 'yae' },
    { korean: 'ㅔ', romanized: 'e', english: 'eh as in "bed"', name: 'e' },
    { korean: 'ㅖ', romanized: 'oe', english: 'oe diphthong', name: 'oe' },
    { korean: 'ㅘ', romanized: 'wa', english: 'wa as in "water"', name: 'wa' },
    { korean: 'ㅙ', romanized: 'wae', english: 'wae sound', name: 'wae' },
    { korean: 'ㅚ', romanized: 'o', english: 'o (alternative)', name: 'o-alt' },
  ],
};

const WORD_ENDINGS = [
  { korean: '다', romanized: 'da', meaning: 'Base form ending (verbs/adjectives)', type: 'verb-ending', example: '가다 (go), 하다 (do)' },
  { korean: '이다', romanized: 'ida', meaning: 'Is/to be (noun)', type: 'verb', example: '학생이다 (is a student)' },
  { korean: '아/어요', romanized: 'a/eo-yo', meaning: 'Polite present tense', type: 'verb-ending', example: '가요 (goes/is going)' },
  { korean: '습니다', romanized: 'seumnida', meaning: 'Formal polite present', type: 'verb-ending', example: '합니다 (does - formal)' },
  { korean: '었다', romanized: 'eosda', meaning: 'Past tense', type: 'verb-ending', example: '갔다 (went)' },
  { korean: '을/를', romanized: 'eul/reul', meaning: 'Object particle (accuses)', type: 'particle', example: '책을 (book - object)' },
  { korean: '이/가', romanized: 'i/ga', meaning: 'Subject particle (nominative)', type: 'particle', example: '나가 (I - subject)' },
  { korean: '은/는', romanized: 'eun/neun', meaning: 'Topic particle (contrast)', type: 'particle', example: '나는 (as for me, speaking of me)' },
  { korean: '에', romanized: 'e', meaning: 'Location/direction particle', type: 'particle', example: '학교에 (at/to school)' },
  { korean: '에서', romanized: 'e-seo', meaning: 'From/at (location of action)', type: 'particle', example: '학교에서 (at school - studying there)' },
  { korean: '와/과', romanized: 'wa/gwa', meaning: 'And/with particle', type: 'particle', example: '나와 (and me, with me)' },
  { korean: '의', romanized: 'ui', meaning: 'Possessive particle (of)', type: 'particle', example: '나의 책 (my book)' },
  { korean: '네요', romanized: 'ne-yo', meaning: 'Exclamation (I see that)', type: 'ending', example: '예쁘네요 (It\'s pretty!)' },
  { korean: '고 싶다', romanized: 'go sip-da', meaning: 'Want to (verb)', type: 'verb-pattern', example: '먹고 싶다 (want to eat)' },
  { korean: '아/어서', romanized: 'a/eo-seo', meaning: 'Because/so that (conjunction)', type: 'conjunction', example: '피곤해서 (because I\'m tired)' },
  { korean: '고', romanized: 'go', meaning: 'And/then (conjunction)', type: 'conjunction', example: '먹고 (eat and then...)' },
  { korean: '을/를 수 없다', romanized: 'eul/reul su eop-da', meaning: 'Cannot (negation)', type: 'verb-pattern', example: '할 수 없다 (cannot do)' },
  { korean: '아/어야 한다', romanized: 'a/eo-ya han-da', meaning: 'Must/have to', type: 'verb-pattern', example: '가야 한다 (must go)' },
];

export default function HanjaDictionary({ chapters, onBack }) {
  const [hanja, setHanja] = useState([]);
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState('hanja'); // 'hanja', 'hangul', 'endings'

  useEffect(() => {
    if (!chapters || chapters.length === 0) return;

    const hanjaMap = {};

    chapters.forEach(ch => {
      (ch.cards || []).forEach(card => {
        if (card.breakdown) {
          card.breakdown.forEach(item => {
            if (item.hanja) {
              const key = item.hanja;
              if (!hanjaMap[key]) {
                hanjaMap[key] = {
                  hanja: item.hanja,
                  chunk: item.chunk,
                  meaning: item.meaning,
                  examples: [],
                };
              }
              hanjaMap[key].examples.push({
                korean: card.korean,
                english: card.english || '',
              });
            }
          });
        }
      });
    });

    setHanja(Object.values(hanjaMap).sort((a, b) => a.hanja.localeCompare(b.hanja)));
  }, [chapters]);

  const filtered = hanja.filter(h =>
    h.hanja.includes(search) ||
    h.chunk.includes(search) ||
    h.meaning.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-4 min-h-screen flex flex-col gap-4 bg-pitch text-text">
      {/* Back Button */}
      <button
        onClick={onBack}
        className="px-3 py-2 bg-accent text-pitch font-bold rounded text-sm hover:bg-opacity-90 self-start"
      >
        Back
      </button>

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-accent">📖 Reference Guide</h1>
        
        {/* Tabs */}
        <div className="flex gap-2 mt-3 border-b border-gray-900">
          <button
            onClick={() => { setTab('hanja'); setSearch(''); }}
            className={`px-4 py-2 text-sm font-bold ${tab === 'hanja' ? 'text-accent border-b-2 border-accent' : 'text-gray-500'}`}
          >
            Hanja Dictionary
          </button>
          <button
            onClick={() => { setTab('hangul'); setSearch(''); }}
            className={`px-4 py-2 text-sm font-bold ${tab === 'hangul' ? 'text-accent border-b-2 border-accent' : 'text-gray-500'}`}
          >
            Hangul Alphabet
          </button>
          <button
            onClick={() => { setTab('endings'); setSearch(''); }}
            className={`px-4 py-2 text-sm font-bold ${tab === 'endings' ? 'text-accent border-b-2 border-accent' : 'text-gray-500'}`}
          >
            Word Endings & Grammar
          </button>
        </div>
      </div>

      {/* TAB 1: Hanja Dictionary */}
      {tab === 'hanja' && (
        <>
          <input
            type="text"
            placeholder="Search hanja, syllable, or meaning..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded text-sm text-text focus:outline-none focus:border-accent"
          />
          <div className="flex-1 overflow-y-auto text-sm font-mono">
            {filtered.length === 0 ? (
              <p className="text-gray-500">No results found</p>
            ) : (
              <div className="space-y-1">
                {filtered.map((h, idx) => (
                  <div key={idx} className="border-b border-gray-900 py-1">
                    <div className="flex gap-3 items-start">
                      <span className="text-accent font-bold text-lg w-8">{h.hanja}</span>
                      <div className="flex-1">
                        <div className="text-text">
                          <span className="font-bold">{h.chunk}</span>
                          <span className="text-gray-500 ml-2">{h.meaning}</span>
                        </div>
                        <div className="text-gray-600 text-xs mt-1">
                          {h.examples.slice(0, 2).map((ex, i) => (
                            <div key={i} className="ml-2">
                              {ex.korean} — {ex.english}
                            </div>
                          ))}
                          {h.examples.length > 2 && (
                            <div className="ml-2 text-gray-700">+{h.examples.length - 2} more</div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {/* TAB 2: Hangul Alphabet */}
      {tab === 'hangul' && (
        <div className="flex-1 overflow-y-auto text-xs font-mono space-y-4">
          {/* Consonants */}
          <div>
            <h2 className="text-lg font-bold text-accent mb-2"> consonants 초성</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-1">
              {HANGUL_GUIDE.consonants.map((c, i) => (
                <div key={i} className="border border-gray-800 p-2 rounded">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-bold text-accent w-10 text-center">{c.korean}</span>
                    <div className="flex-1">
                      <div className="text-text">{c.romanized}</div>
                      <div className="text-gray-500 text-xs">{c.english}</div>
                      <div className="text-gray-600 text-xs italic">{c.name}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Vowels */}
          <div>
            <h2 className="text-lg font-bold text-accent mb-2">vowels 모음</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-1">
              {HANGUL_GUIDE.vowels.map((v, i) => (
                <div key={i} className="border border-gray-800 p-2 rounded">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-bold text-accent w-10 text-center">{v.korean}</span>
                    <div className="flex-1">
                      <div className="text-text">{v.romanized}</div>
                      <div className="text-gray-500 text-xs">{v.english}</div>
                      <div className="text-gray-600 text-xs italic">{v.name}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Word Endings & Grammar */}
      {tab === 'endings' && (
        <div className="flex-1 overflow-y-auto text-xs font-mono space-y-1">
          <div className="mb-2 text-gray-400 text-xs">
            Particle = changes meaning/function of word | Ending = changes verb tense | Conjunction = connects clauses
          </div>
          {WORD_ENDINGS.map((item, idx) => (
            <div key={idx} className="border-b border-gray-900 py-2 pb-2">
              <div className="flex gap-2 items-start">
                <span className="text-accent font-bold text-base w-16 flex-shrink-0">{item.korean}</span>
                <div className="flex-1">
                  <div className="text-text">
                    <span className="font-bold">{item.romanized}</span>
                    <span className="ml-2 bg-gray-800 px-2 py-0.5 rounded text-xs text-gray-300">
                      {item.type}
                    </span>
                  </div>
                  <div className="text-gray-400 mt-0.5">{item.meaning}</div>
                  <div className="text-gray-600 mt-0.5 italic">Example: {item.example}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Footer */}
    </div>
  );
}
