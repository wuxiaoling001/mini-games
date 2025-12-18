import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ArrowLeft, RotateCcw, ArrowUp, ArrowDown, ArrowRight, Trophy } from 'lucide-react';
import Display from './Display';
import { Theme, Lang } from '../App';

interface SnakeGameProps {
  onBack: () => void;
  theme: Theme;
  lang: Lang;
  t: any;
}

type Point = { x: number; y: number };
const GRID_SIZE = 20;
const INITIAL_SNAKE: Point[] = [{ x: 10, y: 10 }, { x: 10, y: 11 }, { x: 10, y: 12 }];

const SnakeGame: React.FC<SnakeGameProps> = ({ onBack, theme, lang, t }) => {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [direction, setDirection] = useState<Point>({ x: 0, y: -1 });
  const [nextDirection, setNextDirection] = useState<Point>({ x: 0, y: -1 });
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [speed, setSpeed] = useState(150);

  const getRandomFood = useCallback((currentSnake: Point[]): Point => {
    let newFood;
    while (true) {
      newFood = { x: Math.floor(Math.random() * GRID_SIZE), y: Math.floor(Math.random() * GRID_SIZE) };
      if (!currentSnake.some(p => p.x === newFood.x && p.y === newFood.y)) break;
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection({ x: 0, y: -1 });
    setNextDirection({ x: 0, y: -1 });
    setFood({ x: 5, y: 5 });
    setScore(0);
    setGameOver(false);
    setSpeed(150);
  };

  const moveSnake = useCallback(() => {
    if (gameOver) return;
    setSnake(prev => {
      const head = prev[0];
      setDirection(nextDirection);
      const newHead = { x: head.x + nextDirection.x, y: head.y + nextDirection.y };
      if (newHead.x < 0 || newHead.x >= GRID_SIZE || newHead.y < 0 || newHead.y >= GRID_SIZE || prev.some(p => p.x === newHead.x && p.y === newHead.y)) {
        setGameOver(true);
        return prev;
      }
      const newSnake = [newHead, ...prev];
      if (newHead.x === food.x && newHead.y === food.y) {
        setScore(s => (s + 10 > highScore ? s + 10 : s + 10));
        setHighScore(h => (score + 10 > h ? score + 10 : h));
        setFood(getRandomFood(newSnake));
        setSpeed(s => Math.max(70, s - 2));
      } else newSnake.pop();
      return newSnake;
    });
  }, [food, gameOver, getRandomFood, highScore, nextDirection, score]);

  useEffect(() => {
    const interval = setInterval(moveSnake, speed);
    return () => clearInterval(interval);
  }, [moveSnake, speed]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' && direction.y === 0) setNextDirection({ x: 0, y: -1 });
      if (e.key === 'ArrowDown' && direction.y === 0) setNextDirection({ x: 0, y: 1 });
      if (e.key === 'ArrowLeft' && direction.x === 0) setNextDirection({ x: -1, y: 0 });
      if (e.key === 'ArrowRight' && direction.x === 0) setNextDirection({ x: 1, y: 0 });
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [direction]);

  return (
    <div className="w-full min-h-screen bg-transparent flex flex-col items-center justify-center font-sans p-4 relative overflow-hidden touch-none">
      <div className="z-10 w-full max-w-lg flex flex-col items-center">
        <div className="w-full flex justify-between items-center mb-6">
          <button onClick={onBack} className={`${theme === 'light' ? 'text-gray-600' : 'text-gray-400'} flex items-center gap-2`}>
            <ArrowLeft size={24} /> {t.back}
          </button>
          <h1 className={`text-3xl font-black text-transparent bg-clip-text ${theme === 'light' ? 'bg-gradient-to-r from-green-400 to-blue-400' : 'bg-gradient-to-r from-green-400 to-emerald-600'} neon-text italic`}>
            {t.snake.title}
          </h1>
          <button onClick={resetGame} className="text-gray-400"><RotateCcw size={24} /></button>
        </div>

        <div className="flex gap-4 w-full mb-6">
          <Display label={t.score} text={score.toString()} highlight />
          <Display label={t.best} text={highScore.toString()} />
        </div>

        <div className="relative p-1 bg-gray-900 border-4 border-gray-800 rounded-xl shadow-2xl">
          <div className="grid gap-[1px]" style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`, width: 'min(85vw, 400px)', height: 'min(85vw, 400px)' }}>
            {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
              const x = i % GRID_SIZE; const y = Math.floor(i / GRID_SIZE);
              const isFood = food.x === x && food.y === y;
              const sIdx = snake.findIndex(p => p.x === x && p.y === y);
              return (
                <div key={i} className="relative">
                  {isFood && <div className="w-[70%] h-[70%] absolute top-[15%] left-[15%] rounded-full bg-red-500 shadow-[0_0_15px_#ef4444]"></div>}
                  {sIdx === 0 && <div className="w-full h-full bg-green-400 shadow-[0_0_10px_#4ade80] rounded-sm z-20"></div>}
                  {sIdx > 0 && <div className="w-full h-full bg-green-600/80 rounded-[1px]"></div>}
                </div>
              );
            })}
          </div>
          {gameOver && (
            <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center z-30 rounded-lg animate-fade-in backdrop-blur-sm">
              <Trophy className="text-yellow-500 mb-4" size={48} />
              <h2 className="text-4xl font-black text-red-500 mb-2 neon-text uppercase">{t.crashed}</h2>
              <button onClick={resetGame} className="px-10 py-4 bg-green-600 text-white font-bold rounded-full flex items-center gap-2">
                <RotateCcw size={20} /> {t.retry}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SnakeGame;