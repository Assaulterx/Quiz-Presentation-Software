import { useState, useEffect } from 'react';
import { Sidebar } from '@/components/common/Sidebar';
import { PresentationView } from '@/views/PresentationView';
import { ScoreboardView } from '@/views/ScoreboardView';
import { AdminView } from '@/views/AdminView';
import { useQuizStore } from '@/store/quizStore';
import type { ViewType } from '@/types';

function App() {
  const [currentView, setCurrentView] = useState<ViewType>('presentation');
  const [isLoading, setIsLoading] = useState(true);
  const { initializeQuiz } = useQuizStore();

  // Initialize quiz on first load
  useEffect(() => {
    const init = async () => {
      // Check if there's saved data in localStorage
      const savedData = localStorage.getItem('quiz-competition-data');
      if (!savedData) {
        // Initialize with default 30 teams
        initializeQuiz(30);
      }
      setIsLoading(false);
    };
    init();
  }, [initializeQuiz]);

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-muted-foreground">Loading Quiz Manager...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex bg-background">
      <Sidebar currentView={currentView} onViewChange={setCurrentView} />
      <main className="flex-1 overflow-hidden">
        {currentView === 'presentation' && <PresentationView />}
        {currentView === 'scoreboard' && <ScoreboardView />}
        {currentView === 'admin' && <AdminView />}
      </main>
    </div>
  );
}

export default App;
