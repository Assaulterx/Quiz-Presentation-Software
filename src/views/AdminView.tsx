import { useState } from 'react';
import { 
  Users, 
  Settings, 
  HelpCircle, 
  Trophy,
  Edit2,
  X,
  Plus,
  Minus,
  Save,
  RotateCcw,
  AlertTriangle,
  CheckCircle,
  Image as ImageIcon
} from 'lucide-react';
import { clsx } from 'clsx';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuizStore } from '@/store/quizStore';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import type { Question } from '@/types';

type AdminTab = 'teams' | 'rounds' | 'questions' | 'eliminations';

export const AdminView = () => {
  const [activeTab, setActiveTab] = useState<AdminTab>('teams');

  const tabs = [
    { id: 'teams' as AdminTab, label: 'Teams', icon: Users },
    { id: 'rounds' as AdminTab, label: 'Rounds & Eliminations', icon: Settings },
    { id: 'questions' as AdminTab, label: 'Questions', icon: HelpCircle },
    { id: 'eliminations' as AdminTab, label: 'Standings & Eliminate', icon: Trophy },
  ];

  return (
    <div className="h-full flex flex-col p-6 gap-6 overflow-auto">
      {/* Header */}
      <div className="glass-panel p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center">
              <Settings size={28} className="text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Admin Panel</h1>
              <p className="text-gray-400">Manage teams, rounds, questions, and scoring</p>
            </div>
          </div>
          <Button 
            variant="destructive" 
            onClick={() => {
              if (confirm('Are you sure you want to reset the entire quiz? This cannot be undone.')) {
                useQuizStore.getState().resetQuiz(30);
              }
            }}
          >
            <RotateCcw size={18} />
            Reset Quiz
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-white/10 pb-4">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={clsx(
              'flex items-center gap-2 px-4 py-2.5 rounded-lg transition-all',
              activeTab === tab.id
                ? 'bg-primary/20 text-primary border border-primary/30'
                : 'hover:bg-white/5 text-gray-300 hover:text-white'
            )}
          >
            <tab.icon size={18} />
            <span className="font-medium">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            {activeTab === 'teams' && <TeamsTab />}
            {activeTab === 'rounds' && <RoundsTab />}
            {activeTab === 'questions' && <QuestionsTab />}
            {activeTab === 'eliminations' && <EliminationsTab />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

// Teams Tab
const TeamsTab = () => {
  const { teams, addTeams, renameTeam, eliminateTeam, restoreTeam, updateTeamScore } = useQuizStore();
  const [editingTeam, setEditingTeam] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [teamsToAdd, setTeamsToAdd] = useState(5);

  const handleSaveName = (teamId: string) => {
    if (editName.trim()) {
      renameTeam(teamId, editName.trim());
    }
    setEditingTeam(null);
    setEditName('');
  };

  const activeTeams = teams.filter((t) => !t.isEliminated);
  const eliminatedTeams = teams.filter((t) => t.isEliminated);

  return (
    <div className="space-y-6">
      {/* Add Teams */}
      <div className="glass-panel p-4">
        <div className="flex items-center gap-4">
          <span className="text-sm font-medium text-gray-400">Add Teams:</span>
          <input
            type="number"
            min={1}
            max={50}
            value={teamsToAdd}
            onChange={(e) => setTeamsToAdd(parseInt(e.target.value) || 1)}
            className="w-20 px-3 py-2 bg-secondary border border-white/10 rounded-lg"
          />
          <Button onClick={() => addTeams(teamsToAdd)}>
            <Plus size={18} />
            Add {teamsToAdd} Teams
          </Button>
        </div>
      </div>

      {/* Active Teams */}
      <div className="glass-panel p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <CheckCircle size={20} className="text-green-500" />
          Active Teams ({activeTeams.length})
        </h3>
        <div className="grid grid-cols-2 gap-3">
          {activeTeams.map((team) => (
            <div
              key={team.id}
              className="flex items-center justify-between p-3 bg-secondary rounded-lg group"
            >
              <div className="flex-1">
                {editingTeam === team.id ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSaveName(team.id)}
                      className="px-2 py-1 bg-background border border-white/20 rounded text-sm"
                      autoFocus
                    />
                    <button
                      onClick={() => handleSaveName(team.id)}
                      className="p-1 text-green-500 hover:bg-green-500/20 rounded"
                    >
                      <CheckCircle size={16} />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{team.name}</span>
                    <button
                      onClick={() => {
                        setEditingTeam(team.id);
                        setEditName(team.name);
                      }}
                      className="p-1 text-gray-400 hover:text-white rounded opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Edit2 size={14} />
                    </button>
                  </div>
                )}
                <p className="text-sm text-gray-400">{team.score} points</p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => updateTeamScore(team.id, -1)}
                  className="w-7 h-7 flex items-center justify-center bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded text-sm"
                >
                  <Minus size={14} />
                </button>
                <button
                  onClick={() => updateTeamScore(team.id, 1)}
                  className="w-7 h-7 flex items-center justify-center bg-green-500/20 hover:bg-green-500/30 text-green-400 rounded text-sm"
                >
                  <Plus size={14} />
                </button>
                <button
                  onClick={() => eliminateTeam(team.id)}
                  className="w-7 h-7 flex items-center justify-center bg-red-500/20 hover:bg-red-500 text-red-400 hover:text-white rounded transition-colors ml-2"
                  title="Eliminate team"
                >
                  <X size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Eliminated Teams */}
      {eliminatedTeams.length > 0 && (
        <div className="glass-panel p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <AlertTriangle size={20} className="text-red-500" />
            Eliminated Teams ({eliminatedTeams.length})
          </h3>
          <div className="grid grid-cols-3 gap-3">
            {eliminatedTeams.map((team) => (
              <div
                key={team.id}
                className="flex items-center justify-between p-3 bg-secondary rounded-lg opacity-60"
              >
                <div>
                  <span className="font-medium line-through">{team.name}</span>
                  <p className="text-sm text-gray-400">{team.score} points</p>
                </div>
                <button
                  onClick={() => restoreTeam(team.id)}
                  className="px-3 py-1 bg-green-500/20 hover:bg-green-500/30 text-green-400 rounded text-sm"
                >
                  Restore
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// Rounds Tab
const RoundsTab = () => {
  const { rounds, categories, teams, updateRoundEliminations, updateCategory } = useQuizStore();
  const [editingRound, setEditingRound] = useState<string | null>(null);
  const [eliminationCount, setEliminationCount] = useState(0);
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [categoryName, setCategoryName] = useState('');

  return (
    <div className="space-y-6">
      {/* Rounds Configuration */}
      <div className="glass-panel p-6">
        <h3 className="text-lg font-semibold mb-4">Round Configuration</h3>
        <div className="space-y-3">
          {rounds.map((round) => (
            <div
              key={round.id}
              className="flex items-center justify-between p-4 bg-secondary rounded-lg"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center font-bold text-primary">
                  {round.roundNumber}
                </div>
                <div>
                  <p className="font-medium">{round.name}</p>
                  <p className="text-sm text-gray-400">
                    {round.totalQuestions} questions | 
                    +{round.scoringCorrect}/{round.scoringWrong} scoring
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-400">Eliminations:</span>
                {editingRound === round.id ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      max={teams.length}
                      value={eliminationCount}
                      onChange={(e) => setEliminationCount(parseInt(e.target.value) || 0)}
                      className="w-16 px-2 py-1 bg-background border border-white/20 rounded text-center"
                    />
                    <button
                      onClick={() => {
                        updateRoundEliminations(round.id, eliminationCount);
                        setEditingRound(null);
                      }}
                      className="p-1 text-green-500 hover:bg-green-500/20 rounded"
                    >
                      <Save size={16} />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="w-8 text-center font-bold">{round.eliminationsPerRound}</span>
                    <button
                      onClick={() => {
                        setEditingRound(round.id);
                        setEliminationCount(round.eliminationsPerRound);
                      }}
                      className="p-1 text-gray-400 hover:text-white rounded"
                    >
                      <Edit2 size={14} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Rapid Fire Categories */}
      <div className="glass-panel p-6">
        <h3 className="text-lg font-semibold mb-4">Rapid Fire Categories</h3>
        <div className="grid grid-cols-2 gap-3">
          {categories.map((category) => (
            <div
              key={category.id}
              className="flex items-center justify-between p-4 bg-secondary rounded-lg"
            >
              {editingCategory === category.id ? (
                <div className="flex items-center gap-2 flex-1">
                  <input
                    type="text"
                    value={categoryName}
                    onChange={(e) => setCategoryName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        updateCategory(category.id, { name: categoryName });
                        setEditingCategory(null);
                      }
                    }}
                    className="flex-1 px-2 py-1 bg-background border border-white/20 rounded"
                    autoFocus
                  />
                  <button
                    onClick={() => {
                      updateCategory(category.id, { name: categoryName });
                      setEditingCategory(null);
                    }}
                    className="p-1 text-green-500 hover:bg-green-500/20 rounded"
                  >
                    <Save size={16} />
                  </button>
                </div>
              ) : (
                <>
                  <div>
                    <p className="font-medium">{category.name}</p>
                    <p className="text-sm text-gray-400">{category.questions.length} questions</p>
                  </div>
                  <button
                    onClick={() => {
                      setEditingCategory(category.id);
                      setCategoryName(category.name);
                    }}
                    className="p-2 text-gray-400 hover:text-white rounded"
                  >
                    <Edit2 size={16} />
                  </button>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Questions Tab
const QuestionsTab = () => {
  const { rounds, updateQuestion } = useQuizStore();
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [expandedRound, setExpandedRound] = useState<string>('round-1');

  const handleSaveQuestion = () => {
    if (!editingQuestion) return;
    updateQuestion(editingQuestion.id, editingQuestion);
    setEditingQuestion(null);
  };

  return (
    <div className="space-y-6">
      {/* Round Selector */}
      <div className="glass-panel p-4">
        <div className="flex items-center gap-4">
          <span className="text-sm font-medium text-gray-400">Select Round:</span>
          <select
            value={expandedRound}
            onChange={(e) => setExpandedRound(e.target.value)}
            className="px-4 py-2 bg-secondary border border-white/10 rounded-lg"
          >
            {rounds.map((round) => (
              <option key={round.id} value={round.id}>
                Round {round.roundNumber}: {round.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Questions List */}
      {expandedRound && (
        <div className="glass-panel p-6">
          {rounds
            .filter((r) => r.id === expandedRound)
            .map((round) => (
              <div key={round.id}>
                <h3 className="text-lg font-semibold mb-4">
                  {round.name} - {round.questions.length} Questions
                </h3>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {round.questions.map((question, idx) => (
                    <div
                      key={question.id}
                      className="flex items-center justify-between p-3 bg-secondary rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-8 h-8 bg-background rounded flex items-center justify-center text-sm font-medium">
                          {idx + 1}
                        </span>
                        <div>
                          <p className="font-medium truncate max-w-md">
                            {question.question.substring(0, 60)}...
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant={question.type === 'mcq' ? 'default' : question.type === 'visual' ? 'secondary' : 'warning'}>
                              {question.type}
                            </Badge>
                            {question.isAnswered && (
                              <Badge variant={question.isCorrect ? 'default' : 'destructive'}>
                                {question.isCorrect ? 'Correct' : 'Wrong'}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {question.type === 'visual' && (
                          <button className="p-2 text-purple-400 hover:bg-purple-400/20 rounded">
                            <ImageIcon size={16} />
                          </button>
                        )}
                        <button
                          onClick={() => setEditingQuestion(question)}
                          className="p-2 text-primary hover:bg-primary/20 rounded"
                        >
                          <Edit2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
        </div>
      )}

      {/* Question Editor Modal */}
      {editingQuestion && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-panel w-full max-w-2xl max-h-[90vh] overflow-auto"
          >
            <div className="flex items-center justify-between p-4 border-b border-white/10">
              <h3 className="text-lg font-semibold">Edit Question</h3>
              <button
                onClick={() => setEditingQuestion(null)}
                className="p-2 hover:bg-white/10 rounded"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Question
                </label>
                <textarea
                  value={editingQuestion.question}
                  onChange={(e) => setEditingQuestion({ ...editingQuestion, question: e.target.value })}
                  className="w-full px-4 py-2 bg-secondary border border-white/10 rounded-lg h-24"
                />
              </div>

              {(editingQuestion.type === 'mcq' || editingQuestion.type === 'visual') && (
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Options
                  </label>
                  <div className="space-y-2">
                    {editingQuestion.options?.map((option, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <input
                          type="text"
                          value={option}
                          onChange={(e) => {
                            const newOptions = [...(editingQuestion.options || [])];
                            newOptions[idx] = e.target.value;
                            setEditingQuestion({ ...editingQuestion, options: newOptions });
                          }}
                          className="flex-1 px-4 py-2 bg-secondary border border-white/10 rounded-lg"
                        />
                        <button
                          onClick={() => setEditingQuestion({ ...editingQuestion, correctAnswer: option })}
                          className={clsx(
                            'p-2 rounded',
                            editingQuestion.correctAnswer === option
                              ? 'bg-green-500/20 text-green-400'
                              : 'bg-secondary text-gray-400'
                          )}
                        >
                          <CheckCircle size={18} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {editingQuestion.type === 'visual' && (
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Image URL
                  </label>
                  <input
                    type="text"
                    value={editingQuestion.imageUrl || ''}
                    onChange={(e) => setEditingQuestion({ ...editingQuestion, imageUrl: e.target.value })}
                    placeholder="https://example.com/image.jpg or /visuals/image.jpg"
                    className="w-full px-4 py-2 bg-secondary border border-white/10 rounded-lg mb-3"
                  />
                  {/* Image Preview */}
                  {editingQuestion.imageUrl && (
                    <div className="mt-3 p-3 bg-background rounded-lg border border-white/10">
                      <p className="text-xs text-gray-400 mb-2">Image Preview:</p>
                      <img
                        src={editingQuestion.imageUrl}
                        alt="Question preview"
                        className="max-h-48 mx-auto rounded-lg"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="300" height="150" fill="%231a1a25"%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%23666"%3EImage not found%3C/text%3E%3C/svg%3E';
                        }}
                      />
                    </div>
                  )}
                </div>
              )}

              {editingQuestion.type === 'finals-clue' && (
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Clues
                  </label>
                  <div className="space-y-2">
                    {editingQuestion.clues?.map((clue, idx) => (
                      <input
                        key={idx}
                        type="text"
                        value={clue}
                        onChange={(e) => {
                          const newClues = [...(editingQuestion.clues || [])];
                          newClues[idx] = e.target.value;
                          setEditingQuestion({ ...editingQuestion, clues: newClues });
                        }}
                        placeholder={`Clue ${idx + 1}`}
                        className="w-full px-4 py-2 bg-secondary border border-white/10 rounded-lg"
                      />
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Correct Answer
                </label>
                <input
                  type="text"
                  value={editingQuestion.correctAnswer}
                  onChange={(e) => setEditingQuestion({ ...editingQuestion, correctAnswer: e.target.value })}
                  className="w-full px-4 py-2 bg-secondary border border-white/10 rounded-lg"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <Button onClick={handleSaveQuestion} className="flex-1">
                  <Save size={18} />
                  Save Changes
                </Button>
                <Button variant="secondary" onClick={() => setEditingQuestion(null)}>
                  Cancel
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

// Eliminations Tab
const EliminationsTab = () => {
  const { rounds, currentRoundId, getSortedTeams, autoEliminateForRound, eliminateTeam, restoreTeam } = useQuizStore();
  const sortedTeams = getSortedTeams();
  const currentRound = rounds.find((r) => r.id === currentRoundId);

  return (
    <div className="space-y-6">
      {/* Auto Elimination */}
      {currentRound && currentRound.eliminationsPerRound > 0 && (
        <div className="glass-panel p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold mb-1">Auto-Elimination</h3>
              <p className="text-gray-400">
                Current round will eliminate {currentRound.eliminationsPerRound} lowest-scoring active team(s)
              </p>
            </div>
            <Button
              variant="destructive"
              onClick={() => {
                if (confirm(`Eliminate ${currentRound.eliminationsPerRound} lowest-scoring team(s)?`)) {
                  autoEliminateForRound(currentRound.id);
                }
              }}
            >
              <AlertTriangle size={18} />
              Auto-Eliminate
            </Button>
          </div>
        </div>
      )}

      {/* Standings with Elimination Controls */}
      <div className="glass-panel p-6">
        <h3 className="text-lg font-semibold mb-4">Current Standings</h3>
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {sortedTeams.map((team, idx) => (
            <div
              key={team.id}
              className={clsx(
                'flex items-center justify-between p-4 rounded-lg',
                team.isEliminated
                  ? 'bg-red-500/10 opacity-50'
                  : 'bg-secondary'
              )}
            >
              <div className="flex items-center gap-4">
                <span className="w-8 text-center font-bold text-gray-500">#{idx + 1}</span>
                <div>
                  <p className={clsx('font-semibold', team.isEliminated && 'line-through')}>
                    {team.name}
                  </p>
                  <p className="text-sm text-gray-400">{team.score} points</p>
                </div>
              </div>
              <div>
                {team.isEliminated ? (
                  <Button variant="default" size="sm" onClick={() => restoreTeam(team.id)}>
                    <CheckCircle size={16} />
                    Restore
                  </Button>
                ) : (
                  <Button variant="destructive" size="sm" onClick={() => eliminateTeam(team.id)}>
                    <X size={16} />
                    Eliminate
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
