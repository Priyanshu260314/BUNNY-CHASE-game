import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Heart, Play, RotateCcw, Rabbit, Pause, PlayCircle, Home, Settings2, Palette, User, ListOrdered } from 'lucide-react';
import GameCanvas from './components/GameCanvas';
import { GameState, Difficulty, BunnyBreed, BunnyColor, HighScore } from './types';
import { BUNNY_BREEDS, BUNNY_COLORS } from './constants';

export default function App() {
  const [gameState, setGameState] = useState<GameState>('START');
  const [difficulty, setDifficulty] = useState<Difficulty>('MEDIUM');
  const [selectedBreed, setSelectedBreed] = useState<BunnyBreed>(BUNNY_BREEDS[0]);
  const [selectedColor, setSelectedColor] = useState<BunnyColor>(BUNNY_COLORS[0]);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [playerName, setPlayerName] = useState(() => localStorage.getItem('bunny_player_name') || '');
  const [leaderboard, setLeaderboard] = useState<HighScore[]>(() => {
    const saved = localStorage.getItem('bunny_leaderboard');
    return saved ? JSON.parse(saved) : [];
  });

  const highScore = leaderboard.length > 0 ? Math.max(...leaderboard.map(h => h.score)) : 0;

  useEffect(() => {
    localStorage.setItem('bunny_player_name', playerName);
  }, [playerName]);

  const handleGameOver = (finalScore: number) => {
    const newEntry: HighScore = {
      name: playerName || 'Anonymous',
      score: finalScore,
      date: new Date().toLocaleDateString()
    };
    const newLeaderboard = [...leaderboard, newEntry]
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
    setLeaderboard(newLeaderboard);
    localStorage.setItem('bunny_leaderboard', JSON.stringify(newLeaderboard));
    setGameState('GAMEOVER');
  };

  const startReadySequence = () => {
    if (!playerName.trim()) {
      alert('Please enter your name to start!');
      return;
    }
    setScore(0);
    setLives(3);
    setGameState('READY');
  };

  const startGame = () => {
    setGameState('PLAYING');
  };

  const goToHome = () => {
    setGameState('START');
  };

  const togglePause = () => {
    if (gameState === 'PLAYING') {
      setGameState('PAUSED');
    } else if (gameState === 'PAUSED') {
      setGameState('PLAYING');
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white font-sans selection:bg-emerald-500/30">
      {/* Header UI */}
      <div className="fixed top-0 left-0 right-0 p-4 flex justify-between items-center z-10 pointer-events-none">
        <div className="flex gap-4 items-center">
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-black/60 backdrop-blur-md border border-white/10 px-3 py-1.5 rounded-xl flex items-center gap-2"
          >
            <Trophy className="w-4 h-4 text-yellow-400" />
            <div className="flex flex-col">
              <span className="text-[8px] uppercase tracking-wider text-zinc-400 font-bold">Score</span>
              <span className="text-lg font-mono font-bold leading-none">{score}</span>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-black/60 backdrop-blur-md border border-white/10 px-3 py-1.5 rounded-xl flex items-center gap-2"
          >
            <div className="flex gap-1">
              {[...Array(3)].map((_, i) => (
                <Heart 
                  key={i} 
                  className={`w-4 h-4 transition-colors duration-300 ${i < lives ? 'text-red-500 fill-red-500' : 'text-zinc-700'}`} 
                />
              ))}
            </div>
          </motion.div>

          {gameState === 'PLAYING' && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              onClick={togglePause}
              className="bg-black/60 backdrop-blur-md border border-white/10 p-2 rounded-xl pointer-events-auto hover:bg-white/10 transition-colors"
            >
              <Pause className="w-4 h-4" />
            </motion.button>
          )}
        </div>

        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-black/60 backdrop-blur-md border border-white/10 px-3 py-1.5 rounded-xl flex items-center gap-2"
        >
          <div className="flex flex-col items-end">
            <span className="text-[8px] uppercase tracking-wider text-zinc-400 font-bold">Best</span>
            <span className="text-lg font-mono font-bold leading-none">{highScore}</span>
          </div>
        </motion.div>
      </div>

      {/* Main Game Area */}
      <main className="h-screen flex items-center justify-center p-4">
        <GameCanvas 
          gameState={gameState}
          difficulty={difficulty}
          selectedBreed={selectedBreed}
          selectedColor={selectedColor}
          onGameOver={handleGameOver}
          onScoreUpdate={setScore}
          onLivesUpdate={setLives}
          onReadyComplete={startGame}
        />

        {/* Overlays */}
        <AnimatePresence>
          {gameState === 'START' && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="absolute inset-0 z-20 flex items-center justify-center bg-black/70 backdrop-blur-sm overflow-y-auto py-8"
            >
              <div className="text-center max-w-3xl w-full p-6 bg-zinc-900 border border-white/10 rounded-[24px] shadow-2xl mx-4">
                <div className="flex justify-between items-start mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-emerald-500/20 rounded-full flex items-center justify-center">
                      <Rabbit className="w-6 h-6 text-emerald-400" />
                    </div>
                    <div className="text-left">
                      <h1 className="text-2xl font-bold tracking-tight">Bunny Chase</h1>
                      <p className="text-xs text-zinc-500">Collect carrots, avoid foxes!</p>
                    </div>
                  </div>
                  
                  <div className="bg-black/40 p-3 rounded-xl border border-white/5 text-left min-w-[160px]">
                    <div className="flex items-center gap-2 mb-2 text-yellow-400">
                      <ListOrdered className="w-3 h-3" />
                      <span className="text-[10px] font-bold uppercase tracking-widest">Top Scores</span>
                    </div>
                    <div className="space-y-1">
                      {leaderboard.length > 0 ? leaderboard.map((h, i) => (
                        <div key={i} className="flex justify-between text-[10px] font-mono">
                          <span className="text-zinc-400 truncate max-w-[80px]">{h.name}</span>
                          <span className="text-emerald-400">{h.score}</span>
                        </div>
                      )) : <p className="text-[10px] text-zinc-600 italic">No scores yet</p>}
                    </div>
                  </div>
                </div>

                <div className="mb-6">
                  <div className="relative max-w-xs mx-auto">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                    <input 
                      type="text" 
                      placeholder="Enter Player Name" 
                      value={playerName}
                      onChange={(e) => setPlayerName(e.target.value.slice(0, 12))}
                      className="w-full bg-black/40 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:border-emerald-500/50 transition-colors"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 text-left">
                  {/* Breed Selection */}
                  <div className="bg-black/20 p-4 rounded-xl border border-white/5">
                    <div className="flex items-center gap-2 mb-3 text-emerald-400">
                      <Settings2 className="w-3 h-3" />
                      <span className="text-[10px] font-bold uppercase tracking-widest">Bunny Breed</span>
                    </div>
                    <div className="grid grid-cols-1 gap-2">
                      {BUNNY_BREEDS.map((b) => (
                        <button
                          key={b.id}
                          onClick={() => setSelectedBreed(b)}
                          className={`p-2 rounded-lg text-xs font-medium transition-all text-left flex items-center gap-3 border ${
                            selectedBreed.id === b.id 
                              ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' 
                              : 'bg-zinc-800/50 border-transparent text-zinc-400 hover:bg-zinc-800'
                          }`}
                        >
                          <img src={b.image} alt={b.name} className="w-8 h-8 rounded-md object-cover" referrerPolicy="no-referrer" />
                          <span className="flex-1">{b.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Color Selection */}
                  <div className="bg-black/20 p-4 rounded-xl border border-white/5">
                    <div className="flex items-center gap-2 mb-3 text-emerald-400">
                      <Palette className="w-3 h-3" />
                      <span className="text-[10px] font-bold uppercase tracking-widest">Coat Color</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {BUNNY_COLORS.map((c) => (
                        <button
                          key={c.id}
                          onClick={() => setSelectedColor(c)}
                          className={`p-2 rounded-lg text-xs font-medium transition-all flex items-center gap-2 border ${
                            selectedColor.id === c.id 
                              ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' 
                              : 'bg-zinc-800/50 border-transparent text-zinc-400 hover:bg-zinc-800'
                          }`}
                        >
                          <div className="w-3 h-3 rounded-full border border-black/20 shrink-0" style={{ backgroundColor: c.primary }} />
                          <span className="truncate">{c.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mb-6">
                  <div className="flex gap-2 justify-center">
                    {(['EASY', 'MEDIUM', 'HARD'] as Difficulty[]).map((d) => (
                      <button
                        key={d}
                        onClick={() => setDifficulty(d)}
                        className={`px-4 py-1.5 rounded-lg text-[10px] font-bold transition-all border ${
                          difficulty === d 
                            ? 'bg-emerald-500 border-emerald-500 text-black' 
                            : 'bg-zinc-800 border-transparent text-zinc-400 hover:bg-zinc-700'
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>

                <button 
                  onClick={startReadySequence}
                  className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-black font-bold rounded-xl transition-all active:scale-95 flex items-center justify-center gap-2 group text-sm"
                >
                  <Play className="w-4 h-4 fill-current" />
                  START GAME
                </button>
              </div>
            </motion.div>
          )}

          {gameState === 'PAUSED' && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-20 flex items-center justify-center bg-black/40 backdrop-blur-sm"
            >
              <div className="text-center p-6 bg-zinc-900 border border-white/10 rounded-[24px] shadow-2xl">
                <h2 className="text-xl font-bold mb-4">Paused</h2>
                <div className="flex flex-col gap-2">
                  <button 
                    onClick={togglePause}
                    className="w-40 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black font-bold rounded-xl transition-all active:scale-95 flex items-center justify-center gap-2 mx-auto text-sm"
                  >
                    <PlayCircle className="w-4 h-4" />
                    RESUME
                  </button>
                  <button 
                    onClick={startReadySequence}
                    className="w-40 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white font-bold rounded-xl transition-all active:scale-95 flex items-center justify-center gap-2 mx-auto text-sm"
                  >
                    <RotateCcw className="w-4 h-4" />
                    RESTART
                  </button>
                  <button 
                    onClick={goToHome}
                    className="w-40 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white font-bold rounded-xl transition-all active:scale-95 flex items-center justify-center gap-2 mx-auto text-sm"
                  >
                    <Home className="w-4 h-4" />
                    HOME
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {gameState === 'GAMEOVER' && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="absolute inset-0 z-20 flex items-center justify-center bg-black/80 backdrop-blur-md"
            >
              <div className="text-center p-8 bg-zinc-900 border border-white/20 rounded-[32px] shadow-2xl mx-4">
                <h2 className="text-4xl font-bold mb-1 text-red-500">GAME OVER</h2>
                <p className="text-sm text-zinc-400 mb-6">{playerName}, the bunny needs more carrots!</p>
                
                <div className="flex justify-center gap-8 mb-8">
                  <div className="text-center">
                    <p className="text-[8px] uppercase tracking-widest text-zinc-500 font-bold mb-1">Score</p>
                    <p className="text-3xl font-mono font-bold">{score}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-[8px] uppercase tracking-widest text-zinc-500 font-bold mb-1">Best</p>
                    <p className="text-3xl font-mono font-bold text-yellow-500">{highScore}</p>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <button 
                    onClick={startReadySequence}
                    className="px-6 py-3 bg-white hover:bg-zinc-200 text-black font-bold rounded-xl transition-all active:scale-95 flex items-center justify-center gap-2 mx-auto w-full text-sm"
                  >
                    <RotateCcw className="w-4 h-4" />
                    RESTART
                  </button>
                  <button 
                    onClick={goToHome}
                    className="px-6 py-3 bg-zinc-800 hover:bg-zinc-700 text-white font-bold rounded-xl transition-all active:scale-95 flex items-center justify-center gap-2 mx-auto w-full text-sm"
                  >
                    <Home className="w-4 h-4" />
                    HOME
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Controls Help */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 text-[8px] uppercase tracking-[0.2em] text-zinc-600 font-bold pointer-events-none">
        Arrows / WASD to Move • Space to Jump • Double Jump Enabled
      </div>
    </div>
  );
}
