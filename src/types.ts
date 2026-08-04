export type Role = 'user' | 'model';

export interface ChatMessage {
  id: string;
  role: Role;
  text: string;
  timestamp: string;
  hintLevel?: 1 | 2 | 3 | 'code';
  isDebugging?: boolean;
}

export interface CFProblem {
  id: string;
  contestId?: number;
  index?: string;
  name: string;
  rating?: number;
  tags: string[];
  constraints?: string;
  statement?: string;
  sampleInput?: string;
  sampleOutput?: string;
}

export interface PracticeLog {
  id: string;
  problemId: string;
  problemName: string;
  rating: number;
  tags: string[];
  status: 'solved_unassisted' | 'solved_with_hints' | 'viewed_solution' | 'in_progress';
  hintsUnlocked: number;
  date: string;
  notes?: string;
}

export interface CodeSnippet {
  code: string;
  language: 'cpp' | 'python' | 'java';
  verdict?: 'WA' | 'TLE' | 'RTE' | 'MLE' | 'CE' | 'AC' | 'NONE';
  testCaseResult?: string;
}

export type ActiveTab = 'chat' | 'curated' | 'debug' | 'tracker' | 'templates' | 'complexity';
