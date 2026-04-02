import { useState } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Presentation, 
  Trophy, 
  Settings,
  Users,
  HelpCircle,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { clsx } from 'clsx';
import { useQuizStore } from '@/store/quizStore';
import type { ViewType } from '@/types';

interface SidebarProps {
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
}

export const Sidebar = ({ currentView, onViewChange }: SidebarProps) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { teams, rounds, currentRoundId, setActiveRound } = useQuizStore();

  const activeTeams = teams.filter((t) => !t.isEliminated).length;
  const eliminatedTeams = teams.filter((t) => t.isEliminated).length;

  const navItems = [
    { id: 'presentation' as ViewType, label: 'Presentation', icon: Presentation },
    { id: 'scoreboard' as ViewType, label: 'Scoreboard', icon: Trophy },
    { id: 'admin' as ViewType, label: 'Admin Panel', icon: Settings },
  ];

  return (
    <div
      className={clsx(
        'h-screen bg-card border-r border-white/10 flex flex-col transition-all duration-300',
        isCollapsed ? 'w-16' : 'w-72'
      )}
    >
      {/* Header */}
      <div className="p-4 border-b border-white/10 flex items-center justify-between">
        {!isCollapsed && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center">
              <HelpCircle size={18} className="text-white" />
            </div>
            <span className="font-bold text-lg">QuizMaster</span>
          </div>
        )}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-1.5 hover:bg-white/10 rounded-lg transition-colors"
        >
          {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      {/* Navigation */}
      <div className="p-2 space-y-1">
        {!isCollapsed && (
          <p className="px-3 py-2 text-xs font-medium text-gray-500 uppercase tracking-wider">
            Views
          </p>
        )}
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onViewChange(item.id)}
            className={clsx(
              'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200',
              currentView === item.id
                ? 'bg-primary/20 text-primary border border-primary/30'
                : 'hover:bg-white/5 text-gray-300 hover:text-white',
              isCollapsed && 'justify-center px-2'
            )}
          >
            <item.icon size={20} />
            {!isCollapsed && <span className="font-medium">{item.label}</span>}
          </button>
        ))}
      </div>

      {/* Rounds */}
      <div className="flex-1 overflow-hidden flex flex-col">
        {!isCollapsed && (
          <p className="px-5 py-2 text-xs font-medium text-gray-500 uppercase tracking-wider">
            Rounds
          </p>
        )}
        <div className="flex-1 overflow-y-auto px-2 pb-2 space-y-1">
          {rounds.map((round) => (
            <button
              key={round.id}
              onClick={() => setActiveRound(round.id)}
              className={clsx(
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 text-left',
                currentRoundId === round.id
                  ? 'bg-accent/20 text-accent border border-accent/30'
                  : 'hover:bg-white/5 text-gray-300 hover:text-white',
                isCollapsed && 'justify-center px-2'
              )}
            >
              <div
                className={clsx(
                  'w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold',
                  currentRoundId === round.id
                    ? 'bg-accent text-white'
                    : 'bg-secondary text-gray-400'
                )}
              >
                {round.roundNumber}
              </div>
              {!isCollapsed && (
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{round.name}</p>
                  <p className="text-xs text-gray-500">
                    {round.totalQuestions} Q | Elim: {round.eliminationsPerRound}
                  </p>
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Team Stats */}
      <div className="p-4 border-t border-white/10">
        {!isCollapsed ? (
          <div className="space-y-3">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
              Team Status
            </p>
            <div className="grid grid-cols-3 gap-2">
              <div className="glass-card p-2 text-center">
                <Users size={16} className="mx-auto mb-1 text-primary" />
                <p className="text-lg font-bold">{teams.length}</p>
                <p className="text-xs text-gray-500">Total</p>
              </div>
              <div className="glass-card p-2 text-center">
                <CheckCircle size={16} className="mx-auto mb-1 text-green-500" />
                <p className="text-lg font-bold">{activeTeams}</p>
                <p className="text-xs text-gray-500">Active</p>
              </div>
              <div className="glass-card p-2 text-center">
                <XCircle size={16} className="mx-auto mb-1 text-red-500" />
                <p className="text-lg font-bold">{eliminatedTeams}</p>
                <p className="text-xs text-gray-500">Elim</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-green-500/20 flex items-center justify-center">
              <span className="text-xs font-bold text-green-500">{activeTeams}</span>
            </div>
            <div className="w-8 h-8 rounded-lg bg-red-500/20 flex items-center justify-center">
              <span className="text-xs font-bold text-red-500">{eliminatedTeams}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
