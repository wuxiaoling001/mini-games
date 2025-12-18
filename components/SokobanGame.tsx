import React, { useState, useEffect } from 'react';
import { ArrowLeft, RotateCcw, Undo2, ArrowUp, ArrowDown, ArrowRight } from 'lucide-react';
import { Theme, Lang } from '../App';

interface SokobanProps {
  onBack: () => void;
  theme: Theme;
  lang: Lang;
  t: any;
}

type TileType = 0 | 1 | 2 | 3 | 4 | 5 | 6;

const LEVELS = [
  {
    width: 8,
    map: [
      1,1,1,1,1,0,0,0,
      1,0,0,0,1,0,0,0,
      1,3,2,0,1,0,0,0,
      1,0,4,0,1,0,0,0,
      1,3,2,0,1,0,0,0,
      1,1,1,1,1,0,0,0,
    ]
  },
  {
    width: 8,
    map: [
      1,1,1,1,1,0,0,0,
      1,4,0,0,1,0,0,0,
      1,0,2,2,1,0,0,0,
      1,0,1,0,1,1,1,1,
      1,0,0,0,0,0,3,1,
      1,0,0,0,0,0,3,1,
      1,1,1,1,1,1,1,1,
    ]
  },
   {
    width: 9,
    map: [
      1,1,1,1,1,1,1,1,1,
      1,0,0,0,0,0,0,0,1,
      1,0,2,0,1,0,2,0,1,
      1,0,0,3,1,3,0,0,1,
      1,1,0,0,4,0,0,1,1,
      1,1,1,1,1,1,1,1,1,
    ]
  }
];

const SokobanGame: React.FC<SokobanProps> = ({ onBack, theme, lang, t }) => {
  const [levelIndex, setLevelIndex] = useState(0);
  const [grid, setGrid] = useState<TileType[]>([]);
  const [width, setWidth] = useState(0);
  const [history, setHistory] = useState<TileType[][]>([]);
  const [win, setWin] = useState(false);

  useEffect(() => {
    loadLevel(levelIndex);
  }, [levelIndex]);

  const loadLevel = (idx: number) => {
    const lvl = LEVELS[idx % LEVELS.length];
    setGrid([...lvl.map] as TileType[]);
    setWidth(lvl.width);
    setHistory([]);
    setWin(false);
  };

  const getPlayerPos = (currentGrid: TileType[]) => {
    const idx = currentGrid.findIndex(t => t === 4 || t === 6);
    return { x: idx % width, y: Math.floor(idx / width), idx };
  };

  const move = (dx: number, dy: number) => {
    if (win) return;
    const { x, y, idx } = getPlayerPos(grid);
    const nextX = x + dx;
    const nextY = y + dy;
    const nextIdx = nextY * width + nextX;
    if (nextX < 0 || nextX >= width || nextIdx < 0 || nextIdx >= grid.length) return;
    const nextTile = grid[nextIdx];
    if (nextTile === 1) return;
    let newGrid = [...grid];
    let moved = false;
    if (nextTile === 0 || nextTile === 3) {
      newGrid[idx] = newGrid[idx] === 6 ? 3 : 0;
      newGrid[nextIdx] = nextTile === 3 ? 6 : 4;
      moved = true;
    } else if (nextTile === 2 || nextTile === 5) {
      const farX = nextX + dx;
      const farY = nextY + dy;
      const farIdx = farY * width + farX;
      if (farX < 0 || farX >= width || farIdx < 0 || farIdx >= grid.length) return;
      const farTile = grid[farIdx];
      if (farTile === 0 || farTile === 3) {
         newGrid[idx] = newGrid[idx] === 6 ? 3 : 0;
         newGrid[nextIdx] = nextTile === 5 ? 6 : 4;
         newGrid[farIdx] = farTile === 3 ? 5 : 2;
         moved = true;
      }
    }
    if (moved) {
      setHistory(prev => [...prev, grid]);
      setGrid(newGrid);
      if (!newGrid.some(t => t === 2)) setWin(true);
    }
  };

  const handleUndo = () => {
    if (history.length === 0 || win) return;
    setGrid(history[history.length - 1]);
    setHistory(prev => prev.slice(0, -1));
  };

  return (
    <div 
      className="w-full min-h-screen bg-transparent flex flex-col items-center justify-center font-sans p-4 outline-none touch-none"
      onKeyDown={(e) => {
        if (e.key === 'ArrowUp') move(0, -1);
        if (e.key === 'ArrowDown') move(0, 1);
        if (e.key === 'ArrowLeft') move(-1, 0);
        if (e.key === 'ArrowRight') move(1, 0);
      }}
      tabIndex={0}
      autoFocus
    >
      <div className="z-10 w-full max-w-2xl flex flex-col items-center">
        <div className="w-full flex justify-between items-center mb-6">
          <button onClick={onBack} className={`${theme === 'light' ? 'text-gray-600' : 'text-gray-400'} flex items-center gap-2 hover:opacity-70 transition-colors`}>
            <ArrowLeft size={24} /> {t.back}
          </button>
          <div className="text-center">
             <h1 className={`text-3xl font-black text-transparent bg-clip-text ${theme === 'light' ? 'bg-gradient-to-r from-green-400 to-blue-400' : 'bg-gradient-to-r from-green-400 to-blue-500'} neon-text italic`}>
                {t.sokoban.title}
            </h1>
            <p className="text-xs text-gray-500 tracking-widest font-bold uppercase">LEVEL {levelIndex + 1}</p>
          </div>
          <button onClick={() => loadLevel(levelIndex)} className="text-gray-400 hover:text-white transition-colors">
            <RotateCcw size={24} />
          </button>
        </div>

        <div className={`p-2 ${theme === 'light' ? 'bg-white/80 border-gray-200 shadow-lg' : 'bg-gray-900 border-gray-800 shadow-2xl'} rounded-xl border-4 relative backdrop-blur-sm`}>
            <div 
                className="grid gap-1"
                style={{ 
                    gridTemplateColumns: `repeat(${width}, minmax(0, 1fr))`,
                    width: 'min(90vw, 400px)',
                    height: 'min(90vw, 400px)',
                }}
            >
                {grid.map((tile, i) => (
                    <div 
                        key={i} 
                        className={`
                            relative rounded-sm flex items-center justify-center transition-colors duration-200
                            ${tile === 1 ? (theme === 'light' ? 'bg-gray-200' : 'bg-gray-700') : (theme === 'light' ? 'bg-gray-100/30' : 'bg-gray-800/50')}
                        `}
                    >
                        {(tile === 3 || tile === 5 || tile === 6) && <div className="absolute w-3 h-3 rounded-full bg-red-500/30 border border-red-500 shadow-[0_0_5px_red]"></div>}
                        {(tile === 2 || tile === 5) && (
                            <div className={`w-[80%] h-[80%] rounded border-2 flex items-center justify-center z-10 ${tile === 5 ? 'bg-green-500/20 border-green-400' : 'bg-yellow-500/20 border-yellow-500'}`}>
                                <div className={`w-2 h-2 rounded-full ${tile === 5 ? 'bg-green-400' : 'bg-yellow-500'}`}></div>
                            </div>
                        )}
                        {(tile === 4 || tile === 6) && <div className="w-[70%] h-[70%] rounded-full bg-cyan-500 shadow-[0_0_15px_cyan] z-20 border-2 border-white animate-pulse"></div>}
                    </div>
                ))}
            </div>

            {win && (
                <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-30 rounded-lg animate-fade-in backdrop-blur-sm">
                    <h2 className="text-4xl font-black text-green-400 mb-4 neon-text uppercase">{t.cleared}</h2>
                    <button 
                        onClick={() => setLevelIndex(l => (l + 1) % LEVELS.length)}
                        className="px-8 py-3 bg-green-600 text-white font-bold rounded-full shadow-lg flex items-center gap-2"
                    >
                        {t.next_level} <ArrowRight size={20} />
                    </button>
                </div>
            )}
        </div>

        <div className="mt-8 flex gap-4">
             <button onClick={handleUndo} disabled={history.length === 0} className="w-16 h-16 rounded-full bg-gray-800/80 border-2 border-gray-600 flex items-center justify-center text-gray-300 disabled:opacity-30">
                 <Undo2 />
             </button>
             <div className="grid grid-cols-3 gap-2">
                 <div className="col-start-2"><button onClick={() => move(0, -1)} className="w-16 h-16 rounded-xl bg-gray-800/80 border-2 border-gray-600 flex items-center justify-center text-white"><ArrowUp /></button></div>
                 <div className="col-start-1 row-start-2"><button onClick={() => move(-1, 0)} className="w-16 h-16 rounded-xl bg-gray-800/80 border-2 border-gray-600 flex items-center justify-center text-white"><ArrowLeft /></button></div>
                 <div className="col-start-2 row-start-2"><button onClick={() => move(0, 1)} className="w-16 h-16 rounded-xl bg-gray-800/80 border-2 border-gray-600 flex items-center justify-center text-white"><ArrowDown /></button></div>
                 <div className="col-start-3 row-start-2"><button onClick={() => move(1, 0)} className="w-16 h-16 rounded-xl bg-gray-800/80 border-2 border-gray-600 flex items-center justify-center text-white"><ArrowRight /></button></div>
             </div>
        </div>
      </div>
    </div>
  );
};

export default SokobanGame;