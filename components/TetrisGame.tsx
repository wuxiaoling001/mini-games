import React, { useState } from 'react';
import { useGameLogic } from '../hooks/useGameLogic';
import { useInterval } from '../hooks/useInterval';
import { checkCollision } from '../utils/gameHelpers';
import Cell from './Cell';
import Display from './Display';
import Controls from './Controls';
import { GameStatus } from '../types';
import { Play, RotateCcw, Pause, ArrowLeft } from 'lucide-react';
import { Theme, Lang } from '../App';

interface TetrisGameProps {
  onBack: () => void;
  theme: Theme;
  lang: Lang;
  t: any;
}

const TetrisGame: React.FC<TetrisGameProps> = ({ onBack, theme, lang, t }) => {
  const {
    stage,
    player,
    score,
    level,
    rowsCleared,
    gameStatus,
    setGameStatus,
    updatePlayerPos,
    playerRotate,
    resetGame,
    setRowsCleared,
    setLevel,
  } = useGameLogic();

  const [dropTime, setDropTime] = useState<number | null>(null);

  const movePlayer = (dir: number) => {
    if (!checkCollision(player, stage, { x: dir, y: 0 })) {
      updatePlayerPos({ x: dir, y: 0, collided: false });
    }
  };

  const startGame = () => {
    resetGame();
    setDropTime(1000);
  };

  const pauseGame = () => {
    if (gameStatus === GameStatus.PLAYING) {
      setGameStatus(GameStatus.PAUSED);
      setDropTime(null);
    } else if (gameStatus === GameStatus.PAUSED) {
      setGameStatus(GameStatus.PLAYING);
      setDropTime(1000 / (level + 1) + 200);
    }
  };

  const drop = () => {
    if (rowsCleared > 10) {
      setLevel((prev) => prev + 1);
      setRowsCleared(0);
      setDropTime(1000 / (level + 1) + 200);
    }

    if (!checkCollision(player, stage, { x: 0, y: 1 })) {
      updatePlayerPos({ x: 0, y: 1, collided: false });
    } else {
      if (player.pos.y < 1) {
        setGameStatus(GameStatus.GAMEOVER);
        setDropTime(null);
      }
      updatePlayerPos({ x: 0, y: 0, collided: true });
    }
  };

  const dropPlayer = () => {
    setDropTime(null);
    drop();
  };

  useInterval(() => {
    drop();
  }, dropTime);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
      if([32, 37, 38, 39, 40].includes(e.keyCode)) e.preventDefault();
      if (gameStatus !== GameStatus.PLAYING) return;
      if (e.keyCode === 37) movePlayer(-1);
      else if (e.keyCode === 39) movePlayer(1);
      else if (e.keyCode === 40) dropPlayer();
      else if (e.keyCode === 38) playerRotate(stage, 1);
  };

  return (
    <div 
      className="w-full min-h-screen flex flex-col items-center justify-center font-sans overflow-hidden outline-none bg-transparent" 
      onKeyDown={handleKeyDown}
      tabIndex={0}
      autoFocus
    >
      <div className="w-full max-w-4xl p-4 flex flex-col items-center z-10">
        <div className="w-full flex items-center justify-between mb-4">
            <button onClick={onBack} className={`${theme === 'light' ? 'text-gray-600' : 'text-gray-400'} hover:opacity-70 flex items-center gap-2`}>
                <ArrowLeft size={20} /> {t.back}
            </button>
            <div className="text-center flex-1 pr-16">
                 <h1 className={`text-3xl md:text-4xl font-black text-transparent bg-clip-text ${theme === 'light' ? 'bg-gradient-to-r from-blue-400 to-pink-400' : 'bg-gradient-to-r from-cyan-400 to-purple-500'} neon-text italic tracking-tighter`}>
                   {t.tetris.title}
                </h1>
            </div>
        </div>

        <div className="flex flex-col md:flex-row gap-6 md:gap-12 w-full items-start justify-center">
            <div className="hidden md:flex flex-col w-48 gap-4">
                <Display label={t.score} text={score.toString()} highlight />
                <Display label={t.lines} text={rowsCleared.toString()} />
                <Display label={t.level} text={level.toString()} />
            </div>

            <div className="relative border-4 border-gray-800 rounded-lg p-1 bg-gray-900 shadow-2xl overflow-hidden">
                <div 
                    className="grid grid-rows-[repeat(20,minmax(0,1fr))] grid-cols-[repeat(10,minmax(0,1fr))] gap-[1px] bg-gray-900"
                    style={{ width: 'min(80vw, 300px)', height: 'min(160vw, 600px)' }}
                >
                  {stage.map((row, y) => row.map((cell, x) => <Cell key={`${y}-${x}`} type={cell[0]} />))}
                </div>

                {gameStatus === GameStatus.GAMEOVER && (
                    <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-20">
                      <p className="text-red-500 text-3xl font-black mb-2 neon-text uppercase">{t.crashed}</p>
                      <button onClick={startGame} className="flex items-center gap-2 px-6 py-3 bg-red-600 text-white rounded-full font-bold shadow-lg">
                        <RotateCcw size={20} /> {t.retry}
                      </button>
                    </div>
                )}

                {gameStatus === GameStatus.MENU && (
                    <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-20">
                        <button onClick={startGame} className="flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-lg rounded-full font-bold shadow-lg animate-pulse-fast">
                            <Play fill="currentColor" size={24} /> {t.start}
                        </button>
                    </div>
                )}
            </div>

            <div className="flex flex-col gap-4 w-full md:w-48 items-center md:items-stretch">
                <Controls 
                    gameActive={gameStatus === GameStatus.PLAYING}
                    onMoveLeft={() => movePlayer(-1)}
                    onMoveRight={() => movePlayer(1)}
                    onRotate={() => playerRotate(stage, 1)}
                    onDrop={dropPlayer}
                    onReset={startGame}
                />
            </div>
        </div>
      </div>
    </div>
  );
};

export default TetrisGame;