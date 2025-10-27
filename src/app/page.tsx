'use client';

import { useState } from 'react';
import styles from './page.module.css';
const colorC = (
  board: number[][],
  y: number,
  x: number,
  directions: number[][],
  turnColor: number,
): [number[][], boolean] => {
  let didflip = false;
  const newBoard = structuredClone(board);
  if (board[y][x] === 0 || board[y][x] === 3)
    directions.forEach(([dy, dx]) => {
      let n = 1;
      if (board[y + dy] !== undefined && board[y + dy][x + dx] === 2 / turnColor) {
        while (board[y + dy * n] !== undefined && board[y + dy * n][x + dx * n] === 2 / turnColor) {
          n++;
        }
        if (board[y + dy * n] !== undefined && board[y + dy * n][x + dx * n] === turnColor) {
          didflip = true;
          newBoard[y][x] = turnColor;
          for (let i = 1; i <= n; i++) {
            newBoard[y + dy * i][x + dx * i] = turnColor;
          }
        }
      }
    });
  return [newBoard, didflip];
};

const reference = (
  directions: number[][],
  board: number[][],
  turnColor: number,
): [number[][], boolean] => {
  const newBoard = structuredClone(board);
  for (let y = 0; y <= 7; y++) {
    for (let x = 0; x <= 7; x++) {
      if (newBoard[y][x] === 3) {
        newBoard[y][x] = 0;
      }
    }
  }
  let hasPossibleMove = false;
  for (let y = 0; y <= 7; y++) {
    for (let x = 0; x <= 7; x++) {
      if (newBoard[y][x] === 0) {
        directions.forEach(([dy, dx]) => {
          if (board[y + dy] !== undefined && board[y + dy][x + dx] === 2 / turnColor) {
            for (let n = 1; n < 9; n++) {
              if (
                board[y + dy * n] === undefined ||
                board[y + dy * n][x + dx * n] === 0 ||
                board[y + dy * n][x + dx * n] === 3
              ) {
                break;
              }

              if (board[y + dy * n] !== undefined && board[y + dy * n][x + dx * n] === turnColor) {
                newBoard[y][x] = 3;
                hasPossibleMove = true;
              }
            }
          }
        });
      }
    }
  }
  return [newBoard, hasPossibleMove];
};

export default function Home() {
  const [turnColor, setTurnColor] = useState(1);
  const directions = [
    [-1, 0],
    [-1, 1],
    [0, 1],
    [1, 1],
    [1, 0],
    [1, -1],
    [0, -1],
    [-1, -1],
  ];
  const [board, setBoard] = useState(() => {
    const initialBoard = [
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 1, 2, 0, 0, 0],
      [0, 0, 0, 2, 1, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
    ]; // 0: なし , 1: 黒, 2: 白
    const [calculatedBoard, _] = reference(directions, initialBoard, 1); // 1 = 黒
    return calculatedBoard;
  });

  const clickHandler = (x: number, y: number) => {
    const [placeBoard, didflip] = colorC(board, y, x, directions, turnColor);
    const [nextBoard, _] = reference(directions, placeBoard, 2 / turnColor);
    if (didflip) {
      setTurnColor(2 / turnColor);
      setBoard(nextBoard);
    }
  };

  const pass = () => {
    const [_, hasCurrentMove] = reference(directions, board, turnColor);
    if (hasCurrentMove) {
      console.log('まだ置ける場所があるため、パスはできません');
      return;
    }
    console.log(`${turnColor === 1 ? '黒' : '白'} はパスしました`);
    setTurnColor(2 / turnColor);
    const [nextBoard, _2] = reference(directions, board, 2 / turnColor);
    setBoard(nextBoard);
  };
  type CountMap = Record<number, number>;
  const flat = board.flat();
  const count = flat.reduce<CountMap>((acc, cur) => {
    acc[cur] = (acc[cur] || 0) + 1;
    return acc;
  }, {} as CountMap);
  const blackPoint = count[1] === undefined ? 0 : count[1];
  const whitePoint = count[2] === undefined ? 0 : count[2];

  return (
    <div className={styles.container}>
      <div className={styles.scoreBoard}>
        <div className={styles.scoreBlack}>
          <p>BLACK {blackPoint}</p>
        </div>
        <div className={styles.scoreWhite}>
          <p>WHITE {whitePoint}</p>
        </div>
      </div>
      <div className={styles.pass}>
        <button onClick={pass}>
          <p style={{ fontSize: 40 }}>PASS</p>
        </button>
      </div>
      <div className={styles.board}>
        {board.map((row, y) =>
          row.map((color, x) => (
            <div className={styles.cell} key={`${x}-${y}`} onClick={() => clickHandler(x, y)}>
              {color !== 0 && (
                <div
                  className={styles.stone}
                  style={{ background: color === 1 ? '#000' : color === 2 ? '#fff' : '#ff0' }}
                />
              )}
            </div>
          )),
        )}
      </div>
    </div>
  );
}
