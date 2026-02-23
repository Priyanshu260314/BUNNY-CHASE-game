import React, { useEffect, useRef, useState, useCallback } from 'react';
import { 
  CANVAS_WIDTH, 
  CANVAS_HEIGHT, 
  GRAVITY, 
  JUMP_FORCE, 
  MOVE_SPEED, 
  GROUND_HEIGHT,
  COLORS 
} from '../constants';
import { 
  Bunny, 
  Carrot, 
  Obstacle, 
  Particle, 
  FloatingScore, 
  GameState,
  Difficulty,
  BunnyBreed,
  BunnyColor
} from '../types';
import { DIFFICULTY_SETTINGS, BUNNY_BREEDS, BUNNY_COLORS } from '../constants';

interface GameCanvasProps {
  gameState: GameState;
  difficulty: Difficulty;
  selectedBreed: BunnyBreed;
  selectedColor: BunnyColor;
  onGameOver: (score: number) => void;
  onScoreUpdate: (score: number) => void;
  onLivesUpdate: (lives: number) => void;
  onReadyComplete: () => void;
}

const GameCanvas: React.FC<GameCanvasProps> = ({ 
  gameState, 
  difficulty,
  selectedBreed,
  selectedColor,
  onGameOver, 
  onScoreUpdate, 
  onLivesUpdate,
  onReadyComplete
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(null);
  
  // Game State Refs (to avoid closure issues in the loop)
  const scoreRef = useRef(0);
  const livesRef = useRef(3);
  const bunnyRef = useRef<Bunny>({
    x: 100,
    y: CANVAS_HEIGHT - GROUND_HEIGHT - 40,
    width: 40,
    height: 40,
    vx: 0,
    vy: 0,
    isGrounded: true,
    jumpCount: 0,
    direction: 'right',
    color: COLORS.BUNNY,
    frame: 0
  });
  
  const carrotsRef = useRef<Carrot[]>([]);
  const obstaclesRef = useRef<Obstacle[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const floatingScoresRef = useRef<FloatingScore[]>([]);
  const keysRef = useRef<{ [key: string]: boolean }>({});

  const [readyTimer, setReadyTimer] = useState(3);
  const readyTimerRef = useRef(3);
  const readySequenceRef = useRef(0);

  const resetGame = useCallback(() => {
    scoreRef.current = 0;
    livesRef.current = 3;
    bunnyRef.current = {
      x: 100,
      y: CANVAS_HEIGHT - GROUND_HEIGHT - 40,
      width: 40 * selectedBreed.bodySize,
      height: 40 * selectedBreed.bodySize,
      vx: 0,
      vy: 0,
      isGrounded: true,
      jumpCount: 0,
      direction: 'right',
      color: selectedColor.primary,
      frame: 0
    };
    carrotsRef.current = [];
    obstaclesRef.current = [];
    particlesRef.current = [];
    floatingScoresRef.current = [];
    readyTimerRef.current = 3;
    readySequenceRef.current = 0;
    onScoreUpdate(0);
    onLivesUpdate(3);
  }, [onScoreUpdate, onLivesUpdate, selectedBreed, selectedColor]);

  useEffect(() => {
    if (gameState === 'READY') {
      resetGame();
      const interval = setInterval(() => {
        readyTimerRef.current -= 1;
        setReadyTimer(Math.max(0, Math.ceil(readyTimerRef.current)));
        if (readyTimerRef.current <= 0) {
          clearInterval(interval);
          onReadyComplete();
        }
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [gameState, resetGame, onReadyComplete]);

  const spawnCarrot = () => {
    const type = Math.random() > 0.8 ? 'big' : 'small';
    const carrot: Carrot = {
      id: Math.random().toString(36).substr(2, 9),
      x: CANVAS_WIDTH + 50,
      y: CANVAS_HEIGHT - GROUND_HEIGHT - (type === 'big' ? 40 : 25), // Always on ground
      width: type === 'big' ? 30 : 20,
      height: type === 'big' ? 40 : 25,
      type,
      points: type === 'big' ? 20 : 10,
      color: type === 'big' ? COLORS.CARROT_BIG : COLORS.CARROT_SMALL
    };
    carrotsRef.current.push(carrot);
  };

  const spawnObstacle = () => {
    const type = Math.random() > 0.5 ? 'fox' : 'spike';
    const obstacle: Obstacle = {
      id: Math.random().toString(36).substr(2, 9),
      x: CANVAS_WIDTH + 50,
      y: CANVAS_HEIGHT - GROUND_HEIGHT - (type === 'fox' ? 40 : 20),
      width: type === 'fox' ? 50 : 30,
      height: type === 'fox' ? 40 : 20,
      type,
      vx: type === 'fox' ? -3 - Math.random() * 2 : -4,
      color: type === 'fox' ? COLORS.FOX : COLORS.SPIKE
    };
    obstaclesRef.current.push(obstacle);
  };

  const createParticles = (x: number, y: number, color: string) => {
    for (let i = 0; i < 10; i++) {
      particlesRef.current.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 10,
        vy: (Math.random() - 0.5) * 10,
        life: 1.0,
        color,
        size: Math.random() * 4 + 2
      });
    }
  };

  // Sound System
  const playSound = (frequency: number, type: OscillatorType = 'sine', duration: number = 0.1) => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, audioCtx.currentTime);
      
      gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);

      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      oscillator.start();
      oscillator.stop(audioCtx.currentTime + duration);
    } catch (e) {
      console.warn('Audio not supported or blocked');
    }
  };

  const update = () => {
    if (gameState === 'READY') {
      const bunny = bunnyRef.current;
      // Jump animation during READY
      if (bunny.isGrounded && Math.random() < 0.05) {
        bunny.vy = JUMP_FORCE * 0.8;
        bunny.isGrounded = false;
        playSound(330, 'sine', 0.1);
      }
      bunny.vy += GRAVITY;
      bunny.y += bunny.vy;
      const groundY = CANVAS_HEIGHT - GROUND_HEIGHT - bunny.height;
      if (bunny.y > groundY) {
        bunny.y = groundY;
        bunny.vy = 0;
        bunny.isGrounded = true;
      }
      return;
    }

    if (gameState !== 'PLAYING') return;

    const settings = DIFFICULTY_SETTINGS[difficulty];
    const bunny = bunnyRef.current;
    const keys = keysRef.current;

    // Movement
    if (keys['ArrowLeft'] || keys['a']) {
      bunny.vx = -MOVE_SPEED;
      bunny.direction = 'left';
    } else if (keys['ArrowRight'] || keys['d']) {
      bunny.vx = MOVE_SPEED;
      bunny.direction = 'right';
    } else {
      bunny.vx *= 0.8;
    }

    bunny.x += bunny.vx;
    bunny.vy += GRAVITY;
    bunny.y += bunny.vy;

    // Boundaries
    if (bunny.x < 0) bunny.x = 0;
    if (bunny.x > CANVAS_WIDTH - bunny.width) bunny.x = CANVAS_WIDTH - bunny.width;

    // Ground Collision
    const groundY = CANVAS_HEIGHT - GROUND_HEIGHT - bunny.height;
    if (bunny.y > groundY) {
      bunny.y = groundY;
      bunny.vy = 0;
      bunny.isGrounded = true;
      bunny.jumpCount = 0;
    }

    // Animation frame
    if (Math.abs(bunny.vx) > 0.1 || !bunny.isGrounded) {
      bunny.frame += 0.2;
    } else {
      bunny.frame = 0;
    }

    // Spawning
    if (Math.random() < settings.spawnRate) spawnCarrot();
    if (Math.random() < settings.obstacleRate) spawnObstacle();

    // Update Carrots
    carrotsRef.current.forEach((carrot, index) => {
      carrot.x -= settings.scrollSpeed; // Scroll left based on difficulty

      // Collision with Bunny
      if (
        bunny.x < carrot.x + carrot.width &&
        bunny.x + bunny.width > carrot.x &&
        bunny.y < carrot.y + carrot.height &&
        bunny.y + bunny.height > carrot.y
      ) {
        scoreRef.current += carrot.points;
        onScoreUpdate(scoreRef.current);
        createParticles(carrot.x + carrot.width / 2, carrot.y + carrot.height / 2, carrot.color);
        floatingScoresRef.current.push({
          id: Math.random().toString(),
          x: carrot.x,
          y: carrot.y,
          value: carrot.points,
          life: 1.0
        });
        carrotsRef.current.splice(index, 1);
        playSound(carrot.type === 'big' ? 880 : 440, 'triangle');
      }

      if (carrot.x < -100) carrotsRef.current.splice(index, 1);
    });

    // Update Obstacles
    obstaclesRef.current.forEach((obstacle, index) => {
      obstacle.x += obstacle.vx - (settings.scrollSpeed - 4); // Adjust obstacle speed with difficulty

      // Collision with Bunny
      if (
        bunny.x < obstacle.x + obstacle.width &&
        bunny.x + bunny.width > obstacle.x &&
        bunny.y < obstacle.y + obstacle.height &&
        bunny.y + bunny.height > obstacle.y
      ) {
        livesRef.current -= 1;
        onLivesUpdate(livesRef.current);
        createParticles(bunny.x + bunny.width / 2, bunny.y + bunny.height / 2, '#FF0000');
        obstaclesRef.current.splice(index, 1);
        playSound(110, 'sawtooth', 0.3);
        
        if (livesRef.current <= 0) {
          playSound(55, 'square', 0.5);
          onGameOver(scoreRef.current);
        }
      }

      if (obstacle.x < -100) obstaclesRef.current.splice(index, 1);
    });

    // Update Particles
    particlesRef.current.forEach((p, index) => {
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.02;
      if (p.life <= 0) particlesRef.current.splice(index, 1);
    });

    // Update Floating Scores
    floatingScoresRef.current.forEach((fs, index) => {
      fs.y -= 1;
      fs.life -= 0.02;
      if (fs.life <= 0) floatingScoresRef.current.splice(index, 1);
    });
  };

  const draw = (ctx: CanvasRenderingContext2D) => {
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw Sky
    ctx.fillStyle = COLORS.SKY;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw Clouds (Simple)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    [
      { x: 100, y: 100, r: 30 },
      { x: 130, y: 110, r: 40 },
      { x: 160, y: 100, r: 30 },
      { x: 400, y: 150, r: 35 },
      { x: 440, y: 160, r: 45 },
      { x: 480, y: 150, r: 35 },
      { x: 700, y: 80, r: 25 },
      { x: 730, y: 90, r: 35 },
      { x: 760, y: 80, r: 25 },
    ].forEach(c => {
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Draw Ground
    ctx.fillStyle = COLORS.GRASS;
    ctx.fillRect(0, CANVAS_HEIGHT - GROUND_HEIGHT, CANVAS_WIDTH, GROUND_HEIGHT);
    
    // Draw Ground Detail (Grass blades)
    ctx.strokeStyle = '#388E3C';
    ctx.lineWidth = 2;
    for (let i = 0; i < CANVAS_WIDTH; i += 20) {
      ctx.beginPath();
      ctx.moveTo(i, CANVAS_HEIGHT - GROUND_HEIGHT);
      ctx.lineTo(i + 5, CANVAS_HEIGHT - GROUND_HEIGHT - 10);
      ctx.stroke();
    }

    // Draw Carrots
    carrotsRef.current.forEach(carrot => {
      ctx.save();
      ctx.translate(carrot.x + carrot.width / 2, carrot.y + carrot.height / 2);
      
      // Body
      ctx.fillStyle = carrot.color;
      ctx.beginPath();
      ctx.moveTo(-carrot.width / 2, -carrot.height / 2);
      ctx.quadraticCurveTo(0, -carrot.height / 2 - 5, carrot.width / 2, -carrot.height / 2);
      ctx.lineTo(0, carrot.height / 2);
      ctx.closePath();
      ctx.fill();

      // Leaves
      ctx.fillStyle = '#4CAF50';
      ctx.beginPath();
      ctx.ellipse(0, -carrot.height / 2 - 5, 5, 10, 0, 0, Math.PI * 2);
      ctx.ellipse(-5, -carrot.height / 2 - 3, 4, 8, -0.5, 0, Math.PI * 2);
      ctx.ellipse(5, -carrot.height / 2 - 3, 4, 8, 0.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    });

    // Draw Obstacles
    obstaclesRef.current.forEach(obs => {
      if (obs.type === 'fox') {
        ctx.fillStyle = obs.color;
        ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
        // Fox Head
        ctx.beginPath();
        ctx.moveTo(obs.x, obs.y);
        ctx.lineTo(obs.x - 15, obs.y + 10);
        ctx.lineTo(obs.x, obs.y + 20);
        ctx.fill();
        // Fox Tail
        ctx.fillRect(obs.x + obs.width, obs.y + 10, 15, 10);
      } else {
        ctx.fillStyle = obs.color;
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.moveTo(obs.x + i * 10, obs.y + obs.height);
          ctx.lineTo(obs.x + i * 10 + 5, obs.y);
          ctx.lineTo(obs.x + i * 10 + 10, obs.y + obs.height);
          ctx.fill();
        }
      }
    });

    // Draw Particles
    particlesRef.current.forEach(p => {
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1.0;

    // Draw Floating Scores
    ctx.font = 'bold 20px Arial';
    floatingScoresRef.current.forEach(fs => {
      ctx.globalAlpha = fs.life;
      ctx.fillStyle = '#FFF';
      ctx.fillText(`+${fs.value}`, fs.x, fs.y);
    });
    ctx.globalAlpha = 1.0;

    // Draw Bunny
    const bunny = bunnyRef.current;
    ctx.save();
    ctx.translate(bunny.x + bunny.width / 2, bunny.y + bunny.height / 2);
    if (bunny.direction === 'left') ctx.scale(-1, 1);

    // Hop animation
    const hopY = Math.sin(bunny.frame) * 5;
    const scale = selectedBreed.bodySize;

    // Ears
    ctx.fillStyle = selectedColor.secondary;
    ctx.beginPath();
    const earHeight = 18 * selectedBreed.earSize;
    ctx.ellipse(-10 * scale, (-25 + hopY) * scale, 6 * scale, earHeight * scale, -0.1, 0, Math.PI * 2);
    ctx.ellipse(5 * scale, (-25 + hopY) * scale, 6 * scale, earHeight * scale, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Inner Ears
    ctx.fillStyle = '#FFB6C1';
    ctx.beginPath();
    ctx.ellipse(-10 * scale, (-25 + hopY) * scale, 3 * scale, (earHeight - 6) * scale, -0.1, 0, Math.PI * 2);
    ctx.ellipse(5 * scale, (-25 + hopY) * scale, 3 * scale, (earHeight - 6) * scale, 0.1, 0, Math.PI * 2);
    ctx.fill();

    // Body
    ctx.fillStyle = selectedColor.primary;
    ctx.beginPath();
    ctx.ellipse(0, hopY * scale, 22 * scale, 20 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cheeks
    ctx.fillStyle = 'rgba(255, 192, 203, 0.5)';
    ctx.beginPath();
    ctx.arc(10 * scale, (5 + hopY) * scale, 5 * scale, 0, Math.PI * 2);
    ctx.arc(-5 * scale, (5 + hopY) * scale, 5 * scale, 0, Math.PI * 2);
    ctx.fill();

    // Eyes (More detailed)
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(12 * scale, (-5 + hopY) * scale, 3.5 * scale, 0, Math.PI * 2);
    ctx.fill();
    // Eye Highlight
    ctx.fillStyle = '#FFF';
    ctx.beginPath();
    ctx.arc(13 * scale, (-6 + hopY) * scale, 1.2 * scale, 0, Math.PI * 2);
    ctx.fill();

    // Nose
    ctx.fillStyle = '#FF69B4';
    ctx.beginPath();
    ctx.moveTo(18 * scale, (0 + hopY) * scale);
    ctx.lineTo(22 * scale, (-2 + hopY) * scale);
    ctx.lineTo(22 * scale, (2 + hopY) * scale);
    ctx.closePath();
    ctx.fill();

    // Mouth
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(20 * scale, (2 + hopY) * scale);
    ctx.quadraticCurveTo(22 * scale, (5 + hopY) * scale, 24 * scale, (2 + hopY) * scale);
    ctx.stroke();

    // Whiskers
    ctx.beginPath();
    ctx.moveTo(18 * scale, (2 + hopY) * scale); ctx.lineTo(28 * scale, (0 + hopY) * scale);
    ctx.moveTo(18 * scale, (4 + hopY) * scale); ctx.lineTo(28 * scale, (6 + hopY) * scale);
    ctx.stroke();

    // Tail
    ctx.fillStyle = '#FFF';
    ctx.beginPath();
    ctx.arc(-20 * scale, (12 + hopY) * scale, 8 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();

    // Draw Ready Text
    if (gameState === 'READY') {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      
      ctx.fillStyle = '#FFF';
      ctx.font = 'bold 60px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowBlur = 10;
      ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
      ctx.fillText('READY TO GO!', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 20);
      
      ctx.font = 'bold 40px Arial';
      ctx.fillText(readyTimer.toString(), CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 50);
      
      ctx.shadowBlur = 0;
      ctx.textAlign = 'start';
      ctx.textBaseline = 'alphabetic';
    }
  };

  const loop = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    update();
    draw(ctx);
    requestRef.current = requestAnimationFrame(loop);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(loop);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [gameState]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysRef.current[e.key] = true;
      
      if ((e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w') && gameState === 'PLAYING') {
        const bunny = bunnyRef.current;
        if (bunny.isGrounded) {
          bunny.vy = JUMP_FORCE;
          bunny.isGrounded = false;
          bunny.jumpCount = 1;
          playSound(330, 'sine', 0.1);
        } else if (bunny.jumpCount < 2) {
          bunny.vy = JUMP_FORCE * 0.8;
          bunny.jumpCount = 2;
          createParticles(bunny.x + bunny.width / 2, bunny.y + bunny.height, '#FFF');
          playSound(440, 'sine', 0.1);
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.key] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [gameState]);

  return (
    <div className="relative w-full h-full flex items-center justify-center bg-zinc-900 overflow-hidden">
      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        className="rounded-lg shadow-2xl border-4 border-zinc-700 max-w-full h-auto"
      />
    </div>
  );
};

export default GameCanvas;
