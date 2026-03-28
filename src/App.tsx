/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { motion, AnimatePresence, useSpring, useTransform } from 'motion/react';
import { 
  Waves, 
  Wind, 
  Leaf, 
  RotateCcw, 
  ChevronRight, 
  Trophy, 
  Zap, 
  Info,
  Lightbulb,
  Eye,
  EyeOff,
  Star,
  ArrowRight
} from 'lucide-react';

// --- Types ---

interface StoneData {
  id: number;
  height: number;
  x: number; // Percentage across the screen
}

interface LevelData {
  id: number;
  name: string;
  stones: StoneData[];
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Advanced';
}

// --- Level Generation Helper ---

const createLevel = (id: number, name: string, heights: number[], difficulty: LevelData['difficulty']): LevelData => ({
  id,
  name,
  difficulty,
  stones: heights.map((h, i) => ({
    id: i,
    height: h,
    x: (i / (heights.length - 1)) * 90 + 5 // Distributed from 5% to 95%
  }))
});

// --- Constants & Levels ---

const LEVELS: LevelData[] = [
  createLevel(1, "The Greedy Trap", [10, 30, 40, 50, 20], 'Easy'), // Greedy: 70, Opt: 50
  createLevel(2, "The High Road", [10, 60, 70, 120, 30, 130, 40], 'Easy'),
  createLevel(3, "The Valley of Doubt", [10, 80, 20, 90, 30, 100, 10, 110, 20], 'Medium'),
  createLevel(4, "The Sawtooth Ridge", [10, 100, 20, 110, 30, 120, 40, 130, 50, 140, 10], 'Medium'),
  createLevel(5, "The False Summit", [10, 50, 60, 150, 70, 160, 80, 170, 20], 'Hard'),
  createLevel(6, "The Misty Steps", [10, 20, 100, 30, 40, 110, 50, 60, 120, 10], 'Hard'),
  createLevel(7, "The Great Descent", [150, 140, 10, 130, 120, 20, 110, 100, 30], 'Medium'),
  createLevel(8, "The Paradox", [10, 100, 110, 20, 120, 130, 30, 140, 150, 40], 'Hard'),
  createLevel(9, "The Echoing Chasm", [10, 150, 20, 140, 30, 130, 40, 120, 50, 110, 10], 'Hard'),
  createLevel(10, "The Spiral", [10, 20, 30, 150, 40, 50, 60, 160, 70, 80, 90, 170, 10], 'Hard'),
  createLevel(11, "The Broken Bridge", [10, 100, 10, 110, 20, 120, 30, 130, 40, 140, 50, 150, 10], 'Advanced'),
  createLevel(12, "The Mirror's Edge", [10, 180, 180, 20, 20, 190, 190, 30, 30, 200, 200, 10], 'Advanced'),
  createLevel(13, "The Labyrinth", [10, 50, 100, 150, 10, 50, 100, 150, 10, 50, 100, 150, 10], 'Advanced'),
  createLevel(14, "The Sky Cascade", [10, 200, 20, 190, 30, 180, 40, 170, 50, 160, 60, 150, 70, 140, 10], 'Advanced'),
  createLevel(15, "The Ultimate Journey", [10, 100, 200, 50, 150, 10, 120, 30, 180, 60, 140, 90, 110, 40, 170, 10], 'Advanced'),
];

// --- DP Logic ---

const calculateOptimalPath = (stones: StoneData[]) => {
  const n = stones.length;
  const dp = new Array(n).fill(Infinity);
  const parent = new Array(n).fill(-1);

  dp[0] = 0;

  for (let i = 0; i < n; i++) {
    if (i + 1 < n) {
      const cost = dp[i] + Math.abs(stones[i].height - stones[i + 1].height);
      if (cost < dp[i + 1]) {
        dp[i + 1] = cost;
        parent[i + 1] = i;
      }
    }
    if (i + 2 < n) {
      const cost = dp[i] + Math.abs(stones[i].height - stones[i + 2].height);
      if (cost < dp[i + 2]) {
        dp[i + 2] = cost;
        parent[i + 2] = i;
      }
    }
  }

  const path = [];
  let curr = n - 1;
  while (curr !== -1) {
    path.push(curr);
    curr = parent[curr];
  }
  return {
    minEnergy: dp[n - 1],
    path: path.reverse()
  };
};

// --- Components ---

const AnimatedNumber = ({ value }: { value: number }) => {
  const spring = useSpring(value, { stiffness: 100, damping: 30 });
  const display = useTransform(spring, (latest) => Math.floor(latest));

  useEffect(() => {
    spring.set(value);
  }, [value, spring]);

  return <motion.span>{display}</motion.span>;
};

const Frog = ({ x, y, isJumping }: { x: number; y: number; isJumping: boolean }) => (
  <motion.div
    className="absolute z-20 pointer-events-none"
    animate={{ 
      left: `${x}%`, 
      bottom: `${y}px`,
      scale: isJumping ? [1, 1.2, 1] : [1, 1.05, 1],
    }}
    transition={{ 
      left: { type: "spring", stiffness: 100, damping: 15 },
      bottom: { type: "spring", stiffness: 100, damping: 15 },
      scale: isJumping 
        ? { duration: 0.6, times: [0, 0.5, 1] } 
        : { duration: 2, repeat: Infinity, ease: "easeInOut" }
    }}
    style={{ transform: 'translateX(-50%)' }}
  >
    <div className="relative w-12 h-12 flex items-center justify-center">
      <div className="w-10 h-8 bg-emerald-500 rounded-full relative shadow-lg border-2 border-emerald-600">
        <div className="absolute -top-1 left-1 w-4 h-4 bg-white rounded-full border border-emerald-700 flex items-center justify-center">
          <div className="w-2 h-2 bg-black rounded-full" />
        </div>
        <div className="absolute -top-1 right-1 w-4 h-4 bg-white rounded-full border border-emerald-700 flex items-center justify-center">
          <div className="w-2 h-2 bg-black rounded-full" />
        </div>
        <div className="absolute top-3 left-1 w-2 h-1 bg-rose-300 rounded-full opacity-50" />
        <div className="absolute top-3 right-1 w-2 h-1 bg-rose-300 rounded-full opacity-50" />
      </div>
      <div className="absolute -bottom-1 -left-1 w-4 h-4 bg-emerald-600 rounded-full" />
      <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-600 rounded-full" />
    </div>
  </motion.div>
);

interface StoneProps {
  stone: StoneData;
  isActive: boolean;
  isReachable: boolean;
  isOptimal: boolean;
  showOptimal: boolean;
  potentialCost: number | null;
  onClick: () => void;
}

const Stone = ({ 
  stone, 
  isActive, 
  isReachable, 
  isOptimal, 
  showOptimal,
  potentialCost,
  onClick 
}: StoneProps) => (
  <motion.div
    className={`absolute bottom-0 cursor-pointer group`}
    style={{ left: `${stone.x}%`, transform: 'translateX(-50%)' }}
    onClick={onClick}
    whileHover={isReachable ? { scale: 1.05 } : {}}
    whileTap={isReachable ? { scale: 0.95 } : {}}
  >
    <div className="relative flex flex-col items-center">
      {/* Energy Cost Preview on Hover */}
      <AnimatePresence>
        {isReachable && potentialCost !== null && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute -top-12 bg-emerald-500 text-white text-[10px] font-bold px-2 py-1 rounded-full shadow-lg z-30 whitespace-nowrap"
          >
            Cost: {potentialCost}
          </motion.div>
        )}
      </AnimatePresence>

      <div 
        className="w-1 bg-slate-200/20 absolute bottom-full mb-2" 
        style={{ height: `${stone.height * 2}px` }} 
      />
      
      <div 
        className={`
          w-16 sm:w-20 h-10 sm:h-12 rounded-[40%] shadow-2xl transition-all duration-500
          ${isActive ? 'bg-slate-700 scale-110' : 'bg-slate-400'}
          ${isReachable ? 'ring-4 ring-emerald-400/30' : ''}
          ${showOptimal && isOptimal ? 'ring-4 ring-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.5)]' : ''}
          group-hover:bg-slate-500
        `}
        style={{ 
          marginBottom: `${stone.height * 2}px`,
          boxShadow: 'inset 0 4px 6px rgba(255,255,255,0.2), 0 10px 15px rgba(0,0,0,0.1)'
        }}
      >
        <div className="w-full h-full flex items-center justify-center text-xs sm:text-sm font-mono font-bold text-white drop-shadow-md">
          {stone.height}
        </div>
      </div>

      <div className="w-20 sm:w-24 h-4 bg-sky-400/10 rounded-full blur-sm -mt-2 animate-pulse" />
    </div>
  </motion.div>
);

// --- Main App ---

export default function App() {
  const [currentLevelIdx, setCurrentLevelIdx] = useState(0);
  const [currentStoneIdx, setCurrentStoneIdx] = useState(0);
  const [energyUsed, setEnergyUsed] = useState(0);
  const [history, setHistory] = useState<number[]>([0]);
  const [isJumping, setIsJumping] = useState(false);
  const [showOptimal, setShowOptimal] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [lastJumpCost, setLastJumpCost] = useState<number | null>(null);
  const [hoveredStoneIdx, setHoveredStoneIdx] = useState<number | null>(null);

  const level = LEVELS[currentLevelIdx];
  const optimal = useMemo(() => calculateOptimalPath(level.stones), [level]);

  const handleStoneClick = (targetIdx: number) => {
    if (isJumping || isComplete) return;

    const diff = targetIdx - currentStoneIdx;
    if (diff === 1 || diff === 2) {
      const cost = Math.abs(level.stones[currentStoneIdx].height - level.stones[targetIdx].height);
      
      setIsJumping(true);
      setLastJumpCost(cost);
      
      setTimeout(() => {
        setCurrentStoneIdx(targetIdx);
        setEnergyUsed(prev => prev + cost);
        setHistory(prev => [...prev, targetIdx]);
        setIsJumping(false);
        
        if (targetIdx === level.stones.length - 1) {
          setIsComplete(true);
        }
      }, 600);
    }
  };

  const resetLevel = () => {
    setCurrentStoneIdx(0);
    setEnergyUsed(0);
    setHistory([0]);
    setIsComplete(false);
    setShowOptimal(false);
    setLastJumpCost(null);
  };

  const nextLevel = () => {
    if (currentLevelIdx < LEVELS.length - 1) {
      setCurrentLevelIdx(prev => prev + 1);
      resetLevel();
    }
  };

  const currentStone = level.stones[currentStoneIdx];

  return (
    <div className="min-h-screen bg-[#f0f9ff] overflow-hidden font-sans text-slate-900 selection:bg-emerald-100">
      {/* Nature Background */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-sky-100 to-transparent opacity-50" />
        <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-emerald-50 to-transparent opacity-30" />
        
        {[...Array(15)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute text-emerald-200/40"
            initial={{ x: Math.random() * 100 + '%', y: '110%' }}
            animate={{ 
              y: '-10%', 
              x: (Math.random() * 100 - 10) + '%',
              rotate: 360 
            }}
            transition={{ 
              duration: 15 + Math.random() * 10, 
              repeat: Infinity, 
              ease: "linear",
              delay: i * 2
            }}
          >
            <Leaf size={16 + Math.random() * 24} />
          </motion.div>
        ))}
      </div>

      {/* HUD: Top Bar */}
      <header className="fixed top-0 left-0 w-full p-4 sm:p-6 flex flex-col sm:flex-row justify-between items-center sm:items-start z-50 gap-4">
        <div className="flex flex-col items-center sm:items-start gap-1">
          <motion.h1 
            className="text-xl sm:text-2xl font-bold tracking-tight text-slate-800 flex items-center gap-2"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Wind className="text-emerald-500" />
            Frog Jump
          </motion.h1>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-medium">{level.name}</span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-tighter ${
              level.difficulty === 'Easy' ? 'bg-emerald-100 text-emerald-600' :
              level.difficulty === 'Medium' ? 'bg-sky-100 text-sky-600' :
              level.difficulty === 'Hard' ? 'bg-amber-100 text-amber-600' :
              'bg-rose-100 text-rose-600'
            }`}>
              {level.difficulty}
            </span>
          </div>
        </div>

        <div className="flex gap-3 sm:gap-4 items-center">
          {/* Level Selector */}
          <div className="flex bg-white/80 backdrop-blur-md rounded-2xl shadow-sm border border-slate-200 p-1 overflow-x-auto max-w-[200px] sm:max-w-none no-scrollbar">
            {LEVELS.map((l, idx) => (
              <button
                key={l.id}
                onClick={() => {
                  setCurrentLevelIdx(idx);
                  resetLevel();
                }}
                className={`flex-shrink-0 w-8 h-8 rounded-xl text-[10px] font-bold transition-all ${
                  currentLevelIdx === idx 
                    ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-200' 
                    : 'text-slate-400 hover:bg-slate-100'
                }`}
              >
                {l.id}
              </button>
            ))}
          </div>

          <div className="bg-white/80 backdrop-blur-md px-3 sm:px-4 py-2 rounded-2xl shadow-sm border border-slate-200 flex items-center gap-3">
            <div className="flex flex-col items-end">
              <span className="text-[8px] sm:text-[10px] uppercase tracking-widest text-slate-400 font-bold">Energy</span>
              <span className="text-lg sm:text-xl font-mono font-bold text-emerald-600">
                <AnimatedNumber value={energyUsed} />
              </span>
            </div>
            <div className="w-px h-8 bg-slate-200" />
            <div className="flex flex-col items-end">
              <span className="text-[8px] sm:text-[10px] uppercase tracking-widest text-slate-400 font-bold">Optimal</span>
              <span className="text-lg sm:text-xl font-mono font-bold text-slate-400">{optimal.minEnergy}</span>
            </div>
          </div>

          <button 
            onClick={resetLevel}
            className="p-2 sm:p-3 bg-white/80 backdrop-blur-md rounded-2xl shadow-sm border border-slate-200 hover:bg-white transition-colors text-slate-600"
            title="Reset Level"
          >
            <RotateCcw size={18} />
          </button>
        </div>
      </header>

      {/* Main Game Area */}
      <main className="relative w-full h-screen flex flex-col justify-end pb-24 sm:pb-32 px-4 sm:px-12 z-10">
        <div className="absolute bottom-0 left-0 w-full h-40 sm:h-48 bg-sky-400/20 backdrop-blur-[2px] z-0">
          <div className="absolute inset-0 opacity-30">
            <Waves className="w-full h-full text-sky-300 animate-pulse" />
          </div>
        </div>

        <div className="relative w-full h-[60vh] sm:h-96 max-w-6xl mx-auto">
          {/* Path Connections */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none overflow-visible">
            {history.length > 1 && history.map((stoneIdx, i) => {
              if (i === 0) return null;
              const prevStone = level.stones[history[i-1]];
              const currStone = level.stones[stoneIdx];
              return (
                <motion.line
                  key={`path-${i}`}
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.3 }}
                  x1={`${prevStone.x}%`}
                  y1={`${384 - (prevStone.height * 2 + 24)}`}
                  x2={`${currStone.x}%`}
                  y2={`${384 - (currStone.height * 2 + 24)}`}
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeDasharray="8 8"
                  className="text-emerald-500"
                />
              );
            })}
          </svg>

          {/* Stones */}
          {level.stones.map((stone, idx) => {
            const isReachable = !isComplete && !isJumping && (idx === currentStoneIdx + 1 || idx === currentStoneIdx + 2);
            const potentialCost = isReachable ? Math.abs(level.stones[currentStoneIdx].height - stone.height) : null;

            return (
              <div 
                key={stone.id}
                onMouseEnter={() => isReachable && setHoveredStoneIdx(idx)}
                onMouseLeave={() => setHoveredStoneIdx(null)}
              >
                <Stone
                  stone={stone}
                  isActive={currentStoneIdx === idx}
                  isReachable={isReachable}
                  isOptimal={optimal.path.includes(idx)}
                  showOptimal={showOptimal}
                  potentialCost={hoveredStoneIdx === idx ? potentialCost : null}
                  onClick={() => handleStoneClick(idx)}
                />
              </div>
            );
          })}

          <Frog 
            x={currentStone.x} 
            y={currentStone.height * 2 + 24} 
            isJumping={isJumping} 
          />

          <AnimatePresence>
            {isJumping && lastJumpCost !== null && (
              <motion.div
                initial={{ opacity: 0, y: 0, scale: 0.5 }}
                animate={{ opacity: 1, y: -60, scale: 1 }}
                exit={{ opacity: 0 }}
                className="absolute z-30 font-mono font-bold text-xl sm:text-2xl text-emerald-600"
                style={{ left: `${currentStone.x}%`, bottom: `${currentStone.height * 2 + 80}px`, transform: 'translateX(-50%)' }}
              >
                +{lastJumpCost}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Footer */}
      <footer className="fixed bottom-0 left-0 w-full p-4 sm:p-8 flex justify-center items-center gap-4 sm:gap-6 z-50">
        <div className="flex bg-white/90 backdrop-blur-xl p-1.5 sm:p-2 rounded-3xl shadow-2xl border border-white/50 items-center gap-1 sm:gap-2">
          <button
            onClick={() => setShowOptimal(!showOptimal)}
            className={`flex items-center gap-2 px-4 sm:px-6 py-2 sm:py-3 rounded-2xl text-xs sm:text-sm font-semibold transition-all duration-300 ${
              showOptimal 
                ? 'bg-amber-100 text-amber-700' 
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {showOptimal ? <EyeOff size={16} /> : <Eye size={16} />}
            <span className="hidden xs:inline">{showOptimal ? "Hide Optimal" : "Show Optimal"}</span>
          </button>

          <div className="w-px h-8 bg-slate-200 mx-1 sm:mx-2" />

          <div className="px-2 sm:px-4 text-[10px] sm:text-xs text-slate-400 font-medium flex items-center gap-2">
            <Info size={14} />
            <span className="hidden sm:inline">Jump to next or skip one stone.</span>
            <span className="sm:hidden">Jump 1 or 2 stones.</span>
          </div>
        </div>
      </footer>

      {/* Overlays */}
      <AnimatePresence>
        {isComplete && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-md p-4 sm:p-6"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white rounded-[32px] sm:rounded-[40px] p-8 sm:p-12 max-w-md w-full shadow-2xl text-center flex flex-col items-center gap-4 sm:gap-6"
            >
              <div className="w-20 h-20 sm:w-24 sm:h-24 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 mb-2">
                <Trophy size={40} />
              </div>
              
              <div className="space-y-1 sm:space-y-2">
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-800">Level Complete!</h2>
                <p className="text-sm sm:text-base text-slate-500">You used {energyUsed} energy.</p>
              </div>

              <div className="w-full grid grid-cols-2 gap-3 sm:gap-4">
                <div className="bg-slate-50 p-3 sm:p-4 rounded-2xl sm:rounded-3xl border border-slate-100">
                  <p className="text-[8px] sm:text-[10px] uppercase tracking-widest text-slate-400 font-bold mb-1">Your Path</p>
                  <p className="text-xl sm:text-2xl font-mono font-bold text-slate-700">{energyUsed}</p>
                </div>
                <div className="bg-emerald-50 p-3 sm:p-4 rounded-2xl sm:rounded-3xl border border-emerald-100">
                  <p className="text-[8px] sm:text-[10px] uppercase tracking-widest text-emerald-400 font-bold mb-1">Optimal</p>
                  <p className="text-xl sm:text-2xl font-mono font-bold text-emerald-600">{optimal.minEnergy}</p>
                </div>
              </div>

              {energyUsed === optimal.minEnergy ? (
                <div className="flex items-center gap-2 text-emerald-600 font-bold bg-emerald-50 px-4 py-2 rounded-full text-xs">
                  <Zap size={14} /> Perfect Efficiency!
                </div>
              ) : (
                <div className="flex items-center gap-2 text-amber-600 font-bold bg-amber-50 px-4 py-2 rounded-full text-xs">
                  <Lightbulb size={14} /> There's a better path.
                </div>
              )}

              <div className="flex w-full gap-3 sm:gap-4 mt-2 sm:mt-4">
                <button 
                  onClick={resetLevel}
                  className="flex-1 py-3 sm:py-4 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl sm:rounded-2xl transition-all text-sm"
                >
                  Retry
                </button>
                <button 
                  onClick={nextLevel}
                  className="flex-1 py-3 sm:py-4 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl sm:rounded-2xl shadow-lg shadow-emerald-200 transition-all flex items-center justify-center gap-2 text-sm"
                >
                  Next <ChevronRight size={18} />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tutorial */}
      <AnimatePresence>
        {currentLevelIdx === 0 && history.length === 1 && !isJumping && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-40 pointer-events-none w-full max-w-xs px-4"
          >
            <div className="bg-white/90 backdrop-blur-md p-6 sm:p-8 rounded-[32px] sm:rounded-[40px] shadow-2xl border border-white/50 text-center space-y-3 sm:space-y-4">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 mx-auto">
                <Info size={24} />
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-slate-800">The Path of Least Energy</h3>
              <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">
                Help the frog reach the end. Each jump costs energy equal to the height difference. 
                <br /><br />
                <span className="font-bold text-emerald-600">Click a stone to jump!</span>
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
