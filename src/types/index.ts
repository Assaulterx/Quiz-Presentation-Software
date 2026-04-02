// Quiz Competition Manager Types

export type QuestionType = 'mcq' | 'visual' | 'rapid-fire' | 'finals-clue';

export interface Team {
  id: string;
  name: string;
  score: number;
  isEliminated: boolean;
  createdAt: number;
  rapidFireCategoryId?: string;
}

export interface Question {
  id: string;
  roundId: string;
  questionNumber: number;
  question: string;
  type: QuestionType;
  options?: string[];
  correctAnswer: string;
  imageUrl?: string;
  categoryId?: string;
  clues?: string[];
  isActive: boolean;
  isAnswered: boolean;
  answeredBy?: string;
  isCorrect?: boolean;
}

export interface RapidFireCategory {
  id: string;
  name: string;
  description?: string;
  questions: Question[];
}

export interface Round {
  id: string;
  name: string;
  description: string;
  roundNumber: number;
  totalQuestions: number;
  scoringCorrect: number;
  scoringWrong: number;
  eliminationsPerRound: number;
  isActive: boolean;
  isStarted: boolean;
  isFinished: boolean;
  questions: Question[];
}

export interface TimerState {
  isRunning: boolean;
  elapsedTime: number;
  totalTime: number;
  mode: 'stopwatch' | 'countdown';
}

export interface QuizState {
  teams: Team[];
  rounds: Round[];
  categories: RapidFireCategory[];
  currentRoundId: string | null;
  currentQuestionId: string | null;
  currentTeamId: string | null;
  timer: TimerState;
  isAnswerRevealed: boolean;
  readingTimeRemaining: number;
  isReadingTime: boolean;
  rapidFireQuestionIndex: number;
  revealedCluesCount: number;
}

export type ViewType = 'presentation' | 'scoreboard' | 'admin';

export interface AdminTab {
  id: string;
  label: string;
  icon: string;
}
