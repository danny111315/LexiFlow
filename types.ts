
export interface VocabularyWord {
  word: string;
  phonetic: string;
  partOfSpeech: string;
  definition: { [key: string]: string };
  example: { [key: string]: string };
}

export enum ViewMode {
  Card = 'card',
  List = 'list',
}
