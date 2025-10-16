import React, { useState } from 'react';
import { VocabularyWord } from '../types';
import { SpeakerIcon, EyeIcon, EyeOffIcon } from './icons';

interface WordCardProps {
  wordData: VocabularyWord;
  isFlippable?: boolean;
  language: string;
}

const FONT_STYLE = { fontFamily: "'Songti SC', 'STSong', serif" };

export const WordCard: React.FC<WordCardProps> = ({ wordData, isFlippable = false, language }) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const [detailsVisible, setDetailsVisible] = useState(true);

  const handleSpeak = (e: React.MouseEvent, text: string) => {
    e.stopPropagation();
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    } else {
      alert('您的瀏覽器不支援語音合成功能。');
    }
  };

  const handleFlip = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isFlippable) {
      setIsFlipped(!isFlipped);
    }
  };

  const renderFormattedDefinition = (defString: string) => {
    if (!defString) return <p>N/A</p>;

    const keywords = ['noun:', 'adjective:', 'verb:', 'preposition:', 'adv:'];
    const hasKeywords = keywords.some(kw => defString.toLowerCase().includes(kw));

    if (!hasKeywords) {
      return <p className="text-xl text-gray-900 mt-1 font-bold">{defString}</p>;
    }

    const regex = /(noun:|adjective:|verb:|preposition:|adv:)\s*(.*?)(?=\s*(?:noun:|adjective:|verb:|preposition:|adv:)|$)/gi;
    const parts = [];
    let match;
    while ((match = regex.exec(defString)) !== null) {
      parts.push({
        pos: match[1].trim().replace(':', ''),
        def: match[2].trim(),
      });
    }

    if (parts.length === 0) {
      return <p className="text-xl text-gray-900 mt-1 font-bold">{defString}</p>;
    }

    return parts.map((part, index) => (
      <div key={index} className="mb-5">
        <span className="text-base font-semibold text-gray-500 capitalize">{part.pos}</span>
        <p className="text-xl text-gray-900 mt-1 font-bold">{part.def}</p>
      </div>
    ));
  };

  const getShortDefinition = (fullDefinition: string, mainPartOfSpeech: string): string => {
    if (!fullDefinition) return '';

    let targetDefinition = fullDefinition;

    // Try to find the specific part of speech if provided
    if (mainPartOfSpeech) {
        const posRegex = new RegExp(`(?:^|\\s)${mainPartOfSpeech.trim()}:\\s*(.*?)(?=\\s*(?:noun:|adjective:|verb:|preposition:|adv:)|$)`, 'i');
        const match = fullDefinition.match(posRegex);
        if (match && match[1]) {
            targetDefinition = match[1].trim();
        }
    }

    // Take up to the first 3 definitions separated by a semicolon
    const parts = targetDefinition.split(';').map(p => p.trim());
    const shortened = parts.slice(0, 3).join('; ');

    return shortened;
  };


  if (!isFlippable) {
    return (
      <div className="word-card-modern" style={FONT_STYLE}>
        <button 
          onClick={(e) => handleSpeak(e, wordData.word)} 
          className="word-card-speaker-button"
          aria-label="發音"
        >
          <SpeakerIcon />
        </button>
        <div className="flex flex-col items-center px-8">
          <h2 className="text-5xl font-bold text-gray-900 break-words">{wordData.word}</h2>
          {wordData.phonetic && <p className="text-2xl text-gray-500 mt-2 font-bold">{wordData.phonetic}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="flippable-card-container" onClick={handleFlip}>
      <div className={`flippable-card-inner ${isFlipped ? 'is-flipped' : ''}`}>
        <div className="flippable-card-front">
          <div className="word-card-modern" style={FONT_STYLE}>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setDetailsVisible(!detailsVisible);
              }}
              className="word-card-visibility-button"
              aria-label="切換詳情可見度"
            >
              {detailsVisible ? <EyeIcon /> : <EyeOffIcon />}
            </button>
            <button 
              onClick={(e) => handleSpeak(e, wordData.word)} 
              className="word-card-speaker-button"
              aria-label="發音"
            >
              <SpeakerIcon />
            </button>
            <div className="flex flex-col items-center px-8 w-full flex-grow overflow-y-auto custom-scrollbar">
              <h2 className="text-5xl font-bold text-gray-900 break-words">{wordData.word}</h2>
              {detailsVisible && wordData.phonetic && <p className="text-2xl text-gray-500 mt-2 font-bold">{wordData.phonetic}</p>}
              {detailsVisible && <p className="text-xl text-gray-600 mt-8 font-bold">{getShortDefinition(wordData.definition[language], wordData.partOfSpeech)}</p>}
            </div>
            <div className="absolute bottom-6 text-sm text-gray-400">點擊卡片查看更多資訊</div>
          </div>
        </div>
        <div className="flippable-card-back">
            <div className="word-card-modern" style={FONT_STYLE}>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setDetailsVisible(!detailsVisible);
                  }}
                  className="word-card-visibility-button"
                  aria-label="切換詳情可見度"
                >
                  {detailsVisible ? <EyeIcon /> : <EyeOffIcon />}
                </button>
                <button 
                  onClick={(e) => handleSpeak(e, wordData.word)} 
                  className="word-card-speaker-button"
                  aria-label="發音"
                >
                  <SpeakerIcon />
                </button>
                <div className="card-back-content custom-scrollbar">
                    <h2 className="text-3xl font-bold text-gray-900 mb-4">{wordData.word}</h2>
                    <div>
                        <h3>音標</h3>
                        {detailsVisible && <p className="font-bold">{wordData.phonetic || 'N/A'}</p>}
                    </div>
                    <div>
                        <h3>詞性</h3>
                        <p className="font-bold">{wordData.partOfSpeech || 'N/A'}</p>
                    </div>
                     <div>
                        <h3>釋義</h3>
                        {detailsVisible && renderFormattedDefinition(wordData.definition[language])}
                    </div>
                    <div>
                        <h3>例句</h3>
                        <p className="italic font-bold">"{wordData.example[language] || 'N/A'}"</p>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};