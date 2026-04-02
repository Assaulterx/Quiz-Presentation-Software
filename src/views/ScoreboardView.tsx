import { motion } from 'framer-motion';
import { Trophy, Medal, Award, Users, XCircle, CheckCircle } from 'lucide-react';
import { clsx } from 'clsx';
import { useQuizStore } from '@/store/quizStore';
import { Badge } from '@/components/ui/Badge';

export const ScoreboardView = () => {
  const { teams, getSortedTeams } = useQuizStore();
  const sortedTeams = getSortedTeams();
  const activeTeams = teams.filter((t) => !t.isEliminated);
  const eliminatedTeams = teams.filter((t) => t.isEliminated);

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy size={24} className="text-yellow-400" />;
      case 2:
        return <Medal size={24} className="text-gray-400" />;
      case 3:
        return <Award size={24} className="text-amber-600" />;
      default:
        return <span className="w-6 text-center font-bold text-gray-500">#{rank}</span>;
    }
  };

  const getRankStyle = (rank: number, isEliminated: boolean) => {
    if (isEliminated) return 'opacity-50 grayscale';
    
    switch (rank) {
      case 1:
        return 'bg-gradient-to-r from-yellow-400/20 to-transparent border-yellow-400/50';
      case 2:
        return 'bg-gradient-to-r from-gray-400/20 to-transparent border-gray-400/50';
      case 3:
        return 'bg-gradient-to-r from-amber-600/20 to-transparent border-amber-600/50';
      default:
        return 'bg-secondary border-white/5';
    }
  };

  return (
    <div className="h-full flex flex-col p-6 gap-6 overflow-auto">
      {/* Header */}
      <div className="glass-panel p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center">
              <Trophy size={28} className="text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Live Scoreboard</h1>
              <p className="text-gray-400">Real-time competition standings</p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="glass-card px-4 py-2 text-center">
              <div className="flex items-center gap-2 text-green-500 mb-1">
                <CheckCircle size={16} />
                <span className="text-sm">Active</span>
              </div>
              <p className="text-2xl font-bold">{activeTeams.length}</p>
            </div>
            <div className="glass-card px-4 py-2 text-center">
              <div className="flex items-center gap-2 text-red-500 mb-1">
                <XCircle size={16} />
                <span className="text-sm">Eliminated</span>
              </div>
              <p className="text-2xl font-bold">{eliminatedTeams.length}</p>
            </div>
            <div className="glass-card px-4 py-2 text-center">
              <div className="flex items-center gap-2 text-primary mb-1">
                <Users size={16} />
                <span className="text-sm">Total</span>
              </div>
              <p className="text-2xl font-bold">{teams.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Top 3 Podium */}
      <div className="grid grid-cols-3 gap-4">
        {sortedTeams.slice(0, 3).map((team, idx) => {
          const rank = idx + 1;
          const heights = ['h-48', 'h-40', 'h-32'];
          const delays = [0.2, 0, 0.1];
          
          return (
            <motion.div
              key={team.id}
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: delays[idx], duration: 0.5 }}
              className={clsx(
                'glass-panel p-6 flex flex-col items-center justify-end',
                team.isEliminated && 'opacity-50'
              )}
            >
              <div className={clsx(
                'w-full rounded-t-xl flex flex-col items-center justify-end pb-4 transition-all',
                heights[idx],
                rank === 1 ? 'bg-yellow-400/20' : rank === 2 ? 'bg-gray-400/20' : 'bg-amber-600/20'
              )}>
                <div className={clsx(
                  'w-16 h-16 rounded-full flex items-center justify-center mb-3',
                  rank === 1 ? 'bg-yellow-400' : rank === 2 ? 'bg-gray-400' : 'bg-amber-600'
                )}>
                  <span className="text-2xl font-bold text-background">{rank}</span>
                </div>
                <h3 className="text-xl font-bold text-center">{team.name}</h3>
                <p className={clsx(
                  'text-3xl font-bold mt-1',
                  rank === 1 ? 'text-yellow-400' : rank === 2 ? 'text-gray-400' : 'text-amber-600'
                )}>
                  {team.score}
                </p>
                <p className="text-sm text-gray-400 mt-1">points</p>
              </div>
              {team.isEliminated && (
                <Badge variant="destructive" className="mt-2">Eliminated</Badge>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Full Leaderboard */}
      <div className="glass-panel p-6 flex-1">
        <h2 className="text-xl font-semibold mb-4">Complete Standings</h2>
        <div className="space-y-2">
          {sortedTeams.map((team, idx) => {
            const rank = idx + 1;
            return (
              <motion.div
                key={team.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.03 }}
                className={clsx(
                  'flex items-center gap-4 p-4 rounded-xl border transition-all',
                  getRankStyle(rank, team.isEliminated)
                )}
              >
                {/* Rank */}
                <div className="w-12 flex justify-center">
                  {getRankIcon(rank)}
                </div>

                {/* Team Name */}
                <div className="flex-1">
                  <h3 className={clsx(
                    'font-semibold',
                    rank <= 3 ? 'text-lg' : 'text-base'
                  )}>
                    {team.name}
                  </h3>
                  {team.isEliminated && (
                    <p className="text-sm text-red-500">Eliminated</p>
                  )}
                </div>

                {/* Status Badge */}
                <div className="w-24">
                  {team.isEliminated ? (
                    <Badge variant="destructive">Out</Badge>
                  ) : (
                    <Badge variant="default">Active</Badge>
                  )}
                </div>

                {/* Score */}
                <div className="text-right w-32">
                  <p className={clsx(
                    'font-bold',
                    rank <= 3 ? 'text-2xl' : 'text-xl'
                  )}>
                    {team.score}
                  </p>
                  <p className="text-sm text-gray-400">points</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Eliminated Teams Section */}
      {eliminatedTeams.length > 0 && (
        <div className="glass-panel p-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <XCircle size={20} className="text-red-500" />
            Eliminated Teams
          </h2>
          <div className="grid grid-cols-6 gap-3">
            {eliminatedTeams.map((team) => (
              <div
                key={team.id}
                className="p-3 bg-secondary rounded-lg opacity-50 text-center"
              >
                <p className="font-medium text-sm">{team.name}</p>
                <p className="text-xs text-gray-400">{team.score} pts</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
