import { VocabularyWord } from '../types';

const parseCSVLine = (line: string): string[] => {
    const result: string[] = [];
    let currentField = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"' && (i === 0 || line[i-1] !== '\\')) {
            if (inQuotes && i < line.length - 1 && line[i+1] === '"') {
                currentField += '"';
                i++; 
            } else {
                inQuotes = !inQuotes;
            }
        } else if (char === ',' && !inQuotes) {
            result.push(currentField.trim());
            currentField = '';
        } else {
            currentField += char;
        }
    }
    result.push(currentField.trim());
    return result.map(field => field.startsWith('"') && field.endsWith('"') ? field.slice(1, -1) : field);
};


export const parseCSV = (csvText: string): VocabularyWord[] => {
  const lines = csvText.split('\n').filter(line => line.trim() !== '');
  if (lines.length <= 1) return [];

  const headerLine = lines[0].replace('\ufeff', ''); // Remove BOM
  const headers = parseCSVLine(headerLine).map(h => h.trim());
  
  const headerMap: { [key: string]: number } = {
    'word': headers.indexOf('單詞'),
    'phonetic': headers.indexOf('音標'),
    'partOfSpeech': headers.indexOf('詞性'),
    'definition': headers.indexOf('釋義'),
    'example': headers.indexOf('例句'),
  };

  const words: VocabularyWord[] = [];
  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    const word: VocabularyWord = {
        word: values[headerMap['word']] || '',
        phonetic: values[headerMap['phonetic']] || '',
        partOfSpeech: values[headerMap['partOfSpeech']] || '',
        definition: { 
            'en': 'Imported - please translate',
            'zh-TW': values[headerMap['definition']] || '',
            'zh-CN': '导入 - 请翻译'
        },
        example: {
            'en': 'Imported - please translate',
            'zh-TW': values[headerMap['example']] || '',
            'zh-CN': '导入 - 请翻译'
        },
    };
    if (word.word) {
      words.push(word);
    }
  }
  return words;
};

export const exportToCSV = (words: VocabularyWord[]) => {
  const header = ['單詞', '音標', '詞性', '釋義', '例句'];
  const rows = words.map(word =>
    [
      `"${word.word.replace(/"/g, '""')}"`,
      `"${word.phonetic.replace(/"/g, '""')}"`,
      `"${word.partOfSpeech.replace(/"/g, '""')}"`,
      `"${word.definition['zh-TW'].replace(/"/g, '""')}"`, // Exporting Traditional Chinese
      `"${word.example['zh-TW'].replace(/"/g, '""')}"`
    ].join(',')
  );

  const csvContent = [header.join(','), ...rows].join('\n');
  const blob = new Blob([`\ufeff${csvContent}`], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'vocabulary_list.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};