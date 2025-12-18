
import React, { useState, useEffect } from 'react';
import TetrisGame from './components/TetrisGame';
import Match3Game from './components/Match3Game';
import PinGame from './components/PinGame';
import SokobanGame from './components/SokobanGame';
import SnakeGame from './components/SnakeGame';
import GalaxyBackground from './components/GalaxyBackground';
import { Gamepad2, Grid3X3, Disc, Box, ChevronRight, Languages, Sun, Moon } from 'lucide-react';
import { translations } from './utils/translations';

export type GameType = 'MENU' | 'TETRIS' | 'MATCH3' | 'PIN' | 'SOKOBAN' | 'SNAKE';
export type Theme = 'dark' | 'light';
export type Lang = 'zh' | 'en';

const App: React.FC = () => {
  const [currentGame, setCurrentGame] = useState<GameType>('MENU');
  const [theme, setTheme] = useState<Theme>('dark');
  const [lang, setLang] = useState<Lang>('zh');

  useEffect(() => {
    // 立即应用主题类名，减少延迟
    document.body.className = theme === 'light' ? 'theme-light' : '';
  }, [theme]);

  const t = translations[lang];

  const renderGame = () => {
    const props = { onBack: () => setCurrentGame('MENU'), lang, theme, t };
    switch (currentGame) {
      case 'TETRIS': return <TetrisGame {...props} />;
      case 'MATCH3': return <Match3Game {...props} />;
      case 'PIN': return <PinGame {...props} />;
      case 'SOKOBAN': return <SokobanGame {...props} />;
      case 'SNAKE': return <SnakeGame {...props} />;
      default: return null;
    }
  };

  if (currentGame !== 'MENU') {
    return (
      <div className="w-full min-h-screen relative overflow-hidden bg-transparent">
        <GalaxyBackground theme={theme} />
        {renderGame()}
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen flex flex-col items-center justify-center font-sans p-4 relative overflow-hidden bg-transparent">
      <GalaxyBackground theme={theme} />
      
      {/* Top Controls */}
      <div className="absolute top-6 right-6 flex gap-3 z-50">
        <button 
          onClick={() => setLang(l => l === 'zh' ? 'en' : 'zh')}
          className="p-3 rounded-full bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white/20 transition-all flex items-center gap-2 shadow-lg"
        >
          <Languages size={20} className={theme === 'light' ? 'text-gray-800' : 'text-white'} />
          <span className={`text-xs font-bold ${theme === 'light' ? 'text-gray-800' : 'text-white'}`}>{lang === 'zh' ? 'EN' : '中'}</span>
        </button>
        <button 
          onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}
          className="p-3 rounded-full bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white/20 transition-all shadow-lg"
        >
          {theme === 'dark' ? <Sun size={20} color="white" /> : <Moon size={20} color="#4a4a4a" />}
        </button>
      </div>

      <div className="z-10 flex flex-col items-center animate-fade-in w-full max-w-md">
        <div className="mb-10 text-center">
          <h1 className={`text-6xl font-black text-transparent bg-clip-text ${theme === 'light' ? 'bg-gradient-to-br from-pink-400 to-blue-400' : 'bg-gradient-to-br from-white to-gray-500'} neon-text italic tracking-tighter mb-2 uppercase`}>
            {t.arcade}
          </h1>
          <div className="h-1 w-32 bg-gradient-to-r from-blue-500 via-purple-500 to-yellow-500 mx-auto rounded-full shadow-[0_0_10px_rgba(59,130,246,0.5)]"></div>
          <p className={`${theme === 'light' ? 'text-gray-500' : 'text-gray-400'} mt-4 tracking-widest text-sm uppercase font-bold`}>{t.select_game}</p>
        </div>

        <div className="w-full grid gap-3 max-h-[70vh] overflow-y-auto pr-2 pb-10 custom-scrollbar">
          <GameButton 
            title={t.tetris.title} 
            desc={t.tetris.desc} 
            color={theme === 'light' ? "mac-blue" : "cyan"} 
            icon={<Gamepad2 />} 
            onClick={() => setCurrentGame('TETRIS')} 
            theme={theme}
          />
          <GameButton 
            title={t.snake.title} 
            desc={t.snake.desc} 
            color={theme === 'light' ? "mac-green" : "emerald"} 
            icon={<div className="w-6 h-6 border-2 border-current rounded-sm flex items-center justify-center font-bold text-[10px]">S</div>} 
            onClick={() => setCurrentGame('SNAKE')} 
            theme={theme}
          />
          <GameButton 
            title={t.match3.title} 
            desc={t.match3.desc} 
            color={theme === 'light' ? "mac-pink" : "pink"} 
            icon={<Grid3X3 />} 
            onClick={() => setCurrentGame('MATCH3')} 
            theme={theme}
          />
          <GameButton 
            title={t.pin.title} 
            desc={t.pin.desc} 
            color={theme === 'light' ? "mac-yellow" : "yellow"} 
            icon={<Disc />} 
            onClick={() => setCurrentGame('PIN')} 
            theme={theme}
          />
          <GameButton 
            title={t.sokoban.title} 
            desc={t.sokoban.desc} 
            color={theme === 'light' ? "mac-lavender" : "green"} 
            icon={<Box />} 
            onClick={() => setCurrentGame('SOKOBAN')} 
            theme={theme}
          />
        </div>
      </div>
    </div>
  );
};

interface GameButtonProps {
  title: string;
  desc: string;
  color: string;
  icon: React.ReactNode;
  onClick: () => void;
  theme: Theme;
}

const GameButton: React.FC<GameButtonProps> = ({ title, desc, color, icon, onClick, theme }) => {
  const colorMap: Record<string, string> = {
    cyan: 'hover:border-cyan-500 hover:shadow-[0_0_20px_rgba(6,182,212,0.2)] text-cyan-400',
    emerald: 'hover:border-emerald-500 hover:shadow-[0_0_20px_rgba(16,185,129,0.2)] text-emerald-400',
    pink: 'hover:border-pink-500 hover:shadow-[0_0_20px_rgba(236,72,153,0.2)] text-pink-400',
    yellow: 'hover:border-yellow-500 hover:shadow-[0_0_20px_rgba(234,179,8,0.2)] text-yellow-400',
    green: 'hover:border-green-500 hover:shadow-[0_0_20px_rgba(34,197,94,0.2)] text-green-400',
    'mac-blue': 'hover:border-blue-300 hover:shadow-lg text-blue-400',
    'mac-green': 'hover:border-green-300 hover:shadow-lg text-green-400',
    'mac-pink': 'hover:border-pink-300 hover:shadow-lg text-pink-400',
    'mac-yellow': 'hover:border-yellow-300 hover:shadow-lg text-yellow-500',
    'mac-lavender': 'hover:border-purple-300 hover:shadow-lg text-purple-400',
  };

  return (
    <button 
      onClick={onClick}
      className={`group relative overflow-hidden rounded-2xl border-2 transition-all duration-300 p-4 flex items-center gap-4 text-left active:scale-[0.98] ${theme === 'dark' ? 'bg-gray-900/80 border-gray-800' : 'bg-white border-transparent shadow-sm'} ${colorMap[color]}`}
    >
      <div className={`p-3 rounded-xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-50 shadow-inner'} group-hover:bg-opacity-50 transition-colors`}>
        {React.isValidElement(icon) ? React.cloneElement(icon as React.ReactElement<any>, { size: 24 }) : icon}
      </div>
      <div className="flex-1">
        <h2 className={`text-lg font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-800'} group-hover:text-inherit transition-colors`}>{title}</h2>
        <p className={`${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'} text-[10px] mt-0.5 leading-tight font-medium`}>{desc}</p>
      </div>
      <ChevronRight className={`opacity-0 group-hover:opacity-100 transition-opacity ${theme === 'light' ? 'text-gray-300' : ''}`} size={20} />
    </button>
  );
};

export default App;
