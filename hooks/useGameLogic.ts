import { useState, useEffect, useCallback } from 'react';
import { createStage, checkCollision } from '../utils/gameHelpers';
import { TETROMINOS, randomTetromino } from '../utils/tetrominos';
import { StageData, Player, STAGE_WIDTH, GameStatus } from '../types';

export const useGameLogic = () => {
  const [stage, setStage] = useState<StageData>(createStage());
  const [rowsCleared, setRowsCleared] = useState(0);
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(0);
  const [gameStatus, setGameStatus] = useState<GameStatus>(GameStatus.MENU);
  
  const [player, setPlayer] = useState<Player>({
    pos: { x: 0, y: 0 },
    tetromino: TETROMINOS[0].shape,
    collided: false,
  });

  const calcScore = useCallback(() => {
    const linePoints = [40, 100, 300, 1200];
    if (rowsCleared > 0) {
      setScore((prev) => prev + linePoints[rowsCleared - 1] * (level + 1));
      setRowsCleared(0);
    }
  }, [level, rowsCleared]);

  useEffect(() => {
    calcScore();
  }, [calcScore, rowsCleared, score]);

  const updatePlayerPos = ({ x, y, collided }: { x: number; y: number; collided: boolean }) => {
    setPlayer((prev) => ({
      ...prev,
      pos: { x: (prev.pos.x += x), y: (prev.pos.y += y) },
      collided,
    }));
  };

  const resetGame = () => {
    setStage(createStage());
    setGameStatus(GameStatus.PLAYING);
    setScore(0);
    setLevel(0);
    setRowsCleared(0);
    setPlayer({
      pos: { x: STAGE_WIDTH / 2 - 2, y: 0 },
      tetromino: randomTetromino().shape,
      collided: false,
    });
  };

  const rotate = (matrix: any[][], dir: number) => {
    // Transpose
    const rotated = matrix.map((_, index) =>
      matrix.map((col) => col[index])
    );
    // Reverse
    if (dir > 0) return rotated.map((row) => row.reverse());
    return rotated.reverse();
  };

  const playerRotate = (stage: StageData, dir: number) => {
    const clonedPlayer = JSON.parse(JSON.stringify(player));
    clonedPlayer.tetromino = rotate(clonedPlayer.tetromino, dir);

    const pos = clonedPlayer.pos.x;
    let offset = 1;
    while (checkCollision(clonedPlayer, stage, { x: 0, y: 0 })) {
      clonedPlayer.pos.x += offset;
      offset = -(offset + (offset > 0 ? 1 : -1));
      if (offset > clonedPlayer.tetromino[0].length) {
        rotate(clonedPlayer.tetromino, -dir);
        clonedPlayer.pos.x = pos;
        return;
      }
    }
    setPlayer(clonedPlayer);
  };

  // Stage Update Effect
  useEffect(() => {
    const updateStage = (prevStage: StageData) => {
      // 1. Flush the stage from the previous render
      const newStage = prevStage.map((row) =>
        row.map((cell) => (cell[1] === 'clear' ? [0, 'clear'] : cell))
      ) as StageData;

      // 2. Draw the tetromino
      player.tetromino.forEach((row, y) => {
        row.forEach((value, x) => {
          if (value !== 0) {
            if (
              newStage[y + player.pos.y] &&
              newStage[y + player.pos.y][x + player.pos.x]
            ) {
              newStage[y + player.pos.y][x + player.pos.x] = [
                value,
                `${player.collided ? 'merged' : 'clear'}`,
              ];
            }
          }
        });
      });

      // 3. Check if collided
      if (player.collided) {
        setPlayer({
            pos: { x: STAGE_WIDTH / 2 - 2, y: 0 },
            tetromino: randomTetromino().shape,
            collided: false,
        });

        // 4. Sweep Rows
        const sweepedRows = newStage.reduce((ack, row) => {
          if (row.findIndex((cell) => cell[0] === 0) === -1) {
            setRowsCleared((prev) => prev + 1);
            ack.unshift(new Array(newStage[0].length).fill([0, 'clear']));
            return ack;
          }
          ack.push(row);
          return ack;
        }, [] as StageData);
        
        return sweepedRows;
      }
      return newStage;
    };

    setStage((prev) => updateStage(prev));

  }, [player.collided, player.pos.x, player.pos.y, player.tetromino]);

  return {
    stage,
    player,
    score,
    level,
    rowsCleared,
    gameStatus,
    setGameStatus,
    updatePlayerPos,
    playerRotate,
    setPlayer,
    resetGame,
    setScore,
    setRowsCleared,
    setLevel,
  };
};