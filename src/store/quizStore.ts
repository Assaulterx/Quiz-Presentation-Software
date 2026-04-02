import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { 
  Team, 
  Round, 
  Question, 
  RapidFireCategory, 
  TimerState, 
  QuestionType 
} from '@/types';

// Constants
const STORAGE_KEY = 'quiz-competition-data';
const DEFAULT_TEAM_COUNT = 30;
const READING_TIME = 10;

// Timer interval reference
let timerInterval: ReturnType<typeof setInterval> | null = null;
let readingTimeInterval: ReturnType<typeof setInterval> | null = null;

// Initial data generators
const generateTeams = (count: number): Team[] => {
  return Array.from({ length: count }, (_, i) => ({
    id: `team-${i + 1}`,
    name: `Team ${i + 1}`,
    score: 0,
    isEliminated: false,
    createdAt: Date.now(),
  }));
};

const generateRapidFireCategories = (): RapidFireCategory[] => {
  const categoryNames = [
    'Science & Technology',
    'History & Culture',
    'Sports & Games',
    'Entertainment',
    'Geography',
    'Literature & Arts',
    'Current Affairs',
    'General Knowledge',
  ];

  return categoryNames.map((name, index) => ({
    id: `category-${index + 1}`,
    name,
    description: `Questions about ${name}`,
    questions: Array.from({ length: 5 }, (_, qIndex) => ({
      id: `rf-q-${index + 1}-${qIndex + 1}`,
      roundId: 'round-7',
      questionNumber: qIndex + 1,
      question: `${name} - Question ${qIndex + 1}`,
      type: 'rapid-fire' as QuestionType,
      correctAnswer: `Answer ${qIndex + 1}`,
      categoryId: `category-${index + 1}`,
      isActive: false,
      isAnswered: false,
    })),
  }));
};

const generateQuestions = (roundId: string, count: number, type: QuestionType): Question[] => {
  return Array.from({ length: count }, (_, i) => ({
    id: `q-${roundId}-${i + 1}`,
    roundId,
    questionNumber: i + 1,
    question: `Question ${i + 1} for Round ${roundId}`,
    type,
    options: type === 'mcq' || type === 'visual' ? ['Option A', 'Option B', 'Option C', 'Option D'] : undefined,
    correctAnswer: 'Option A',
    imageUrl: type === 'visual' ? `/visuals/sample-${i + 1}.jpg` : undefined,
    isActive: false,
    isAnswered: false,
  }));
};

const generateRounds = (): Round[] => {
  const roundConfigs = [
    { name: 'Mixed Domain & General Knowledge', questions: 25, eliminations: 0, type: 'mcq' as QuestionType },
    { name: 'Engineering Fundamentals', questions: 25, eliminations: 3, type: 'mcq' as QuestionType },
    { name: 'Geopolitics & History', questions: 20, eliminations: 2, type: 'mcq' as QuestionType },
    { name: 'Technology, Innovation, Research & Gaming', questions: 20, eliminations: 4, type: 'mcq' as QuestionType },
    { name: 'Visuals', questions: 12, eliminations: 4, type: 'visual' as QuestionType },
    { name: 'Sports and Entertainment', questions: 15, eliminations: 4, type: 'mcq' as QuestionType },
    { name: 'Rapid Fire', questions: 40, eliminations: 2, type: 'rapid-fire' as QuestionType },
    { name: 'Grand Finals', questions: 12, eliminations: 0, type: 'finals-clue' as QuestionType },
  ];

  return roundConfigs.map((config, index) => {
    const roundId = `round-${index + 1}`;
    const questions = config.type === 'finals-clue' 
      ? Array.from({ length: config.questions }, (_, i) => ({
          id: `q-${roundId}-${i + 1}`,
          roundId,
          questionNumber: i + 1,
          question: `Finals Question ${i + 1}`,
          type: config.type,
          clues: ['Clue 1: First hint', 'Clue 2: Second hint', 'Clue 3: Third hint', 'Clue 4: Final hint'],
          correctAnswer: 'Final Answer',
          isActive: false,
          isAnswered: false,
        }))
      : generateQuestions(roundId, config.questions, config.type);

    return {
      id: roundId,
      name: config.name,
      description: `Round ${index + 1}: ${config.name}`,
      roundNumber: index + 1,
      totalQuestions: config.questions,
      scoringCorrect: 2,
      scoringWrong: index === 6 ? 0 : -1,
      eliminationsPerRound: config.eliminations,
      isActive: index === 0,
      isStarted: false,
      isFinished: false,
      questions,
    };
  });
};

interface QuizStore {
  // State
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

  // Actions
  initializeQuiz: (teamCount?: number) => void;
  resetQuiz: (teamCount?: number) => void;
  
  // Team actions
  addTeams: (count: number) => void;
  renameTeam: (teamId: string, newName: string) => void;
  eliminateTeam: (teamId: string) => void;
  restoreTeam: (teamId: string) => void;
  updateTeamScore: (teamId: string, delta: number) => void;
  setTeamRapidFireCategory: (teamId: string, categoryId: string) => void;
  
  // Round actions
  setActiveRound: (roundId: string) => void;
  updateRoundEliminations: (roundId: string, count: number) => void;
  startRound: (roundId: string) => void;
  finishRound: (roundId: string) => void;
  
  // Question actions
  setActiveQuestion: (questionId: string) => void;
  updateQuestion: (questionId: string, updates: Partial<Question>) => void;
  markAnswerCorrect: (teamId: string, questionId: string) => void;
  markAnswerWrong: (teamId: string, questionId: string) => void;
  revealAnswer: () => void;
  hideAnswer: () => void;
  
  // Rapid Fire actions
  setRapidFireTeam: (teamId: string) => void;
  setRapidFireCategory: (categoryId: string) => void;
  nextRapidFireQuestion: () => void;
  prevRapidFireQuestion: () => void;
  markRapidFireAnswer: (isCorrect: boolean) => void;
  applyRapidFireBonus: (teamId: string, categoryId: string) => void;
  
  // Finals actions
  revealNextClue: () => void;
  resetClues: () => void;
  
  // Timer actions
  startTimer: () => void;
  pauseTimer: () => void;
  resetTimer: () => void;
  setTimerMode: (mode: 'stopwatch' | 'countdown') => void;
  setCountdownTime: (seconds: number) => void;
  
  // Reading time actions
  startReadingTime: () => void;
  skipReadingTime: () => void;
  
  // Category actions
  updateCategory: (categoryId: string, updates: Partial<RapidFireCategory>) => void;
  
  // Elimination actions
  autoEliminateForRound: (roundId: string) => void;
  
  // Getters
  getCurrentRound: () => Round | undefined;
  getCurrentQuestion: () => Question | undefined;
  getCurrentTeam: () => Team | undefined;
  getActiveTeams: () => Team[];
  getEliminatedTeams: () => Team[];
  getSortedTeams: () => Team[];
  getCurrentRapidFireQuestion: () => Question | undefined;
  getRevealedClues: () => string[];
}

export const useQuizStore = create<QuizStore>()(
  persist(
    (set, get) => ({
      // Initial state
      teams: generateTeams(DEFAULT_TEAM_COUNT),
      rounds: generateRounds(),
      categories: generateRapidFireCategories(),
      currentRoundId: 'round-1',
      currentQuestionId: null,
      currentTeamId: null,
      timer: {
        isRunning: false,
        elapsedTime: 0,
        totalTime: 0,
        mode: 'stopwatch',
      },
      isAnswerRevealed: false,
      readingTimeRemaining: READING_TIME,
      isReadingTime: false,
      rapidFireQuestionIndex: 0,
      revealedCluesCount: 0,

      // Initialize quiz
      initializeQuiz: (teamCount = DEFAULT_TEAM_COUNT) => {
        set({
          teams: generateTeams(teamCount),
          rounds: generateRounds(),
          categories: generateRapidFireCategories(),
          currentRoundId: 'round-1',
          currentQuestionId: null,
          currentTeamId: null,
          timer: {
            isRunning: false,
            elapsedTime: 0,
            totalTime: 0,
            mode: 'stopwatch',
          },
          isAnswerRevealed: false,
          readingTimeRemaining: READING_TIME,
          isReadingTime: false,
          rapidFireQuestionIndex: 0,
          revealedCluesCount: 0,
        });
      },

      // Reset quiz
      resetQuiz: (teamCount = DEFAULT_TEAM_COUNT) => {
        if (timerInterval) clearInterval(timerInterval);
        if (readingTimeInterval) clearInterval(readingTimeInterval);
        get().initializeQuiz(teamCount);
      },

      // Team actions
      addTeams: (count: number) => {
        const { teams } = get();
        const newTeams = Array.from({ length: count }, (_, i) => ({
          id: `team-${teams.length + i + 1}`,
          name: `Team ${teams.length + i + 1}`,
          score: 0,
          isEliminated: false,
          createdAt: Date.now(),
        }));
        set({ teams: [...teams, ...newTeams] });
      },

      renameTeam: (teamId: string, newName: string) => {
        set((state) => ({
          teams: state.teams.map((t: Team) =>
            t.id === teamId ? { ...t, name: newName } : t
          ),
        }));
      },

      eliminateTeam: (teamId: string) => {
        set((state) => ({
          teams: state.teams.map((t: Team) =>
            t.id === teamId ? { ...t, isEliminated: true } : t
          ),
        }));
      },

      restoreTeam: (teamId: string) => {
        set((state) => ({
          teams: state.teams.map((t: Team) =>
            t.id === teamId ? { ...t, isEliminated: false } : t
          ),
        }));
      },

      updateTeamScore: (teamId: string, delta: number) => {
        set((state) => ({
          teams: state.teams.map((t: Team) =>
            t.id === teamId ? { ...t, score: Math.max(0, t.score + delta) } : t
          ),
        }));
      },

      setTeamRapidFireCategory: (teamId: string, categoryId: string) => {
        set((state) => ({
          teams: state.teams.map((t: Team) =>
            t.id === teamId ? { ...t, rapidFireCategoryId: categoryId } : t
          ),
        }));
      },

      // Round actions
      setActiveRound: (roundId: string) => {
        const { rounds } = get();
        const round = rounds.find((r: Round) => r.id === roundId);
        if (!round) return;

        if (readingTimeInterval) clearInterval(readingTimeInterval);
        
        set({
          currentRoundId: roundId,
          currentQuestionId: null,
          isAnswerRevealed: false,
          isReadingTime: false,
          readingTimeRemaining: READING_TIME,
          rapidFireQuestionIndex: 0,
          revealedCluesCount: 0,
          timer: {
            isRunning: false,
            elapsedTime: 0,
            totalTime: 0,
            mode: round.roundNumber === 7 ? 'countdown' : 'stopwatch',
          },
        });
      },

      updateRoundEliminations: (roundId: string, count: number) => {
        set((state) => ({
          rounds: state.rounds.map((r: Round) =>
            r.id === roundId ? { ...r, eliminationsPerRound: count } : r
          ),
        }));
      },

      startRound: (roundId: string) => {
        set((state) => ({
          rounds: state.rounds.map((r: Round) =>
            r.id === roundId ? { ...r, isStarted: true } : r
          ),
        }));
      },

      finishRound: (roundId: string) => {
        set((state) => ({
          rounds: state.rounds.map((r: Round) =>
            r.id === roundId ? { ...r, isFinished: true } : r
          ),
        }));
      },

      // Question actions
      setActiveQuestion: (questionId: string) => {
        const { rounds, currentRoundId } = get();
        const round = rounds.find((r: Round) => r.id === currentRoundId);
        if (!round) return;

        if (readingTimeInterval) clearInterval(readingTimeInterval);

        const updatedRounds = rounds.map((r: Round) => ({
          ...r,
          questions: r.questions.map((q: Question) => ({
            ...q,
            isActive: r.id === currentRoundId && q.id === questionId,
          })),
        }));

        set({
          rounds: updatedRounds,
          currentQuestionId: questionId,
          isAnswerRevealed: false,
          revealedCluesCount: 0,
          rapidFireQuestionIndex: 0,
        });

        const question = round.questions.find((q: Question) => q.id === questionId);
        if (question && (question.type === 'mcq' || question.type === 'visual')) {
          get().startReadingTime();
        }
      },

      updateQuestion: (questionId: string, updates: Partial<Question>) => {
        set((state) => ({
          rounds: state.rounds.map((r: Round) => ({
            ...r,
            questions: r.questions.map((q: Question) =>
              q.id === questionId ? { ...q, ...updates } : q
            ),
          })),
        }));
      },

      markAnswerCorrect: (teamId: string, questionId: string) => {
        const { rounds, currentRoundId } = get();
        const round = rounds.find((r: Round) => r.id === currentRoundId);
        if (!round) return;

        get().updateTeamScore(teamId, round.scoringCorrect);

        set((state) => ({
          rounds: state.rounds.map((r: Round) => ({
            ...r,
            questions: r.questions.map((q: Question) =>
              q.id === questionId
                ? { ...q, isAnswered: true, answeredBy: teamId, isCorrect: true }
                : q
            ),
          })),
        }));
      },

      markAnswerWrong: (teamId: string, questionId: string) => {
        const { rounds, currentRoundId } = get();
        const round = rounds.find((r: Round) => r.id === currentRoundId);
        if (!round) return;

        get().updateTeamScore(teamId, round.scoringWrong);

        set((state) => ({
          rounds: state.rounds.map((r: Round) => ({
            ...r,
            questions: r.questions.map((q: Question) =>
              q.id === questionId
                ? { ...q, isAnswered: true, answeredBy: teamId, isCorrect: false }
                : q
            ),
          })),
        }));
      },

      revealAnswer: () => set({ isAnswerRevealed: true }),
      hideAnswer: () => set({ isAnswerRevealed: false }),

      // Rapid Fire actions
      setRapidFireTeam: (teamId: string) => {
        set({
          currentTeamId: teamId,
          rapidFireQuestionIndex: 0,
        });
      },

      setRapidFireCategory: (categoryId: string) => {
        const { currentTeamId } = get();
        if (currentTeamId) {
          get().setTeamRapidFireCategory(currentTeamId, categoryId);
        }
      },

      nextRapidFireQuestion: () => {
        set((state) => ({
          rapidFireQuestionIndex: Math.min(state.rapidFireQuestionIndex + 1, 4),
        }));
      },

      prevRapidFireQuestion: () => {
        set((state) => ({
          rapidFireQuestionIndex: Math.max(state.rapidFireQuestionIndex - 1, 0),
        }));
      },

      markRapidFireAnswer: (isCorrect: boolean) => {
        const { currentTeamId, rapidFireQuestionIndex, categories } = get();
        const currentTeam = get().getCurrentTeam();
        if (!currentTeamId || !currentTeam?.rapidFireCategoryId) return;

        const category = categories.find((c: RapidFireCategory) => c.id === currentTeam.rapidFireCategoryId);
        if (!category) return;

        const question = category.questions[rapidFireQuestionIndex];
        if (!question) return;

        if (isCorrect) {
          get().updateTeamScore(currentTeamId, 2);
        }

        set((state) => ({
          categories: state.categories.map((c: RapidFireCategory) =>
            c.id === category.id
              ? {
                  ...c,
                  questions: c.questions.map((q: Question, idx: number) =>
                    idx === rapidFireQuestionIndex
                      ? { ...q, isAnswered: true, isCorrect }
                      : q
                  ),
                }
              : c
          ),
        }));
      },

      applyRapidFireBonus: (teamId: string, categoryId: string) => {
        const { categories } = get();
        const category = categories.find((c: RapidFireCategory) => c.id === categoryId);
        if (!category) return;

        const allCorrect = category.questions.every((q: Question) => q.isCorrect);
        if (allCorrect) {
          get().updateTeamScore(teamId, 5);
        }
      },

      // Finals actions
      revealNextClue: () => {
        set((state) => ({
          revealedCluesCount: Math.min(state.revealedCluesCount + 1, 4),
        }));
      },

      resetClues: () => {
        set({ revealedCluesCount: 0 });
      },

      // Timer actions
      startTimer: () => {
        const { timer } = get();
        if (timer.isRunning) return;

        set((state) => ({ timer: { ...state.timer, isRunning: true } }));

        timerInterval = setInterval(() => {
          set((state) => {
            const { timer } = state;
            if (timer.mode === 'countdown') {
              const newElapsed = timer.elapsedTime + 1;
              if (newElapsed >= timer.totalTime) {
                if (timerInterval) clearInterval(timerInterval);
                return {
                  timer: { ...timer, elapsedTime: timer.totalTime, isRunning: false },
                };
              }
              return { timer: { ...timer, elapsedTime: newElapsed } };
            } else {
              return { timer: { ...timer, elapsedTime: timer.elapsedTime + 1 } };
            }
          });
        }, 1000);
      },

      pauseTimer: () => {
        if (timerInterval) clearInterval(timerInterval);
        set((state) => ({ timer: { ...state.timer, isRunning: false } }));
      },

      resetTimer: () => {
        if (timerInterval) clearInterval(timerInterval);
        set((state) => ({
          timer: { ...state.timer, isRunning: false, elapsedTime: 0 },
        }));
      },

      setTimerMode: (mode: 'stopwatch' | 'countdown') => {
        set((state) => ({
          timer: { ...state.timer, mode, elapsedTime: 0 },
        }));
      },

      setCountdownTime: (seconds: number) => {
        set((state) => ({
          timer: { ...state.timer, totalTime: seconds, elapsedTime: 0 },
        }));
      },

      // Reading time actions
      startReadingTime: () => {
        if (readingTimeInterval) clearInterval(readingTimeInterval);
        
        set({
          isReadingTime: true,
          readingTimeRemaining: READING_TIME,
        });

        readingTimeInterval = setInterval(() => {
          set((state) => {
            const newRemaining = state.readingTimeRemaining - 1;
            if (newRemaining <= 0) {
              if (readingTimeInterval) clearInterval(readingTimeInterval);
              return { isReadingTime: false, readingTimeRemaining: 0 };
            }
            return { readingTimeRemaining: newRemaining };
          });
        }, 1000);
      },

      skipReadingTime: () => {
        if (readingTimeInterval) clearInterval(readingTimeInterval);
        set({ isReadingTime: false, readingTimeRemaining: 0 });
      },

      // Category actions
      updateCategory: (categoryId: string, updates: Partial<RapidFireCategory>) => {
        set((state) => ({
          categories: state.categories.map((c: RapidFireCategory) =>
            c.id === categoryId ? { ...c, ...updates } : c
          ),
        }));
      },

      // Elimination actions
      autoEliminateForRound: (roundId: string) => {
        const { rounds, teams } = get();
        const round = rounds.find((r: Round) => r.id === roundId);
        if (!round || round.eliminationsPerRound === 0) return;

        const activeTeams = teams.filter((t: Team) => !t.isEliminated);
        const sortedTeams = [...activeTeams].sort((a: Team, b: Team) => a.score - b.score);
        const teamsToEliminate = sortedTeams.slice(0, round.eliminationsPerRound);

        teamsToEliminate.forEach((team: Team) => {
          get().eliminateTeam(team.id);
        });
      },

      // Getters
      getCurrentRound: () => {
        const { rounds, currentRoundId } = get();
        return rounds.find((r: Round) => r.id === currentRoundId);
      },

      getCurrentQuestion: () => {
        const { rounds, currentRoundId, currentQuestionId } = get();
        const round = rounds.find((r: Round) => r.id === currentRoundId);
        if (!round) return undefined;
        return round.questions.find((q: Question) => q.id === currentQuestionId);
      },

      getCurrentTeam: () => {
        const { teams, currentTeamId } = get();
        return teams.find((t: Team) => t.id === currentTeamId);
      },

      getActiveTeams: () => {
        return get().teams.filter((t: Team) => !t.isEliminated);
      },

      getEliminatedTeams: () => {
        return get().teams.filter((t: Team) => t.isEliminated);
      },

      getSortedTeams: () => {
        return [...get().teams].sort((a: Team, b: Team) => {
          if (b.score !== a.score) return b.score - a.score;
          return a.name.localeCompare(b.name);
        });
      },

      getCurrentRapidFireQuestion: () => {
        const { categories } = get();
        const currentTeam = get().getCurrentTeam();
        const { rapidFireQuestionIndex } = get();
        if (!currentTeam?.rapidFireCategoryId) return undefined;
        const category = categories.find((c: RapidFireCategory) => c.id === currentTeam.rapidFireCategoryId);
        if (!category) return undefined;
        return category.questions[rapidFireQuestionIndex];
      },

      getRevealedClues: () => {
        const { rounds, currentRoundId, currentQuestionId, revealedCluesCount } = get();
        const round = rounds.find((r: Round) => r.id === currentRoundId);
        if (!round) return [];
        const question = round.questions.find((q: Question) => q.id === currentQuestionId);
        if (!question || !question.clues) return [];
        return question.clues.slice(0, revealedCluesCount);
      },
    }),
    {
      name: STORAGE_KEY,
      partialize: (state: QuizStore) => ({
        teams: state.teams,
        rounds: state.rounds,
        categories: state.categories,
        currentRoundId: state.currentRoundId,
      }),
    }
  )
);
