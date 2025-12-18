import React, { useState, useEffect } from 'react';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import Display from './Display';
import { createInitialBoard, findConnectedGroup, processGravity, M3Cell, WIDTH, HEIGHT } from '../utils/match3Logic';
import { Theme, Lang } from '../App';

interface Match3GameProps {
  onBack: () => void;
  theme: Theme;
  lang: Lang;
  t: any;
}

const Match3Game: React.FC<Match3GameProps> = ({ onBack, theme, lang, t }) => {
  const [cells, setCells] = useState<M3Cell[]>([]);
  const [score, setScore] = useState(0);
  const [moves, setMoves] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    startNewGame();
  }, []);

  const startNewGame = () => {
    setCells(createInitialBoard());
    setScore(0);
    setMoves(0);
    setIsProcessing(false);
  };

  const handleCellClick = (cell: M3Cell) => {
    if (isProcessing || cell.isRemoving) return;

    const group = findConnectedGroup(cells, cell);
    
    if (group.length >= 2) {
      setIsProcessing(true);
      
      const removingIds = new Set(group.map(c => c.id));
      setCells(prev => prev.map(c => removingIds.has(c.id) ? { ...c, isRemoving: true } : c));

      setTimeout(() => {
        const { updatedCells, scoreChange } = processGravity(cells, removingIds);
        setCells(updatedCells);
        setScore(prev => prev + scoreChange);
        setMoves(prev => prev + 1);
        setIsProcessing(false);
      }, 300);
    }
  };

  if (cells.length === 0) return null;

  const cellWidthPct = 100 / WIDTH;
  const cellHeightPct = 100 / HEIGHT;

  return (
    <div className="w-full min-h-screen bg-transparent flex flex-col items-center justify-center font-sans overflow-hidden">
      <div className="z-10 w-full max-w-4xl p-4 flex flex-col items-center">
        <div className="w-full flex justify-between items-center mb-6">
          <button 
            onClick={onBack}
            className={`${theme === 'light' ? 'text-gray-600' : 'text-gray-400'} flex items-center gap-2 hover:opacity-70 transition-colors`}
          >
            <ArrowLeft size={24} /> {t.back}
          </button>
          <h1 className={`text-3xl font-black text-transparent bg-clip-text ${theme === 'light' ? 'bg-gradient-to-r from-pink-400 to-yellow-400' : 'bg-gradient-to-r from-pink-400 to-yellow-500'} neon-text italic`}>
            {t.match3.title}
          </h1>
          <button 
            onClick={startNewGame}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <RotateCcw size={24} />
          </button>
        </div>

        <div className="flex flex-col md:flex-row gap-8 items-start justify-center w-full">
          <div className="flex flex-row md:flex-col gap-4 w-full md:w-48 justify-center shrink-0">
            <Display label={t.score} text={score.toString()} highlight />
            <Display label={t.moves} text={moves.toString()} />
          </div>

          <div className={`relative p-2 ${theme === 'light' ? 'bg-white/80 border-gray-200' : 'bg-gray-900 border-gray-800'} border-4 rounded-xl shadow-2xl shrink-0 backdrop-blur-sm`}>
             <div 
               className="relative overflow-hidden"
               style={{
                 width: 'min(90vw, 400px)',
                 height: 'min(90vw, 400px)',
               }}
             >
               {cells.map((cell) => (
                 <div
                   key={cell.id}
                   onClick={() => handleCellClick(cell)}
                   className={`
                     absolute rounded-lg cursor-pointer
                     flex items-center justify-center
                     transition-all duration-300 ease-out
                     ${cell.isRemoving ? 'scale-0 opacity-0' : 'scale-100 opacity-100'}
                     ${cell.isNew ? 'animate-drop-bounce' : ''}
                     hover:brightness-110 active:scale-90
                   `}
                   style={{
                     width: `${cellWidthPct}%`,
                     height: `${cellHeightPct}%`,
                     left: `${cell.col * cellWidthPct}%`,
                     top: `${cell.row * cellHeightPct}%`,
                     padding: '2px',
                     zIndex: cell.isRemoving ? 0 : 10
                   }}
                 >
                   <div 
                      className="w-full h-full rounded-md shadow-inner"
                      style={{
                        backgroundColor: cell.color,
                        boxShadow: `inset 0 0 10px rgba(0,0,0,0.3), 0 0 5px ${cell.color}80`,
                        border: `2px solid ${cell.color}40`
                      }}
                   />
                 </div>
               ))}
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Match3Game;