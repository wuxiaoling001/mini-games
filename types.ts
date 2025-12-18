export type TetrominoType = 0 | 'I' | 'J' | 'L' | 'O' | 'S' | 'T' | 'Z';

export interface ITetromino {
  shape: TetrominoType[][];
  color: string;
}

export type Tetrominos = {
  [key in TetrominoType]: ITetromino;
};

export type Player = {
  pos: { x: number; y: number };
  tetromino: TetrominoType[][];
  collided: boolean;
};

export type CellData = [TetrominoType, string]; // [Type, State/ColorStatus]
export type StageData = CellData[][];

export const STAGE_WIDTH = 10;
export const STAGE_HEIGHT = 20;

export enum GameStatus {
  MENU,
  PLAYING,
  PAUSED,
  GAMEOVER
}