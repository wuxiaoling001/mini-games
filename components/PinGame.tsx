import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import Display from './Display';
import { Theme, Lang } from '../App';

interface PinGameProps {
  onBack: () => void;
  theme: Theme;
  lang: Lang;
  t: any;
}

const PIN_SAFE_ANGLE = 10; 

const PinGame: React.FC<PinGameProps> = ({ onBack, theme, lang, t }) => {
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [gameOver, setGameOver] = useState(false);
  const [pins, setPins] = useState<number[]>([]);
  const [rotation, setRotation] = useState(0);
  
  const requestRef = useRef<number>(0);
  const rotationRef = useRef<number>(0);
  const currentSpeedRef = useRef<number>(1.5);
  const targetSpeedRef = useRef<number>(1.5);
  const nextSpeedChangeRef = useRef<number>(0);

  const startNewGame = useCallback(() => {
    setScore(0); setLevel(1); setGameOver(false);
    setPins([0, 90, 180, 270]); 
    rotationRef.current = 0; currentSpeedRef.current = 1.5;
    targetSpeedRef.current = 1.5; nextSpeedChangeRef.current = Date.now() + 2000;
  }, []);

  useEffect(() => { startNewGame(); }, [startNewGame]);

  const animate = useCallback((time: number) => {
    if (gameOver) return;
    const diff = targetSpeedRef.current - currentSpeedRef.current;
    if (Math.abs(diff) > 0.05) currentSpeedRef.current += Math.sign(diff) * 0.05;
    else currentSpeedRef.current = targetSpeedRef.current;

    rotationRef.current = (rotationRef.current + currentSpeedRef.current) % 360;
    setRotation(rotationRef.current);

    if (time > nextSpeedChangeRef.current) {
      targetSpeedRef.current = (Math.random() > 0.5 ? 1 : -1) * (Math.random() * 2 + 1.5);
      nextSpeedChangeRef.current = time + Math.random() * 3000 + 3000;
    }
    requestRef.current = requestAnimationFrame(animate);
  }, [gameOver]);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(requestRef.current);
  }, [animate]);

  const handleShoot = () => {
    if (gameOver) return;
    let currentR = rotationRef.current % 360; if (currentR < 0) currentR += 360;
    let hitAngle = (180 - currentR) % 360; if (hitAngle < 0) hitAngle += 360;

    const collision = pins.some(p => {
      const diff = Math.abs(p - hitAngle);
      return Math.min(diff, 360 - diff) < PIN_SAFE_ANGLE;
    });

    if (collision) { setGameOver(true); cancelAnimationFrame(requestRef.current); }
    else {
      setPins(prev => [...prev, hitAngle]);
      setScore(prev => {
        if ((prev + 1) % 5 === 0) setLevel(l => l + 1);
        return prev + 1;
      });
    }
  };

  const accentColor = theme === 'light' ? 'bg-pink-400' : 'bg-red-500';

  return (
    <div className="w-full min-h-screen bg-transparent flex flex-col items-center justify-center font-sans overflow-hidden touch-none">
      {/* 统一的背景装饰 */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className={`absolute top-[-20%] left-20 w-96 h-96 ${theme === 'light' ? 'bg-blue-300/10' : 'bg-yellow-600/10'} rounded-full blur-3xl`}></div>
          <div className={`absolute bottom-[-20%] right-20 w-96 h-96 ${theme === 'light' ? 'bg-pink-300/10' : 'bg-red-600/10'} rounded-full blur-3xl`}></div>
      </div>

      <div className="z-10 w-full max-w-md p-4 flex flex-col items-center h-full">
        <div className="w-full flex justify-between items-center mb-4">
          <button onClick={onBack} className={`${theme === 'light' ? 'text-gray-600' : 'text-gray-400'} flex items-center gap-2`}>
            <ArrowLeft size={24} /> {t.back}
          </button>
          <h1 className={`text-3xl font-black text-transparent bg-clip-text ${theme === 'light' ? 'bg-gradient-to-r from-pink-400 to-yellow-400' : 'bg-gradient-to-r from-yellow-400 to-red-500'} neon-text italic`}>
            {t.pin.title}
          </h1>
          <button onClick={startNewGame} className="text-gray-400"><RotateCcw size={24} /></button>
        </div>

        <div className="flex gap-4 w-full justify-center mb-8">
            <Display label={t.score} text={score.toString()} highlight />
            <Display label={t.level} text={level.toString()} />
        </div>

        <div className="flex-1 flex flex-col items-center justify-center w-full relative" onPointerDown={handleShoot}>
            <div className="relative w-64 h-64 flex items-center justify-center mb-40">
                <div className={`absolute z-20 w-24 h-24 ${theme === 'light' ? 'bg-white border-pink-100' : 'bg-gray-100 border-gray-200'} rounded-full shadow-xl flex items-center justify-center border-4`}>
                   <span className="text-gray-900 font-bold text-3xl font-mono">{score}</span>
                </div>
                <div className="absolute inset-0 flex items-center justify-center transition-none" style={{ transform: `rotate(${rotation}deg)` }}>
                     {pins.map((angle, i) => (
                        <div key={i} className="absolute top-1/2 left-1/2 w-0 h-0 z-10" style={{ transform: `translate(-50%, -50%) rotate(${angle}deg)` }}>
                            <div className={`absolute left-[-1px] bottom-[3rem] w-[2px] h-20 ${theme === 'light' ? 'bg-gray-400' : 'bg-white'} origin-bottom`}></div>
                            <div className={`absolute left-[-6px] top-[-5.5rem] w-3 h-3 rounded-full ${accentColor}`}></div>
                        </div>
                    ))}
                </div>
            </div>

            <div className={`absolute bottom-6 flex flex-col items-center ${gameOver ? 'opacity-30' : 'opacity-100'}`}>
                 <div className={`w-4 h-4 rounded-full ${accentColor} shadow-lg z-10`}></div>
                 <div className={`w-[3px] h-24 ${theme === 'light' ? 'bg-gray-400' : 'bg-white'}`}></div>
            </div>

            <div className={`absolute bottom-1 text-gray-500 text-[10px] uppercase tracking-[0.2em] animate-pulse`}>
                {t.tap_to_launch}
            </div>

            {gameOver && (
                <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-50 rounded-xl animate-fade-in">
                    <h2 className="text-5xl font-black text-red-500 mb-2 neon-text uppercase">{t.crashed}</h2>
                    <button onClick={startNewGame} className="px-8 py-3 bg-red-600 text-white font-bold rounded-full flex items-center gap-2">
                        <RotateCcw size={20} /> {t.retry}
                    </button>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default PinGame;