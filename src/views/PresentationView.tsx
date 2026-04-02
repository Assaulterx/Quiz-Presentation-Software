import { useState, useEffect } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  CheckCircle, 
  XCircle, 
  Eye, 
  EyeOff,
  ChevronRight,
  ChevronLeft,
  Clock,
  HelpCircle
} from 'lucide-react';
import { clsx } from 'clsx';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuizStore } from '@/store/quizStore';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { formatTime } from '@/utils/format';

export const PresentationView = () => {
  const {
    teams,
    categories,
    currentRoundId,
    currentQuestionId,
    currentTeamId,
    timer,
    isAnswerRevealed,
    isReadingTime,
    readingTimeRemaining,
    rapidFireQuestionIndex,
    revealedCluesCount,
    getCurrentRound,
    getCurrentQuestion,
    getCurrentTeam,
    getCurrentRapidFireQuestion,
    getRevealedClues,
    setActiveQuestion,
    revealAnswer,
    hideAnswer,
    startTimer,
    pauseTimer,
    resetTimer,
    setCountdownTime,
    skipReadingTime,
    setRapidFireTeam,
    setRapidFireCategory,
    nextRapidFireQuestion,
    prevRapidFireQuestion,
    markRapidFireAnswer,
    revealNextClue,
    resetClues,
  } = useQuizStore();

  // Local state for Rapid Fire answer reveal
  const [rapidFireAnswerRevealed, setRapidFireAnswerRevealed] = useState(false);

  const [jumpQuestionNumber, setJumpQuestionNumber] = useState('');
  const [selectedTeamId, setSelectedTeamId] = useState<string>('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');

  const currentRound = getCurrentRound();
  const currentQuestion = getCurrentQuestion();
  const currentTeam = getCurrentTeam();
  const rapidFireQuestion = getCurrentRapidFireQuestion();
  const revealedClues = getRevealedClues();

  // Set timer mode based on round
  useEffect(() => {
    if (currentRound) {
      if (currentRound.roundNumber === 7) {
        setCountdownTime(60);
      } else {
        setCountdownTime(0);
      }
    }
  }, [currentRoundId]);

  // Reset rapid fire answer reveal when question changes
  useEffect(() => {
    setRapidFireAnswerRevealed(false);
  }, [rapidFireQuestionIndex, currentTeamId]);

  const activeTeams = teams.filter((t) => !t.isEliminated);

  const handleJumpToQuestion = () => {
    const num = parseInt(jumpQuestionNumber);
    if (currentRound && num > 0 && num <= currentRound.totalQuestions) {
      const question = currentRound.questions[num - 1];
      if (question) {
        setActiveQuestion(question.id);
        setJumpQuestionNumber('');
      }
    }
  };

  const handleStartRapidFire = () => {
    if (selectedTeamId && selectedCategoryId) {
      setRapidFireTeam(selectedTeamId);
      setRapidFireCategory(selectedCategoryId);
      setRapidFireAnswerRevealed(false);
      resetTimer();
      setCountdownTime(60);
      startTimer();
    }
  };

  const getTimerProgress = () => {
    if (timer.mode === 'stopwatch') return 0;
    return ((timer.totalTime - timer.elapsedTime) / timer.totalTime) * 100;
  };

  const getTimerColor = () => {
    const progress = getTimerProgress();
    if (progress > 50) return 'bg-green-500';
    if (progress > 25) return 'bg-amber-500';
    return 'bg-red-500';
  };

  if (!currentRound) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-gray-400">Select a round to begin</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col p-6 gap-6 overflow-auto">
      {/* Round Header */}
      <div className="glass-panel p-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Badge variant="default">Round {currentRound.roundNumber}</Badge>
              <h1 className="text-3xl font-bold">{currentRound.name}</h1>
            </div>
            <p className="text-gray-400">{currentRound.description}</p>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-4 mb-2">
              <div className="flex items-center gap-2">
                <Clock size={18} className="text-primary" />
                <span className="text-2xl font-mono font-bold">
                  {formatTime(timer.mode === 'countdown' 
                    ? timer.totalTime - timer.elapsedTime 
                    : timer.elapsedTime
                  )}
                </span>
              </div>
              <div className="flex gap-1">
                <button
                  onClick={timer.isRunning ? pauseTimer : startTimer}
                  className="p-2 bg-primary/20 hover:bg-primary/30 rounded-lg transition-colors"
                >
                  {timer.isRunning ? <Pause size={18} /> : <Play size={18} />}
                </button>
                <button
                  onClick={resetTimer}
                  className="p-2 bg-secondary hover:bg-secondary/80 rounded-lg transition-colors"
                >
                  <RotateCcw size={18} />
                </button>
              </div>
            </div>
            {timer.mode === 'countdown' && (
              <div className="w-48 h-2 bg-secondary rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-1000 ${getTimerColor()}`}
                  style={{ width: `${getTimerProgress()}%` }}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Question Navigation */}
      {currentRound.roundNumber !== 7 && (
        <div className="glass-panel p-4">
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-gray-400">Quick Navigate:</span>
            <div className="flex-1 flex gap-2 overflow-x-auto pb-2">
              {currentRound.questions.map((q, idx) => (
                <button
                  key={q.id}
                  onClick={() => setActiveQuestion(q.id)}
                  className={clsx(
                    'w-10 h-10 rounded-lg font-medium text-sm flex-shrink-0 transition-all',
                    currentQuestionId === q.id
                      ? 'bg-primary text-white'
                      : q.isAnswered
                      ? 'bg-green-500/20 text-green-400'
                      : 'bg-secondary text-gray-400 hover:bg-secondary/80'
                  )}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                placeholder="#"
                value={jumpQuestionNumber}
                onChange={(e) => setJumpQuestionNumber(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleJumpToQuestion()}
                className="w-16 px-3 py-2 bg-secondary border border-white/10 rounded-lg text-center"
              />
              <Button size="sm" onClick={handleJumpToQuestion}>
                <ChevronRight size={16} />
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area - Full Width */}
      <div className="flex-1 max-w-4xl mx-auto w-full">
        {/* Question Display */}
        <div className="space-y-6">
          {/* Round Info Message */}
          {!currentQuestion && currentRound.roundNumber !== 7 && (
            <div className="glass-panel p-12 text-center">
              <HelpCircle size={48} className="mx-auto mb-4 text-primary/50" />
              <h2 className="text-2xl font-bold mb-2">Select a Question</h2>
              <p className="text-gray-400">
                Click on a question number above to display it on the projector
              </p>
            </div>
          )}

          {/* MCQ / Visual Question */}
          {currentQuestion && (currentQuestion.type === 'mcq' || currentQuestion.type === 'visual') && (
            <AnimatePresence mode="wait">
              <motion.div
                key={currentQuestion.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="glass-panel p-8"
              >
                {/* Reading Time Indicator */}
                {isReadingTime && (
                  <div className="mb-6 p-4 bg-amber-500/10 border border-amber-500/30 rounded-lg flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Clock size={20} className="text-amber-500" />
                      <span className="font-medium text-amber-500">Reading Time</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-2xl font-mono font-bold text-amber-500">
                        {readingTimeRemaining}s
                      </span>
                      <button
                        onClick={skipReadingTime}
                        className="px-3 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-500 rounded-lg text-sm"
                      >
                        Skip
                      </button>
                    </div>
                  </div>
                )}

                {/* Question */}
                <div className="mb-8">
                  <div className="flex items-center gap-3 mb-4">
                    <Badge variant="default">Q{currentQuestion.questionNumber}</Badge>
                    {currentQuestion.type === 'visual' && (
                      <Badge variant="secondary">Visual</Badge>
                    )}
                  </div>
                  <h2 className="text-2xl font-semibold leading-relaxed">
                    {currentQuestion.question}
                  </h2>
                </div>

                {/* Visual Image */}
                {currentQuestion.type === 'visual' && currentQuestion.imageUrl && !isReadingTime && (
                  <div className="mb-8">
                    <img
                      src={currentQuestion.imageUrl}
                      alt="Question Visual"
                      className="max-h-64 mx-auto rounded-lg border border-white/10"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="200" fill="%2312121a"%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%23666"%3EVisual Not Available%3C/text%3E%3C/svg%3E';
                      }}
                    />
                  </div>
                )}

                {/* Options */}
                {!isReadingTime && currentQuestion.options && (
                  <div className="grid grid-cols-2 gap-4 mb-8">
                    {currentQuestion.options.map((option, idx) => (
                      <div
                        key={idx}
                        className={clsx(
                          'p-4 rounded-lg border-2 transition-all',
                          isAnswerRevealed && option === currentQuestion.correctAnswer
                            ? 'bg-green-500/20 border-green-500 text-green-400'
                            : 'bg-secondary border-white/10 text-white'
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-8 h-8 rounded-lg bg-background flex items-center justify-center font-bold">
                            {String.fromCharCode(65 + idx)}
                          </span>
                          <span>{option}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Answer Reveal Toggle */}
                <div className="flex justify-center">
                  <Button
                    variant={isAnswerRevealed ? 'secondary' : 'default'}
                    onClick={isAnswerRevealed ? hideAnswer : revealAnswer}
                  >
                    {isAnswerRevealed ? <EyeOff size={18} /> : <Eye size={18} />}
                    {isAnswerRevealed ? 'Hide Answer' : 'Reveal Answer'}
                  </Button>
                </div>
              </motion.div>
            </AnimatePresence>
          )}

          {/* Rapid Fire Round */}
          {currentRound.roundNumber === 7 && (
            <div className="glass-panel p-8">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold mb-1">Rapid Fire</h2>
                  <p className="text-gray-400">60 seconds, 5 questions, +2 points each</p>
                </div>
                <Badge variant="warning">+5 Bonus for all correct!</Badge>
              </div>

              {!currentTeamId ? (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Select Team
                      </label>
                      <select
                        value={selectedTeamId}
                        onChange={(e) => setSelectedTeamId(e.target.value)}
                        className="w-full px-4 py-3 bg-secondary border border-white/10 rounded-lg"
                      >
                        <option value="">Choose a team...</option>
                        {activeTeams.map((team) => (
                          <option key={team.id} value={team.id}>
                            {team.name} ({team.score} pts)
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Select Category
                      </label>
                      <select
                        value={selectedCategoryId}
                        onChange={(e) => setSelectedCategoryId(e.target.value)}
                        className="w-full px-4 py-3 bg-secondary border border-white/10 rounded-lg"
                      >
                        <option value="">Choose a category...</option>
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <Button
                    onClick={handleStartRapidFire}
                    disabled={!selectedTeamId || !selectedCategoryId}
                    className="w-full py-4 text-lg"
                  >
                    <Play size={24} />
                    Start Rapid Fire
                  </Button>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Rapid Fire Header */}
                  <div className="flex items-center justify-between p-4 bg-secondary rounded-lg">
                    <div>
                      <p className="text-sm text-gray-400">Team</p>
                      <p className="text-xl font-bold">{currentTeam?.name}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-gray-400">Category</p>
                      <p className="text-xl font-bold">
                        {categories.find((c) => c.id === currentTeam?.rapidFireCategoryId)?.name}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-400">Question</p>
                      <p className="text-xl font-bold">{rapidFireQuestionIndex + 1} / 5</p>
                    </div>
                  </div>

                  {/* Rapid Fire Question */}
                  {rapidFireQuestion && (
                    <div className="p-6 bg-secondary rounded-lg">
                      <p className="text-xl font-medium mb-4">{rapidFireQuestion.question}</p>
                      {/* Answer - Hidden until revealed */}
                      {rapidFireAnswerRevealed && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="p-4 bg-green-500/10 border border-green-500/30 rounded-lg"
                        >
                          <p className="text-sm text-green-400 mb-1">Correct Answer</p>
                          <p className="text-xl font-bold text-green-400">{rapidFireQuestion.correctAnswer}</p>
                        </motion.div>
                      )}
                    </div>
                  )}

                  {/* Reveal Answer Button */}
                  <div className="flex justify-center">
                    <Button
                      variant={rapidFireAnswerRevealed ? 'secondary' : 'default'}
                      onClick={() => setRapidFireAnswerRevealed(!rapidFireAnswerRevealed)}
                    >
                      {rapidFireAnswerRevealed ? <EyeOff size={18} /> : <Eye size={18} />}
                      {rapidFireAnswerRevealed ? 'Hide Answer' : 'Reveal Answer'}
                    </Button>
                  </div>

                  {/* Navigation & Scoring */}
                  <div className="flex items-center justify-between">
                    <div className="flex gap-2">
                      <Button
                        variant="secondary"
                        onClick={prevRapidFireQuestion}
                        disabled={rapidFireQuestionIndex === 0}
                      >
                        <ChevronLeft size={18} />
                        Prev
                      </Button>
                      <Button
                        variant="secondary"
                        onClick={nextRapidFireQuestion}
                        disabled={rapidFireQuestionIndex === 4}
                      >
                        Next
                        <ChevronRight size={18} />
                      </Button>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="destructive"
                        onClick={() => markRapidFireAnswer(false)}
                      >
                        <XCircle size={18} />
                        Wrong (0)
                      </Button>
                      <Button
                        variant="default"
                        onClick={() => markRapidFireAnswer(true)}
                      >
                        <CheckCircle size={18} />
                        Correct (+2)
                      </Button>
                    </div>
                  </div>

                  {/* End Rapid Fire */}
                  <Button
                    variant="secondary"
                    onClick={() => {
                      pauseTimer();
                      setRapidFireTeam('');
                      setRapidFireAnswerRevealed(false);
                    }}
                    className="w-full"
                  >
                    End Rapid Fire Session
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* Finals Round */}
          {currentRound.roundNumber === 8 && currentQuestion && (
            <motion.div
              key={currentQuestion.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-panel p-8"
            >
              <div className="flex items-center gap-3 mb-6">
                <Badge variant="default">Q{currentQuestion.questionNumber}</Badge>
                <Badge variant="warning">Grand Finals</Badge>
              </div>

              <h2 className="text-2xl font-semibold mb-6">{currentQuestion.question}</h2>

              {/* Clues */}
              <div className="space-y-3 mb-8">
                <p className="text-sm font-medium text-gray-400 mb-2">Clues Revealed:</p>
                {revealedClues.map((clue, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="p-4 bg-secondary rounded-lg border-l-4 border-primary"
                  >
                    <span className="text-sm text-primary font-medium mr-2">Clue {idx + 1}:</span>
                    <span>{clue}</span>
                  </motion.div>
                ))}
                {revealedClues.length === 0 && (
                  <p className="text-gray-500 italic">No clues revealed yet</p>
                )}
              </div>

              {/* Clue Controls */}
              <div className="flex gap-3 mb-8">
                <Button
                  onClick={revealNextClue}
                  disabled={revealedCluesCount >= 4}
                  variant="secondary"
                >
                  <Eye size={18} />
                  Reveal Next Clue ({revealedCluesCount}/4)
                </Button>
                <Button onClick={resetClues} variant="ghost">
                  <RotateCcw size={18} />
                  Reset Clues
                </Button>
              </div>

              {/* Answer - Show Reveal Button after all 4 clues */}
              {revealedCluesCount >= 4 && (
                <div className="flex justify-center mb-6">
                  <Button
                    variant={isAnswerRevealed ? 'secondary' : 'default'}
                    onClick={isAnswerRevealed ? hideAnswer : revealAnswer}
                  >
                    {isAnswerRevealed ? <EyeOff size={18} /> : <Eye size={18} />}
                    {isAnswerRevealed ? 'Hide Answer' : 'Reveal Answer'}
                  </Button>
                </div>
              )}

              {/* Answer Display */}
              {isAnswerRevealed && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-6 bg-green-500/10 border border-green-500/30 rounded-lg text-center"
                >
                  <p className="text-sm text-green-400 mb-1">Correct Answer</p>
                  <p className="text-2xl font-bold text-green-400">{currentQuestion.correctAnswer}</p>
                </motion.div>
              )}
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};
