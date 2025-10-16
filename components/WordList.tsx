import React, { useState, useRef } from 'react';
import { VocabularyWord } from '../types';
import { SpeakerIcon, MoreVerticalIcon, EditIcon, DeleteIcon } from './icons';

interface WordListProps {
  words: VocabularyWord[];
  onEdit: (index: number) => void;
  onDelete: (index: number) => void;
  onMove: (fromIndex: number, toIndex: number) => void;
  onRowClick: (index: number) => void;
  language: string;
}

export const WordList: React.FC<WordListProps> = ({ words, onEdit, onDelete, onMove, onRowClick, language }) => {
  const [menuOpenForIndex, setMenuOpenForIndex] = useState<number | null>(null);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const desktopListRef = useRef<HTMLTableSectionElement>(null);
  const mobileListRef = useRef<HTMLDivElement>(null);

  const handleSpeak = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    } else {
      alert('您的瀏覽器不支援語音合成功能。');
    }
  };

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = 'move';
    }
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;
    setDragOverIndex(index);
  };
  
  const handleDragLeave = () => setDragOverIndex(null);

  const handleDrop = (e: React.DragEvent, toIndex: number) => {
    e.preventDefault();
    if (draggedIndex === null) return;
    onMove(draggedIndex, toIndex);
    setDraggedIndex(null);
    setDragOverIndex(null);
  };
  
  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };
  
  const handleTouchStart = (e: React.TouchEvent, index: number) => {
    // Only start drag from the handle
    if ((e.target as HTMLElement).closest('.mobile-word-card-drag-handle')) {
        setDraggedIndex(index);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (draggedIndex === null) return;
    const touch = e.touches[0];
    const target = document.elementFromPoint(touch.clientX, touch.clientY);
    const card = target?.closest('.mobile-word-card');
    if (card && mobileListRef.current?.contains(card)) {
        const overIndex = Array.from(mobileListRef.current.children).indexOf(card);
        if (overIndex !== -1 && overIndex !== dragOverIndex) {
            setDragOverIndex(overIndex);
        }
    }
  };

  const handleTouchEnd = () => {
    if (draggedIndex !== null && dragOverIndex !== null && draggedIndex !== dragOverIndex) {
      onMove(draggedIndex, dragOverIndex);
    }
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const toggleMenu = (index: number) => {
    setMenuOpenForIndex(menuOpenForIndex === index ? null : index);
  };
  
  if (words.length === 0) {
      return (
          <div className="text-center py-10">
              <h3 className="text-xl font-medium text-gray-800">列表中沒有單字。</h3>
              <p className="mt-2 text-gray-500">新增一個單字或匯入 CSV 檔案以開始。</p>
          </div>
      )
  }

  const handleRowClick = (e: React.MouseEvent<HTMLElement>, index: number) => {
    const target = e.target as HTMLElement;
    if (target.closest('button') || target.closest('.action-cell-content') || target.closest('.mobile-word-card-drag-handle')) {
        return;
    }
    onRowClick(index);
  };

  return (
    <div className="w-full overflow-hidden h-full">
        {/* Desktop Table View */}
        <div className="word-list-table-container custom-scrollbar desktop-list-view">
            <table className="w-full word-list-table">
            <thead>
                <tr>
                <th scope="col" className="px-4 py-3 w-12 mobile-hidden"></th>
                <th scope="col" className="px-2 py-3 w-16 mobile-hidden">編號</th>
                <th scope="col" className="px-4 md:px-6 py-3">單字</th>
                <th scope="col" className="px-4 md:px-6 py-3">釋義</th>
                <th scope="col" className="px-4 md:px-6 py-3 mobile-hidden">例句</th>
                </tr>
            </thead>
            <tbody ref={desktopListRef} className="bg-white divide-y divide-gray-200">
                {words.map((wordData, index) => (
                <tr 
                    key={index} 
                    onClick={(e) => handleRowClick(e, index)}
                    className={`transition-colors 
                        ${(draggedIndex === index) ? 'opacity-50 touch-dragging' : ''} 
                        ${(dragOverIndex === index) ? 'drag-over-indicator' : ''}`
                    }
                    draggable
                    onDragStart={(e) => handleDragStart(e, index)}
                    onDragOver={(e) => handleDragOver(e, index)}
                    onDragLeave={handleDragLeave}
                    onDrop={(e) => handleDrop(e, index)}
                    onDragEnd={handleDragEnd}
                >
                    <td className="px-4 py-4 whitespace-nowrap align-top mobile-hidden">
                    <div draggable className={`action-cell-content ${draggedIndex === index ? 'dragging' : ''}`}>
                        <MoreVerticalIcon />
                    </div>
                    </td>
                    <td className="px-2 py-4 whitespace-nowrap align-top mobile-hidden">
                    <div className="text-sm text-gray-500 font-semibold pt-2">{index + 1}</div>
                    </td>
                    <td className="px-4 md:px-6 py-4 whitespace-normal align-top md:min-w-[250px]">
                    <div className="flex items-start">
                        <div>
                            <div className="text-lg md:text-xl lg:text-2xl font-bold text-gray-900" style={{ fontFamily: "'Songti SC', 'STSong', serif" }}>{wordData.word}</div>
                            <div className="text-base text-gray-500 mt-1">{wordData.phonetic}</div>
                        </div>
                        <div className="ml-auto flex items-center flex-shrink-0 pl-4">
                            <button onClick={(e) => { e.stopPropagation(); handleSpeak(wordData.word); }} className="text-gray-400 hover:text-blue-600 transition-colors">
                            <SpeakerIcon />
                            </button>
                            <button onClick={(e) => { e.stopPropagation(); toggleMenu(index); }} className="ml-2 text-gray-400 hover:text-blue-600">
                            <MoreVerticalIcon />
                            </button>
                        </div>
                    </div>
                    {menuOpenForIndex === index && (
                        <div ref={menuRef} className="context-menu" style={{ top: '50px', right: '20px' }}>
                            <button onClick={(e) => { e.stopPropagation(); onEdit(index); setMenuOpenForIndex(null); }}><EditIcon /> 編輯</button>
                            <button onClick={(e) => { e.stopPropagation(); onDelete(index); setMenuOpenForIndex(null); }} className="delete"><DeleteIcon/> 刪除</button>
                        </div>
                    )}
                    </td>
                    <td className="px-4 md:px-6 py-4 whitespace-normal align-top md:min-w-[250px]">
                    <div className="text-base text-gray-800">{wordData.definition[language]}</div>
                    </td>
                    <td className="px-4 md:px-6 py-4 whitespace-normal align-top md:min-w-[300px] mobile-hidden">
                    <div className="text-base text-gray-700 italic">"{wordData.example[language]}"</div>
                    </td>
                </tr>
                ))}
            </tbody>
            </table>
        </div>

        {/* Mobile Card List View */}
        <div 
            className="mobile-list-view custom-scrollbar" 
            ref={mobileListRef}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
        >
            {words.map((wordData, index) => (
                <div 
                    key={index} 
                    className={`mobile-word-card 
                        ${draggedIndex === index ? 'touch-dragging' : ''}
                        ${dragOverIndex === index ? 'drag-over-indicator' : ''}`
                    }
                    onClick={(e) => handleRowClick(e, index)}
                    onTouchStart={(e) => handleTouchStart(e, index)}
                >
                    <div className="mobile-word-card-number">{index + 1}</div>
                    <div className="mobile-word-card-content">
                        <div className="text-xl font-bold text-gray-900" style={{ fontFamily: "'Songti SC', 'STSong', serif" }}>{wordData.word}</div>
                        <div className="text-gray-700 mt-1">{wordData.definition[language]}</div>
                    </div>
                    <div className="mobile-word-card-drag-handle">
                        <MoreVerticalIcon />
                    </div>
                </div>
            ))}
        </div>
    </div>
  );
};