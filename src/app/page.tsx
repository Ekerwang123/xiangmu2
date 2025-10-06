'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

// Game constants
const GRID_SIZE = 20;
const CELL_SIZE = 20;
const INITIAL_SPEED = 150;
const MIN_SPEED = 50;
const SPEED_INCREMENT = 5;

// Types
type Position = {
  x: number;
  y: number;
};

type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
type GameStatus = 'initial' | 'playing' | 'paused';

// StartScreen component
const StartScreen = ({ onStart, theme }: { onStart: () => void; theme: 'light' | 'dark' }) => (
  <div className={`min-h-screen flex flex-col items-center justify-center p-4 transition-colors duration-300 ${
    theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-900'
  }`}>
    <div className="w-full max-w-2xl flex flex-col items-center">
      <h1 className="text-5xl font-bold mb-8">Snake Game</h1>
      
      <div className="w-full max-w-md bg-gray-800 bg-opacity-70 rounded-xl p-8 backdrop-blur-sm">
        <h2 className="text-3xl font-bold text-center mb-6">How to Play</h2>
        <ul className="space-y-3 text-lg">
          <li className="flex items-center">
            <span className="inline-block w-8 h-8 bg-gray-700 rounded text-center mr-3">↑</span>
            <span>Use arrow keys or WASD to control the snake</span>
          </li>
          <li className="flex items-center">
            <span className="inline-block w-8 h-8 bg-gray-700 rounded text-center mr-3">␣</span>
            <span>Press space to pause/resume the game</span>
          </li>
          <li>Eat the red food to grow and earn points</li>
          <li>Avoid hitting walls or yourself</li>
        </ul>
      </div>
      
      <button
        onClick={onStart}
        className={`mt-8 px-8 py-4 rounded-full font-bold text-xl ${
          theme === 'dark'
            ? 'bg-green-600 hover:bg-green-500'
            : 'bg-green-500 hover:bg-green-400'
        } text-white transition-colors transform hover:scale-105`}
      >
        Start Game
      </button>
    </div>
  </div>
);

export default function SnakeGame() {
  // Game state
  const [snake, setSnake] = useState<Position[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Position>({ x: 5, y: 5 });
  const [direction, setDirection] = useState<Direction>('RIGHT');
  const [gameOver, setGameOver] = useState(false);
  const [gameStatus, setGameStatus] = useState<GameStatus>('initial'); // New status system: 'initial', 'playing', 'paused'
  const [score, setScore] = useState(0);
  const [speed, setSpeed] = useState(INITIAL_SPEED);
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');

  // Refs
  const directionRef = useRef<Direction>(direction);
  const gameOverRef = useRef(gameOver);
  const gameStatusRef = useRef(gameStatus);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Generate food at random position not on snake
  const generateFood = useCallback((): Position => {
    let newFood: Position;
    do {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
    } while (snake.some(segment => segment.x === newFood.x && segment.y === newFood.y));
    return newFood;
  }, [snake]);

  // Initialize game with initial food only once when component mounts
  useEffect(() => {
    const initialFood = generateFood();
    setFood(initialFood);
  }, []); // Empty dependency array to run only once on mount

  // Initialize and draw on canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // Clear canvas
    ctx.fillStyle = theme === 'dark' ? '#1f2937' : '#f3f4f6';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid lines (optional)
    ctx.strokeStyle = theme === 'dark' ? '#374151' : '#d1d5db';
    ctx.lineWidth = 0.5;
    
    for (let i = 0; i <= GRID_SIZE; i++) {
      // Vertical lines
      ctx.beginPath();
      ctx.moveTo(i * CELL_SIZE, 0);
      ctx.lineTo(i * CELL_SIZE, GRID_SIZE * CELL_SIZE);
      ctx.stroke();
      
      // Horizontal lines
      ctx.beginPath();
      ctx.moveTo(0, i * CELL_SIZE);
      ctx.lineTo(GRID_SIZE * CELL_SIZE, i * CELL_SIZE);
      ctx.stroke();
    }

    // Draw snake
    snake.forEach((segment, index) => {
      if (index === 0) {
        // Draw head
        ctx.fillStyle = theme === 'dark' ? '#4ade80' : '#16a34a'; // Green for head
      } else {
        // Draw body
        ctx.fillStyle = theme === 'dark' ? '#22c55e' : '#22c55e'; // Green for body
      }
      
      ctx.fillRect(
        segment.x * CELL_SIZE + 1,
        segment.y * CELL_SIZE + 1,
        CELL_SIZE - 2,
        CELL_SIZE - 2
      );
      
      // Add rounded corners to segments
      ctx.strokeStyle = theme === 'dark' ? '#166534' : '#15803d';
      ctx.lineWidth = 1;
      ctx.strokeRect(
        segment.x * CELL_SIZE + 1,
        segment.y * CELL_SIZE + 1,
        CELL_SIZE - 2,
        CELL_SIZE - 2
      );
    });

    // Draw food
    ctx.fillStyle = '#ef4444'; // Red for food
    ctx.beginPath();
    ctx.arc(
      food.x * CELL_SIZE + CELL_SIZE / 2,
      food.y * CELL_SIZE + CELL_SIZE / 2,
      CELL_SIZE / 2 - 1,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }, [snake, food, theme]);

  // Handle keyboard input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Handle pause/unpause with space bar in all game states (except game over)
      if (e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault(); // Prevent space from scrolling the page
        if (gameOver) return; // Don't handle space in game over state
        
        if (gameStatus === 'initial') {
          // Start the game if in initial state
          setGameStatus('playing');
          gameStatusRef.current = 'playing';
        } else if (gameStatus === 'playing') {
          // Pause the game
          setGameStatus('paused');
          gameStatusRef.current = 'paused';
        } else if (gameStatus === 'paused') {
          // Resume the game
          setGameStatus('playing');
          gameStatusRef.current = 'playing';
        }
        return;
      }

      // Only handle direction keys if game is playing and not over
      if (gameStatusRef.current !== 'playing' || gameOverRef.current) return;

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (directionRef.current !== 'DOWN') {
            setDirection('UP');
            directionRef.current = 'UP';
          }
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (directionRef.current !== 'UP') {
            setDirection('DOWN');
            directionRef.current = 'DOWN';
          }
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (directionRef.current !== 'RIGHT') {
            setDirection('LEFT');
            directionRef.current = 'LEFT';
          }
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (directionRef.current !== 'LEFT') {
            setDirection('RIGHT');
            directionRef.current = 'RIGHT';
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameStatus, gameOver]);

  // Game loop
  useEffect(() => {
    if (gameOver || gameStatus !== 'playing') return;

    const moveSnake = () => {
      setSnake(prevSnake => {
        const head = { ...prevSnake[0] };

        // Move head based on direction
        switch (directionRef.current) {
          case 'UP':
            head.y -= 1;
            break;
          case 'DOWN':
            head.y += 1;
            break;
          case 'LEFT':
            head.x -= 1;
            break;
          case 'RIGHT':
            head.x += 1;
            break;
        }

        // Check collision with walls
        if (
          head.x < 0 ||
          head.x >= GRID_SIZE ||
          head.y < 0 ||
          head.y >= GRID_SIZE
        ) {
          setGameOver(true);
          gameOverRef.current = true;
          return prevSnake;
        }

        // Check collision with self
        if (prevSnake.some(segment => segment.x === head.x && segment.y === head.y)) {
          setGameOver(true);
          gameOverRef.current = true;
          return prevSnake;
        }

        const newSnake = [head, ...prevSnake];

        // Check if snake ate food
        if (head.x === food.x && head.y === food.y) {
          // Increase score
          setScore(prev => prev + 1);
          
          // Increase speed (up to a minimum)
          setSpeed(prev => Math.max(MIN_SPEED, prev - SPEED_INCREMENT));
          
          // Generate new food
          setFood(generateFood());
        } else {
          // Remove tail if no food was eaten
          newSnake.pop();
        }

        return newSnake;
      });
    };

    const gameInterval = setInterval(moveSnake, speed);
    return () => clearInterval(gameInterval);
  }, [food, gameOver, generateFood, gameStatus, speed]);

  // Update refs when state changes
  useEffect(() => {
    directionRef.current = direction;
  }, [direction]);

  useEffect(() => {
    gameOverRef.current = gameOver;
  }, [gameOver]);

  useEffect(() => {
    gameStatusRef.current = gameStatus;
  }, [gameStatus]);

  // Handle theme toggle
  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  // Reset game
  const resetGame = () => {
    setSnake([{ x: 10, y: 10 }]);
    setDirection('RIGHT');
    directionRef.current = 'RIGHT';
    setGameOver(false);
    gameOverRef.current = false;
    setGameStatus('playing'); // Game starts playing after reset
    gameStatusRef.current = 'playing';
    setScore(0);
    setSpeed(INITIAL_SPEED);
    const initialFood = generateFood();  // Generate new food at reset
    setFood(initialFood);
  };

  // Start game function
  const startGame = () => {
    setGameStatus('playing');
    gameStatusRef.current = 'playing';
  };

  // Handle touch controls
  const handleDirectionChange = (newDirection: Direction) => {
    if (gameStatus !== 'playing' || gameOver) return;

    switch (newDirection) {
      case 'UP':
        if (directionRef.current !== 'DOWN') {
          setDirection('UP');
          directionRef.current = 'UP';
        }
        break;
      case 'DOWN':
        if (directionRef.current !== 'UP') {
          setDirection('DOWN');
          directionRef.current = 'DOWN';
        }
        break;
      case 'LEFT':
        if (directionRef.current !== 'RIGHT') {
          setDirection('LEFT');
          directionRef.current = 'LEFT';
        }
        break;
      case 'RIGHT':
        if (directionRef.current !== 'LEFT') {
          setDirection('RIGHT');
          directionRef.current = 'RIGHT';
        }
        break;
    }
  };

  // Prevent scrolling on touch devices
  useEffect(() => {
    const handleTouchMove = (e: TouchEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest('.game-container')) {
        e.preventDefault();
      }
    };

    document.addEventListener('touchmove', handleTouchMove, { passive: false });
    return () => document.removeEventListener('touchmove', handleTouchMove);
  }, []);

  // Show StartScreen when in initial state
  if (gameStatus === 'initial') {
    return <StartScreen onStart={startGame} theme={theme} />;
  }

  return (
    <div className={`min-h-screen flex flex-col items-center justify-center p-4 transition-colors duration-300 ${
      theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-900'
    }`}>
      <div className="w-full max-w-2xl flex flex-col items-center">
        <div className="w-full flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">Snake Game</h1>
          <button 
            onClick={toggleTheme}
            className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
              theme === 'dark' 
                ? 'bg-gray-700 hover:bg-gray-600' 
                : 'bg-gray-300 hover:bg-gray-400'
            }`}
          >
            {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
          </button>
        </div>

        <div className="w-full flex justify-between items-center mb-4">
          <div className="text-xl font-semibold">
            Score: <span className="font-mono">{score}</span>
          </div>
          <div className="text-xl font-semibold">
            Speed: <span className="font-mono">{Math.round((INITIAL_SPEED - speed + MIN_SPEED) / SPEED_INCREMENT)}</span>
          </div>
        </div>

        <div className={`relative game-container border-4 rounded-lg overflow-hidden ${
          theme === 'dark' ? 'border-gray-700' : 'border-gray-300'
        }`}
        style={{ 
          width: GRID_SIZE * CELL_SIZE, 
          height: GRID_SIZE * CELL_SIZE,
        }}>
          <canvas
            ref={canvasRef}
            width={GRID_SIZE * CELL_SIZE}
            height={GRID_SIZE * CELL_SIZE}
            className="absolute inset-0"
            style={{ backgroundColor: theme === 'dark' ? '#1f2937' : '#f3f4f6' }}
          />
          
          {/* Pause overlay */}
          {!gameOver && gameStatus === 'paused' && (
            <div 
              className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 rounded-lg"
              style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
            >
              <div className="text-3xl font-bold text-white">PAUSED</div>
            </div>
          )}
        </div>

        {gameOver && (
          <div className="mt-4 text-center">
            <div className="text-2xl font-bold text-red-500 mb-2">Game Over!</div>
            <button
              onClick={resetGame}
              className={`px-6 py-3 rounded-lg font-bold text-lg ${
                theme === 'dark' 
                  ? 'bg-blue-600 hover:bg-blue-500' 
                  : 'bg-blue-500 hover:bg-blue-400'
              } text-white transition-colors`}
            >
              Play Again
            </button>
          </div>
        )}

        {!gameOver && (
          <button
            onClick={() => {
              if (gameStatus === 'playing') {
                setGameStatus('paused');
                gameStatusRef.current = 'paused';
              } else if (gameStatus === 'paused') {
                setGameStatus('playing');
                gameStatusRef.current = 'playing';
              }
            }}
            className={`mt-4 px-6 py-3 rounded-lg font-bold ${
              gameStatus === 'paused' 
                ? (theme === 'dark' ? 'bg-green-600 hover:bg-green-500' : 'bg-green-500 hover:bg-green-400')
                : (theme === 'dark' ? 'bg-yellow-600 hover:bg-yellow-500' : 'bg-yellow-500 hover:bg-yellow-400')
            } text-white transition-colors`}
          >
            {gameStatus === 'paused' ? 'Resume' : 'Pause'}
          </button>
        )}

        <div className="mt-8 w-full">
          <div className="grid grid-cols-3 gap-3 max-w-[300px] mx-auto">
            <div></div>
            <button
              className={`p-4 rounded-lg font-bold ${
                theme === 'dark' 
                  ? 'bg-gray-700 hover:bg-gray-600 text-white' 
                  : 'bg-gray-300 hover:bg-gray-400 text-black'
              }`}
              onTouchStart={() => handleDirectionChange('UP')}
              onClick={() => handleDirectionChange('UP')}
            >
              ↑
            </button>
            <div></div>
            
            <button
              className={`p-4 rounded-lg font-bold ${
                theme === 'dark' 
                  ? 'bg-gray-700 hover:bg-gray-600 text-white' 
                  : 'bg-gray-300 hover:bg-gray-400 text-black'
              }`}
              onTouchStart={() => handleDirectionChange('LEFT')}
              onClick={() => handleDirectionChange('LEFT')}
            >
              ←
            </button>
            <button
              className={`p-4 rounded-lg font-bold ${
                theme === 'dark' 
                  ? 'bg-gray-700 hover:bg-gray-600 text-white' 
                  : 'bg-gray-300 hover:bg-gray-400 text-black'
              }`}
              onTouchStart={() => handleDirectionChange('DOWN')}
              onClick={() => handleDirectionChange('DOWN')}
            >
              ↓
            </button>
            <button
              className={`p-4 rounded-lg font-bold ${
                theme === 'dark' 
                  ? 'bg-gray-700 hover:bg-gray-600 text-white' 
                  : 'bg-gray-300 hover:bg-gray-400 text-black'
              }`}
              onTouchStart={() => handleDirectionChange('RIGHT')}
              onClick={() => handleDirectionChange('RIGHT')}
            >
              →
            </button>
          </div>
        </div>

        <div className="mt-8 text-center text-sm opacity-75">
          <p>Use WASD or Arrow Keys to control the snake</p>
          <p>Press Space to pause/resume the game</p>
        </div>
      </div>
    </div>
  );
}