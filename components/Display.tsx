
import React from 'react';

interface DisplayProps {
  gameOver?: boolean;
  text: string;
  label?: string;
  highlight?: boolean;
}

const Display: React.FC<DisplayProps> = ({ gameOver, text, label, highlight }) => (
  <div
    className={`box-border flex flex-col items-center justify-center mb-4 p-4 rounded-xl border-2 w-full min-h-[80px] backdrop-blur-sm transition-all
    ${gameOver ? 'border-red-500 bg-red-900/40 text-red-200' : 'border-gray-700 bg-gray-900/60 text-gray-200'}
    ${highlight ? 'border-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.3)]' : ''}
    theme-light-display
    `}
  >
    <style>{`
      .theme-light .theme-light-display {
        background-color: white;
        border-color: #eee;
        color: #4a4a4a;
        box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.05);
      }
      .theme-light .theme-light-display div:first-child {
        color: #999;
      }
      .theme-light .theme-light-display div:last-child {
        color: #333;
      }
    `}</style>
    {label && <div className="text-xs uppercase tracking-widest text-gray-400 mb-1">{label}</div>}
    <div className={`text-xl font-mono font-bold ${gameOver ? 'text-red-100' : 'text-white'}`}>{text}</div>
  </div>
);

export default Display;
