import React from 'react';
import { ArrowLeft, ArrowRight, ArrowDown, RefreshCw, RotateCw } from 'lucide-react';

interface ControlsProps {
  onMoveLeft: () => void;
  onMoveRight: () => void;
  onRotate: () => void;
  onDrop: () => void;
  onReset: () => void;
  gameActive: boolean;
}

const Controls: React.FC<ControlsProps> = ({ onMoveLeft, onMoveRight, onRotate, onDrop, onReset, gameActive }) => {
  if (!gameActive) return null;

  const btnClass = "w-16 h-16 rounded-full bg-gray-800/80 border-2 border-gray-600 active:border-blue-400 active:bg-gray-700 flex items-center justify-center text-white touch-manipulation shadow-lg transition-all active:scale-95";

  return (
    <div className="w-full max-w-[350px] mt-6 select-none md:hidden">
      <div className="grid grid-cols-3 gap-4 place-items-center">
         {/* Top Row - Rotate */}
         <div className="col-start-2">
            <button className={btnClass} onPointerDown={(e) => { e.preventDefault(); onRotate(); }}>
              <RotateCw size={24} />
            </button>
         </div>

         {/* Middle Row - Left, Down (Drop), Right */}
         <div className="col-start-1 row-start-2">
            <button className={btnClass} onPointerDown={(e) => { e.preventDefault(); onMoveLeft(); }}>
              <ArrowLeft size={24} />
            </button>
         </div>
         <div className="col-start-2 row-start-2">
            <button className={btnClass} onPointerDown={(e) => { e.preventDefault(); onDrop(); }}>
              <ArrowDown size={24} />
            </button>
         </div>
         <div className="col-start-3 row-start-2">
             <button className={btnClass} onPointerDown={(e) => { e.preventDefault(); onMoveRight(); }}>
              <ArrowRight size={24} />
            </button>
         </div>
      </div>
    </div>
  );
};

export default Controls;