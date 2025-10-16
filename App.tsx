import React, { useState, useRef, useCallback, useEffect } from 'react';
import { VocabularyWord, ViewMode } from './types';
import { parseCSV, exportToCSV } from './services/csvService';
import { AddWordModal } from './components/AddWordModal';
import { WordCard } from './components/WordCard';
import { WordList } from './components/WordList';
import { PlusIcon, UploadIcon, DownloadIcon, GridViewIcon, ListViewIcon, LexiFlowIcon, FocusIcon, LeftArrowIcon, RightArrowIcon, SettingsIcon } from './components/icons';

const initialWords: VocabularyWord[] = [
    { word: "talent", phonetic: "ˈtælənt", partOfSpeech: "noun", definition: { en: "Natural aptitude or skill.", 'zh-TW': "天賦，才能；天才，人才", 'zh-CN': "天赋，才能；天才，人才" }, example: { en: "Meta's 'hiring freeze' thaws very quickly when it comes to the top AI talent.", 'zh-TW': "當涉及到頂尖的AI人才時，Meta的“招聘凍結”很快就解凍了。", 'zh-CN': "当涉及到顶尖的AI人才时，Meta的“招聘冻结”很快就解冻了。" } },
    { word: "major", phonetic: "ˈmeɪdʒə(r)", partOfSpeech: "adjective", definition: { en: "Important, serious, or significant.", 'zh-TW': "重大的，主要的", 'zh-CN': "重大的，主要的" }, example: { en: "Another major talent acquisition for Mark Zuckerberg’s Superintelligence Lab.", 'zh-TW': "馬克·祖克柏的超級智慧實驗室又一次重大人才收購。", 'zh-CN': "马克·扎克伯格的超级智能实验室又一次重大人才收购。" } },
    { word: "acquisition", phonetic: "ˌækwɪˈzɪʃ(ə)n", partOfSpeech: "noun", definition: { en: "An asset or object bought or obtained.", 'zh-TW': "收購，購置的產業", 'zh-CN': "收购，购置的产业" }, example: { en: "Marking another major talent acquisition for Mark Zuckerberg’s Superintelligence Lab.", 'zh-TW': "標誌著馬克·祖克柏的超級智慧實驗室的又一次重大人才收購。", 'zh-CN': "标志着马克·扎克伯格的超级智能实验室的又一次重大人才收购。" } },
    { word: "internal", phonetic: "ɪnˈtɜːn(ə)l", partOfSpeech: "adjective", definition: { en: "Of or situated on the inside.", 'zh-TW': "內部的，體內的", 'zh-CN': "内部的，体内的" }, example: { en: "He confirmed his exit in an internal message.", 'zh-TW': "他在一則內部訊息中確認了他的退出。", 'zh-CN': "他在一则内部讯息中确认了他的退出。" } },
    { word: "collaboration", phonetic: "kəˌlæbəˈreɪʃ(ə)n", partOfSpeech: "noun", definition: { en: "The action of working with someone to produce something.", 'zh-TW': "合作，協作", 'zh-CN': "合作，协作" }, example: { en: "AI hasn't solved the team-wide collaboration problem.", 'zh-TW': "人工智慧尚未解決團隊協作的問題。", 'zh-CN': "人工智能尚未解决团队协作的问题。" } },
    { word: "vulnerable", phonetic: "ˈvʌlnərəbl", partOfSpeech: "adjective", definition: { en: "Exposed to the possibility of being attacked or harmed.", 'zh-TW': "（身體或精神）脆弱的，易受傷的", 'zh-CN': "（身体或精神）脆弱的，易受伤的" }, example: { en: "Someone is vulnerable to having their perspectives shaped or reinforced.", 'zh-TW': "有些人的觀點很容易被塑造或強化。", 'zh-CN': "有些人的观点很容易被塑造或强化。" } },
];

const translations: { [key: string]: { [key: string]: string } } = {
    'focus': { 'en': 'Focus', 'zh-TW': '專注', 'zh-CN': '专注' },
    'import': { 'en': 'Import', 'zh-TW': '匯入', 'zh-CN': '导入' },
    'export': { 'en': 'Export', 'zh-TW': '匯出', 'zh-CN': '导出' },
    'add_word': { 'en': 'Add Word', 'zh-TW': '新增單字', 'zh-CN': '新增单词' },
    'exit_focus': { 'en': 'Exit Focus Mode', 'zh-TW': '離開專注模式', 'zh-CN': '离开专注模式' },
    'settings': { 'en': 'Settings', 'zh-TW': '設定', 'zh-CN': '设定' },
    'login': { 'en': 'Account', 'zh-TW': '帳號', 'zh-CN': '帐号' },
    'language': { 'en': 'Language', 'zh-TW': '語言', 'zh-CN': '语言' },
    'auto_hide_toolbar': { 'en': 'Auto-hide Toolbar', 'zh-TW': '自動隱藏工具列', 'zh-CN': '自动隐藏工具列' },
};

const App: React.FC = () => {
    const [words, setWords] = useState<VocabularyWord[]>(initialWords);
    const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.Card);
    const [currentCardIndex, setCurrentCardIndex] = useState(0);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingWord, setEditingWord] = useState<{ word: VocabularyWord; index: number } | null>(null);
    const [isFocusMode, setIsFocusMode] = useState(false);
    const [isNavVisible, setIsNavVisible] = useState(false);
    const [viewingCard, setViewingCard] = useState<VocabularyWord | null>(null);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [language, setLanguage] = useState('zh-TW'); // en, zh-TW, zh-CN
    const [autoHideToolbar, setAutoHideToolbar] = useState(false);
    const [isToolbarVisible, setIsToolbarVisible] = useState(true);

    const fileInputRef = useRef<HTMLInputElement>(null);
    const navTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const toolbarTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const touchStartX = useRef(0);
    const touchEndX = useRef(0);
    const touchStartIndex = useRef(0);
    const SWIPE_THRESHOLD = 50;

    const t = (key: string) => translations[key]?.[language] || key;

    // --- Navigation and Toolbar Visibility ---
    const showNav = useCallback(() => {
        if (navTimeoutRef.current) clearTimeout(navTimeoutRef.current);
        setIsNavVisible(true);
        navTimeoutRef.current = setTimeout(() => setIsNavVisible(false), 2000);
    }, []);
    
    const hideNav = useCallback(() => {
        if (navTimeoutRef.current) clearTimeout(navTimeoutRef.current);
        setIsNavVisible(false);
    }, []);
    
    const showToolbar = useCallback(() => {
        if (!autoHideToolbar) return;
        if (toolbarTimeoutRef.current) clearTimeout(toolbarTimeoutRef.current);
        setIsToolbarVisible(true);
        toolbarTimeoutRef.current = setTimeout(() => setIsToolbarVisible(false), 3000);
    }, [autoHideToolbar]);
    
    useEffect(() => {
        if (autoHideToolbar) {
            showToolbar();
        } else {
            if (toolbarTimeoutRef.current) clearTimeout(toolbarTimeoutRef.current);
            setIsToolbarVisible(true);
        }
    }, [autoHideToolbar, showToolbar]);
    
    const handleContentInteraction = (e: React.MouseEvent) => {
        if (!autoHideToolbar) return;
        const mainContentEl = e.currentTarget;
        const rect = mainContentEl.getBoundingClientRect();
        const y = e.clientY - rect.top;

        if (y < 40) {
            showToolbar();
        }
    };


    // --- Swipe and Key Handlers ---
    const handleNext = useCallback(() => {
      setCurrentCardIndex(i => Math.min(i + 1, words.length - 1));
      showNav();
    }, [words.length, showNav]);

    const handlePrev = useCallback(() => {
      setCurrentCardIndex(i => Math.max(i - 1, 0));
      showNav();
    }, [showNav]);

    const handleTouchStart = (e: React.TouchEvent) => {
        touchEndX.current = 0;
        touchStartX.current = e.targetTouches[0].clientX;
        touchStartIndex.current = currentCardIndex; // Store initial index
        showNav();
    };

    const handleTouchMove = (e: React.TouchEvent) => {
        if (touchStartX.current === 0) return; // Not a drag
        
        const currentX = e.targetTouches[0].clientX;
        touchEndX.current = currentX;
        const deltaX = currentX - touchStartX.current;
        
        // Sensitivity: how many pixels to drag for one card change
        const SENSITIVITY = 60; 
        const cardShift = Math.round(deltaX / SENSITIVITY);

        const newIndex = touchStartIndex.current - cardShift;
        const clampedIndex = Math.max(0, Math.min(newIndex, words.length - 1));
        
        if (clampedIndex !== currentCardIndex) {
            setCurrentCardIndex(clampedIndex);
        }
    };

    const handleTouchEnd = () => {
        // Only reset tracking variables. The index is already set.
        touchStartX.current = 0;
        touchEndX.current = 0;
    };

    const handleSidebarSwipe = (e: React.TouchEvent<HTMLDivElement>) => {
        if (touchStartX.current - touchEndX.current > SWIPE_THRESHOLD && touchEndX.current !== 0) {
            setIsSidebarOpen(false);
        } else if (touchEndX.current - touchStartX.current > SWIPE_THRESHOLD && touchEndX.current !== 0) {
            setIsSidebarOpen(true);
        }
    }
    
    const handleEdgeSwipeStart = (e: React.TouchEvent<HTMLDivElement>) => {
        const touch = e.targetTouches[0];
        if (window.innerWidth - touch.clientX < 50) { // Right edge swipe
             touchStartX.current = touch.clientX;
        } else {
             touchStartX.current = 0;
        }
    }
    
    const handleEdgeSwipeMove = (e: React.TouchEvent<HTMLDivElement>) => {
        if(touchStartX.current > 0) touchEndX.current = e.targetTouches[0].clientX;
    }
    
    const handleEdgeSwipeEnd = () => {
        if (touchStartX.current > 0 && touchEndX.current > 0 && touchStartX.current - touchEndX.current > SWIPE_THRESHOLD) {
            setIsSidebarOpen(true);
        }
        touchStartX.current = 0;
        touchEndX.current = 0;
    }


    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (isModalOpen || viewingCard) {
                if(e.key === 'Escape') {
                    setViewingCard(null);
                    setIsModalOpen(false);
                }
                return;
            }
            if (isFocusMode && e.key === 'Escape') setIsFocusMode(false);
            if (viewMode === ViewMode.Card) {
                if (e.key === 'ArrowRight') handleNext();
                else if (e.key === 'ArrowLeft') handlePrev();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [viewMode, handleNext, handlePrev, isFocusMode, isModalOpen, viewingCard]);


    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const text = e.target?.result as string;
                try {
                    const newWords = parseCSV(text);
                    if (newWords.length > 0) {
                        setWords(currentWords => [...currentWords, ...newWords]);
                        alert(`成功匯入 ${newWords.length} 個單字！`);
                    } else {
                        alert('CSV 檔案中找不到有效的單字。');
                    }
                } catch (error) {
                    alert("解析 CSV 檔案失敗，請檢查檔案格式。");
                }
            };
            reader.readAsText(file, 'UTF-8');
        }
        event.target.value = '';
    };

    const handleImportClick = () => fileInputRef.current?.click();

    const handleExportClick = () => {
        if(words.length === 0) {
            alert("您的單字列表是空的。");
            return;
        }
        exportToCSV(words);
    };

    const handleSaveWord = (word: VocabularyWord, index: number | null) => {
        if (index !== null) { // Editing
            setWords(words.map((w, i) => i === index ? word : w));
        } else { // Adding
            setWords(prevWords => [...prevWords, word]);
            setTimeout(() => setCurrentCardIndex(words.length), 0);
        }
    };

    const handleOpenAddModal = () => {
        setEditingWord(null);
        setIsModalOpen(true);
    };

    const handleOpenEditModal = (index: number) => {
        setEditingWord({ word: words[index], index });
        setIsModalOpen(true);
    };
    
    const handleDeleteWord = (index: number) => {
        if (window.confirm(`確定要刪除單字 "${words[index].word}" 嗎？`)) {
            if (index < currentCardIndex) setCurrentCardIndex(i => i-1);
            else if (index === currentCardIndex && index === words.length - 1) setCurrentCardIndex(i => Math.max(0, i-1));
            setWords(currentWords => currentWords.filter((_, i) => i !== index));
        }
    };
    
    const handleMoveWord = (fromIndex: number, toIndex: number) => {
        const newWords = [...words];
        const [movedWord] = newWords.splice(fromIndex, 1);
        newWords.splice(toIndex, 0, movedWord);
        setWords(newWords);
    };

    const handleRowClick = (index: number) => setViewingCard(words[index]);

    const renderCardView = () => (
        <div className="h-full w-full relative"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onMouseEnter={showNav}
            onMouseLeave={hideNav}
            onMouseMove={showNav}
        >
            <div className="coverflow-container">
                <div className="coverflow-list">
                    {words.map((word, index) => {
                        const delta = index - currentCardIndex;
                        const rotateY = delta * -40;
                        const translateX = delta * (350 * 0.6);
                        const translateZ = Math.abs(delta) * -200;

                        return (
                             <div
                                key={index}
                                className="coverflow-card-wrapper"
                                style={{
                                    transform: `translate(-50%, -50%) translateX(${translateX}px) translateZ(${translateZ}px) rotateY(${rotateY}deg)`,
                                    zIndex: words.length - Math.abs(delta),
                                }}
                                onClick={() => {
                                    if(index === currentCardIndex) {
                                        handleRowClick(index);
                                    } else {
                                        setCurrentCardIndex(index);
                                    }
                                }}
                            >
                                <WordCard wordData={word} language={language} />
                            </div>
                        );
                    })}
                </div>
            </div>
             {words.length > 1 && (
                <>
                    <button 
                      className={`coverflow-nav-button left ${isNavVisible ? 'visible' : ''} ${currentCardIndex === 0 ? 'disabled' : ''}`}
                      onClick={handlePrev} disabled={currentCardIndex === 0}
                    ><LeftArrowIcon /></button>
                    <button 
                      className={`coverflow-nav-button right ${isNavVisible ? 'visible' : ''} ${currentCardIndex === words.length - 1 ? 'disabled' : ''}`}
                      onClick={handleNext} disabled={currentCardIndex === words.length - 1}
                    ><RightArrowIcon /></button>
                </>
            )}
            <div className={`text-center mt-4 text-sm absolute bottom-4 left-0 right-0 ${isFocusMode ? 'text-gray-400' : 'text-gray-500'}`}>
                {words.length > 0 ? `${currentCardIndex + 1} / ${words.length}` : ''}
            </div>
        </div>
    );
    
    const renderCardModal = () => {
        if (!viewingCard) return null;
        return (
          <div 
            className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50 transition-opacity"
            onClick={() => setViewingCard(null)}
            style={{ animation: 'fade-in 0.3s ease' }}
          >
            <div className="w-11/12 h-2/3 max-w-2xl" onClick={e => e.stopPropagation()}>
              <WordCard wordData={viewingCard} isFlippable={true} language={language} />
            </div>
          </div>
        );
    }

    const renderSidebar = () => (
        <>
            <div className={`sidebar ${isSidebarOpen ? 'open' : ''}`} onTouchStart={e => touchStartX.current = e.targetTouches[0].clientX} onTouchMove={e => touchEndX.current = e.targetTouches[0].clientX} onTouchEnd={handleSidebarSwipe}>
                <div className="sidebar-section">
                    <h3 className="sidebar-section-title">{t('login')}</h3>
                    {/* Placeholder for login */}
                </div>
                 <div className="sidebar-section mt-6">
                    <h3 className="sidebar-section-title">{t('settings')}</h3>
                    <div className="setting-item">
                        <span>{t('auto_hide_toolbar')}</span>
                        <label className="toggle-switch">
                            <input type="checkbox" checked={autoHideToolbar} onChange={e => setAutoHideToolbar(e.target.checked)} />
                            <span className="toggle-slider"></span>
                        </label>
                    </div>
                    <div className="setting-item">
                        <span>{t('language')}</span>
                    </div>
                     <div className="language-selector">
                        <button className={language === 'en' ? 'active' : ''} onClick={() => setLanguage('en')}>English</button>
                        <button className={language === 'zh-TW' ? 'active' : ''} onClick={() => setLanguage('zh-TW')}>繁體中文</button>
                        <button className={language === 'zh-CN' ? 'active' : ''} onClick={() => setLanguage('zh-CN')}>简体中文</button>
                    </div>
                </div>
            </div>
            <div className={`sidebar-overlay ${isSidebarOpen ? 'open' : ''}`} onClick={() => setIsSidebarOpen(false)} />
        </>
    )

    const mainApp = (
         <div className="macos-window" onTouchStart={handleEdgeSwipeStart} onTouchMove={handleEdgeSwipeMove} onTouchEnd={handleEdgeSwipeEnd}>
            <div className={`main-app-container ${isSidebarOpen ? 'blurred' : ''}`}>
                <div className={`toolbar ${!isToolbarVisible ? 'hidden' : ''}`}>
                    <div className="toolbar-content-wrapper">
                        <div className="toolbar-group">
                            <div className="app-title">
                                <LexiFlowIcon />
                                <span>LexiFlow</span>
                            </div>
                        </div>
                        <div className="toolbar-group">
                            <div className="segmented-control">
                                <button onClick={() => setViewMode(ViewMode.Card)} className={viewMode === ViewMode.Card ? 'active' : ''} title="Card View"><GridViewIcon /></button>
                                <button onClick={() => setViewMode(ViewMode.List)} className={viewMode === ViewMode.List ? 'active' : ''} title="List View"><ListViewIcon /></button>
                            </div>
                        </div>
                        <div className="toolbar-group">
                            {viewMode === ViewMode.Card && (
                                <button onClick={() => setIsFocusMode(true)} className="aqua-button" title={t('focus')}><FocusIcon /> {t('focus')}</button>
                            )}
                            <button onClick={handleImportClick} className="aqua-button"><UploadIcon /> {t('import')}</button>
                            <input type="file" ref={fileInputRef} onChange={handleFileChange} accept=".csv" className="hidden" />
                            <button onClick={handleExportClick} className="aqua-button"><DownloadIcon /> {t('export')}</button>
                            <button onClick={handleOpenAddModal} className="aqua-button font-bold"><PlusIcon /> {t('add_word')}</button>
                            <button onClick={() => setIsSidebarOpen(true)} className="aqua-button ml-2"><SettingsIcon /></button>
                        </div>
                    </div>
                </div>

                <main className="main-content" onMouseMove={handleContentInteraction}>
                    {words.length > 0 ? (
                        viewMode === ViewMode.Card ? ( <div className="p-5 h-full">{renderCardView()}</div> ) 
                        : ( <div className="view-container h-full"><WordList words={words} onEdit={handleOpenEditModal} onDelete={handleDeleteWord} onMove={handleMoveWord} onRowClick={handleRowClick} language={language} /></div> )
                    ) : (
                         <div className="text-center py-20 px-6">
                            <h3 className="text-2xl font-bold text-gray-700">您的單字庫是空的</h3>
                            <p className="mt-3 text-gray-500">開始新增單字或匯入 CSV 檔案吧。</p>
                        </div>
                    )}
                </main>
            </div>
            {renderCardModal()}
            <AddWordModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSaveWord={handleSaveWord} editingWord={editingWord} language={language}/>
            {renderSidebar()}
        </div>
    );
    
    if (isFocusMode) {
        return (
            <div className="focus-mode-overlay">
                <button onClick={() => setIsFocusMode(false)} className="focus-mode-exit-button">{t('exit_focus')}</button>
                {renderCardView()}
                 {viewingCard && (
                  <div 
                    className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50 transition-opacity"
                    onClick={() => setViewingCard(null)}
                    style={{ animation: 'fade-in 0.3s ease' }}
                  >
                    <div className="w-11/12 h-2/3 max-w-2xl" onClick={e => e.stopPropagation()}>
                      <WordCard wordData={viewingCard} isFlippable={true} language={language} />
                    </div>
                  </div>
                )}
            </div>
        )
    }

    return mainApp;
};

export default App;
