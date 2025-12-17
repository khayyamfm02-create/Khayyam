export enum ModelMode {
  OBSERVATIONAL_REPORT = 'OBSERVATIONAL_REPORT', // Dedicated mode for Deep Research
}

export type CitationStyle = 'APA' | 'MLA' | 'Chicago';
export type Theme = 'light' | 'dark';

export interface GroundingSource {
  title: string;
  uri: string;
  feedback?: 'up' | 'down';
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  sources?: GroundingSource[];
  isLoading?: boolean;
}

export interface AppState {
  messages: Message[];
  input: string;
  isLoading: boolean;
  citationStyle: CitationStyle;
  theme: Theme;
  compareSelection: string[]; // IDs of messages selected for comparison
  isComparing: boolean; // Whether the comparison view is open
}