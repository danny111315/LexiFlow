import React, { useState, useEffect } from 'react';
import { VocabularyWord } from '../types';

interface AddWordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveWord: (word: VocabularyWord, index: number | null) => void;
  editingWord: { word: VocabularyWord; index: number } | null;
  language: string;
}

const InputField: React.FC<{label: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; placeholder?: string; isRequired?: boolean}> = ({ label, value, onChange, placeholder, isRequired = false }) => (
    <div>
        <label className="block text-sm font-medium text-gray-600 mb-1">
            {label}
            {isRequired && <span className="text-red-500 ml-1">*</span>}
        </label>
        <input
            type="text"
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            className="mt-1 block w-full modal-input"
        />
    </div>
);

export const AddWordModal: React.FC<AddWordModalProps> = ({ isOpen, onClose, onSaveWord, editingWord, language }) => {
  const [word, setWord] = useState('');
  const [phonetic, setPhonetic] = useState('');
  const [partOfSpeech, setPartOfSpeech] = useState('');
  const [definition, setDefinition] = useState('');
  const [example, setExample] = useState('');
  
  const isEditing = editingWord !== null;

  useEffect(() => {
    if (isOpen && isEditing) {
      setWord(editingWord.word.word);
      setPhonetic(editingWord.word.phonetic);
      setPartOfSpeech(editingWord.word.partOfSpeech);
      // For simplicity in the modal, we edit the primary language version.
      setDefinition(editingWord.word.definition['zh-TW']);
      setExample(editingWord.word.example['zh-TW']);
    } else if (!isOpen) {
        // Reset form when modal closes
        setWord('');
        setPhonetic('');
        setPartOfSpeech('');
        setDefinition('');
        setExample('');
    }
  }, [isOpen, editingWord, isEditing]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!word.trim() || !definition.trim()) {
      alert('「單字」和「釋義」為必填欄位。');
      return;
    }
    
    // For a new word, we'll need to create dummy translations
    const newWordData: VocabularyWord = {
        word,
        phonetic,
        partOfSpeech,
        definition: isEditing ? { ...editingWord.word.definition, 'zh-TW': definition } : { en: '...', 'zh-TW': definition, 'zh-CN': '...' },
        example: isEditing ? { ...editingWord.word.example, 'zh-TW': example } : { en: '...', 'zh-TW': example, 'zh-CN': '...' },
    };

    onSaveWord(newWordData, isEditing ? editingWord.index : null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-20 flex justify-center items-start pt-20 z-50 transition-opacity" onClick={onClose}>
      <div className="w-full max-w-md relative modal-sheet-content p-8" onClick={e => e.stopPropagation()}>
        <h2 className="text-xl font-bold mb-6 text-gray-800">{isEditing ? '編輯單字' : '新增單字'}</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <InputField label="單字" value={word} onChange={e => setWord(e.target.value)} placeholder="例如：talent" isRequired={true} />
          <InputField label="音標" value={phonetic} onChange={e => setPhonetic(e.target.value)} placeholder="例如：/ˈtælənt/" />
          <InputField label="詞性" value={partOfSpeech} onChange={e => setPartOfSpeech(e.target.value)} placeholder="例如：noun" />
          <InputField label="釋義 (繁中)" value={definition} onChange={e => setDefinition(e.target.value)} placeholder="例如：天賦，才能" isRequired={true} />
          <InputField label="例句 (繁中)" value={example} onChange={e => setExample(e.target.value)} placeholder="例如：She has a talent for music." />
          
          <div className="pt-4 flex justify-end gap-3">
            <button type="button" onClick={onClose} className="aqua-button">
              取消
            </button>
            <button type="submit" className="aqua-button font-bold">
              {isEditing ? '儲存變更' : '確認新增'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};