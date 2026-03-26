import { useState, useEffect, useCallback, useRef } from 'react';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const INITIAL_SPEED = 150;

type Point = { x: number; y: number };

const generateFood = (snake: Point[]): Point => {
  let newFood: Point;
  while (true) {
    newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
    // eslint-disable-next-line no-loop-func
    if (!snake.some((segment) => segment.x === newFood.x && segment.y === newFood.y)) {
      break;
    }
  }
  return newFood;
};

export default function SnakeGame() {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);

  const directionRef = useRef(direction);
  const gameContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    directionRef.current = direction;
  }, [direction]);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    setGameOver(false);
    setIsPaused(false);
    setHasStarted(true);
    setFood(generateFood(INITIAL_SNAKE));
    gameContainerRef.current?.focus();
  };

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!hasStarted || gameOver) return;

      // Prevent default scrolling for arrow keys
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === ' ' || e.key === 'Escape') {
        setIsPaused((p) => !p);
        return;
      }

      if (isPaused) return;

      const currentDir = directionRef.current;
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (currentDir.y !== 1) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (currentDir.y !== -1) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (currentDir.x !== 1) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (currentDir.x !== -1) setDirection({ x: 1, y: 0 });
          break;
      }
    },
    [hasStarted, gameOver, isPaused]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  useEffect(() => {
    if (!hasStarted || isPaused || gameOver) return;

    const moveSnake = () => {
      setSnake((prevSnake) => {
        const head = prevSnake[0];
        const newHead = {
          x: head.x + directionRef.current.x,
          y: head.y + directionRef.current.y,
        };

        // Check wall collision
        if (
          newHead.x < 0 ||
          newHead.x >= GRID_SIZE ||
          newHead.y < 0 ||
          newHead.y >= GRID_SIZE
        ) {
          setGameOver(true);
          return prevSnake;
        }

        // Check self collision
        if (prevSnake.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Check food collision
        if (newHead.x === food.x && newHead.y === food.y) {
          setScore((s) => s + 10);
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    };

    // Speed increases slightly as score goes up, capped at 50ms
    const currentSpeed = Math.max(50, INITIAL_SPEED - Math.floor(score / 50) * 10);
    const intervalId = setInterval(moveSnake, currentSpeed);

    return () => clearInterval(intervalId);
  }, [hasStarted, isPaused, gameOver, food, score]);

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-2xl mx-auto p-6">
      <div className="flex justify-between w-full mb-4 px-4">
        <div className="text-cyan-400 font-mono text-xl tracking-widest drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]">
          SCORE: {score.toString().padStart(4, '0')}
        </div>
        <div className="text-fuchsia-400 font-mono text-xl tracking-widest drop-shadow-[0_0_8px_rgba(217,70,239,0.8)]">
          {isPaused ? 'PAUSED' : 'PLAYING'}
        </div>
      </div>

      <div
        ref={gameContainerRef}
        tabIndex={0}
        className="relative bg-gray-950 border-2 border-cyan-500/50 rounded-lg shadow-[0_0_30px_rgba(34,211,238,0.15)] overflow-hidden focus:outline-none focus:border-cyan-400 focus:shadow-[0_0_40px_rgba(34,211,238,0.3)] transition-all duration-300"
        style={{
          width: '100%',
          maxWidth: '500px',
          aspectRatio: '1 / 1',
        }}
      >
        {/* Grid Background */}
        <div 
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage: 'linear-gradient(to right, #06b6d4 1px, transparent 1px), linear-gradient(to bottom, #06b6d4 1px, transparent 1px)',
            backgroundSize: `${100 / GRID_SIZE}% ${100 / GRID_SIZE}%`
          }}
        />

        {/* Game Entities */}
        {hasStarted && !gameOver && (
          <>
            {/* Food */}
            <div
              className="absolute bg-green-400 rounded-full shadow-[0_0_15px_#4ade80] animate-pulse"
              style={{
                width: `${100 / GRID_SIZE}%`,
                height: `${100 / GRID_SIZE}%`,
                left: `${(food.x / GRID_SIZE) * 100}%`,
                top: `${(food.y / GRID_SIZE) * 100}%`,
              }}
            />

            {/* Snake */}
            {snake.map((segment, index) => {
              const isHead = index === 0;
              return (
                <div
                  key={`${segment.x}-${segment.y}-${index}`}
                  className={`absolute rounded-sm ${
                    isHead
                      ? 'bg-fuchsia-400 shadow-[0_0_15px_#d946ef] z-10'
                      : 'bg-fuchsia-600/80 shadow-[0_0_8px_#c026d3]'
                  }`}
                  style={{
                    width: `${100 / GRID_SIZE}%`,
                    height: `${100 / GRID_SIZE}%`,
                    left: `${(segment.x / GRID_SIZE) * 100}%`,
                    top: `${(segment.y / GRID_SIZE) * 100}%`,
                    transform: isHead ? 'scale(1.1)' : 'scale(0.9)',
                  }}
                />
              );
            })}
          </>
        )}

        {/* Overlays */}
        {(!hasStarted || gameOver) && (
          <div className="absolute inset-0 bg-gray-950/80 backdrop-blur-sm flex flex-col items-center justify-center z-20">
            {gameOver ? (
              <>
                <h2 className="text-4xl font-black text-red-500 mb-2 drop-shadow-[0_0_15px_rgba(239,68,68,0.8)] tracking-widest">
                  SYSTEM FAILURE
                </h2>
                <p className="text-cyan-300 font-mono mb-8 text-lg">FINAL SCORE: {score}</p>
              </>
            ) : (
              <h2 className="text-4xl font-black text-cyan-400 mb-8 drop-shadow-[0_0_15px_rgba(34,211,238,0.8)] tracking-widest">
                NEON SNAKE
              </h2>
            )}
            <button
              onClick={resetGame}
              className="px-8 py-3 bg-transparent border-2 border-fuchsia-500 text-fuchsia-400 font-mono font-bold text-xl rounded hover:bg-fuchsia-500/20 hover:shadow-[0_0_20px_rgba(217,70,239,0.5)] transition-all duration-200 active:scale-95"
            >
              {gameOver ? 'REBOOT' : 'INITIALIZE'}
            </button>
            <p className="mt-6 text-gray-500 font-mono text-sm">Use WASD or Arrow Keys to move</p>
            <p className="text-gray-500 font-mono text-sm">Space to Pause</p>
          </div>
        )}
      </div>
    </div>
  );
}
