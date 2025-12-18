import React from 'react';
import { TETROMINOS } from '../utils/tetrominos';
import { TetrominoType } from '../types';

interface CellProps {
  type: TetrominoType;
}

const Cell: React.FC<CellProps> = ({ type }) => {
  const color = TETROMINOS[type] ? TETROMINOS[type].color : '0,0,0';
  const isFilled = type !== 0;

  return (
    <div
      className={`w-full h-full border-b border-r border-gray-900 box-border`}
      style={{
        backgroundColor: isFilled ? `rgba(${color}, 0.6)` : 'transparent',
        borderLeftColor: isFilled ? `rgba(${color}, 0.3)` : 'transparent',
        borderTopColor: isFilled ? `rgba(${color}, 1)` : 'transparent',
        boxShadow: isFilled ? `0 0 10px rgba(${color}, 0.5)` : 'none',
      }}
    />
  );
};

export default React.memo(Cell);