import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Volume2, RotateCcw, ArrowRight, Sparkles, Pause, Play } from 'lucide-react';
import {
  CollectedHit,
  GAME_GROUPS,
  GameGroupId,
  KitchenWord,
  PromptMode,
  VOCAB_ITEMS,
} from '../data/kitchenVocab';
import {
  audioEngine,
  speakEnglish,
  speakTargetPrompt,
} from '../utils/audioEngine';
import { drawBirdSprite, drawKitchenItemSprite } from '../utils/canvasSprites';
import { KitchenItemSvg } from './KitchenItemSvg';

const CANVAS_W = 1120;
const CANVAS_H = 540;
const GROUND_Y = 468;
const SLING_X = 188;
const SLING_Y = 358;
const MAX_PULL = 118;
const LAUNCH_POWER = 9.2;
const GRAVITY = 940;
const BIRD_RADIUS = 24;

interface Block {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  angle: number;
  va: number;
  isStatic: boolean;
  kind: 'shelf' | 'crate';
}

interface TargetEntity {
  id: string;
  word: KitchenWord;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vr: number;
  hit: boolean;
  hitTimer: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface FloatingBanner {
  id: number;
  text: string;
  subtext: string;
  x: number;
  y: number;
  color: string;
  life: number;
}

interface SlingshotArenaProps {
  groupId: GameGroupId;
  promptMode: PromptMode;
  durationSec: number;
  onRoundComplete: (result: {
    slingshotScore: number;
    collectedHits: CollectedHit[];
    shotsFired: number;
    targetHitsCount: number;
  }) => void;
  onExitToMenu: () => void;
}

function buildLevelLayout(groupId: GameGroupId, waveIndex: number): {
  blocks: Block[];
  targets: TargetEntity[];
} {
  const group = GAME_GROUPS[groupId];
  const shelfWords = [...group.shelfItems];

  // Ensure all group targets appear prominently, plus bottle prop
  const desiredWords: KitchenWord[] =
    groupId === 'mix'
      ? ['bowl', 'plate', 'glass', 'cup', 'bottle']
      : [
          group.targets[0],
          group.targets[1],
          group.targets[0],
          group.targets[1],
          'bottle',
        ];

  // Rotate arrangement based on waveIndex for fresh layouts
  const shifted = desiredWords.map(
    (_, i) => desiredWords[(i + waveIndex) % desiredWords.length]
  );

  const variant = waveIndex % 3;

  if (variant === 0) {
    // Classic 2-tier kitchen wooden shelves + crates
    const blocks: Block[] = [
      // Left shelf stand
      { id: 's1', x: 645, y: 315, w: 220, h: 16, vx: 0, vy: 0, angle: 0, va: 0, isStatic: true, kind: 'shelf' },
      // Right upper shelf
      { id: 's2', x: 915, y: 245, w: 210, h: 16, vx: 0, vy: 0, angle: 0, va: 0, isStatic: true, kind: 'shelf' },
      // Dynamic crates on ground & shelf
      { id: 'c1', x: 590, y: GROUND_Y - 26, w: 50, h: 50, vx: 0, vy: 0, angle: 0, va: 0, isStatic: false, kind: 'crate' },
      { id: 'c2', x: 825, y: GROUND_Y - 26, w: 50, h: 50, vx: 0, vy: 0, angle: 0, va: 0, isStatic: false, kind: 'crate' },
      { id: 'c3', x: 970, y: GROUND_Y - 26, w: 52, h: 52, vx: 0, vy: 0, angle: 0, va: 0, isStatic: false, kind: 'crate' },
    ];

    const targets: TargetEntity[] = [
      createTarget('t0', shifted[0], 605, 272),
      createTarget('t1', shifted[1], 700, 272),
      createTarget('t2', shifted[2], 875, 202),
      createTarget('t3', shifted[3], 970, 202),
      createTarget('t4', shifted[4], 715, GROUND_Y - 38),
    ];

    return { blocks, targets };
  }

  if (variant === 1) {
    // Pyramid wooden tower
    const blocks: Block[] = [
      { id: 's1', x: 760, y: 325, w: 280, h: 16, vx: 0, vy: 0, angle: 0, va: 0, isStatic: true, kind: 'shelf' },
      { id: 's2', x: 760, y: 195, w: 170, h: 16, vx: 0, vy: 0, angle: 0, va: 0, isStatic: true, kind: 'shelf' },
      { id: 'c1', x: 645, y: GROUND_Y - 26, w: 50, h: 50, vx: 0, vy: 0, angle: 0, va: 0, isStatic: false, kind: 'crate' },
      { id: 'c2', x: 880, y: GROUND_Y - 26, w: 50, h: 50, vx: 0, vy: 0, angle: 0, va: 0, isStatic: false, kind: 'crate' },
      { id: 'c3', x: 760, y: 282, w: 46, h: 46, vx: 0, vy: 0, angle: 0, va: 0, isStatic: false, kind: 'crate' },
    ];

    const targets: TargetEntity[] = [
      createTarget('t0', shifted[0], 715, 152),
      createTarget('t1', shifted[1], 805, 152),
      createTarget('t2', shifted[2], 665, 282),
      createTarget('t3', shifted[3], 855, 282),
      createTarget('t4', shifted[4], 762, GROUND_Y - 38),
    ];

    return { blocks, targets };
  }

  // Variant 2: Wide counter & stepped shelves
  const blocks: Block[] = [
    { id: 's1', x: 615, y: 260, w: 185, h: 16, vx: 0, vy: 0, angle: 0, va: 0, isStatic: true, kind: 'shelf' },
    { id: 's2', x: 905, y: 340, w: 220, h: 16, vx: 0, vy: 0, angle: 0, va: 0, isStatic: true, kind: 'shelf' },
    { id: 'c1', x: 745, y: GROUND_Y - 26, w: 52, h: 52, vx: 0, vy: 0, angle: 0, va: 0, isStatic: false, kind: 'crate' },
    { id: 'c2', x: 745, y: GROUND_Y - 78, w: 48, h: 48, vx: 0, vy: 0, angle: 0, va: 0, isStatic: false, kind: 'crate' },
    { id: 'c3', x: 1020, y: GROUND_Y - 26, w: 50, h: 50, vx: 0, vy: 0, angle: 0, va: 0, isStatic: false, kind: 'crate' },
  ];

  const targets: TargetEntity[] = [
    createTarget('t0', shifted[0], 575, 217),
    createTarget('t1', shifted[1], 660, 217),
    createTarget('t2', shifted[2], 855, 297),
    createTarget('t3', shifted[3], 955, 297),
    createTarget('t4', shifted[4], 615, GROUND_Y - 38),
  ];

  void shelfWords;
  return { blocks, targets };
}

function createTarget(id: string, word: KitchenWord, x: number, y: number): TargetEntity {
  return {
    id,
    word,
    x,
    y,
    vx: 0,
    vy: 0,
    size: 72,
    rotation: 0,
    vr: 0,
    hit: false,
    hitTimer: 0,
  };
}

export const SlingshotArena: React.FC<SlingshotArenaProps> = ({
  groupId,
  promptMode,
  durationSec,
  onRoundComplete,
  onExitToMenu,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgImgRef = useRef<HTMLImageElement | null>(null);

  const [timeLeft, setTimeLeft] = useState(durationSec);
  const [paused, setPaused] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [targetWord, setTargetWord] = useState<KitchenWord>(
    GAME_GROUPS[groupId].targets[0]
  );
  const [collectedHits, setCollectedHits] = useState<CollectedHit[]>([]);
  const [lastFeedback, setLastFeedback] = useState<{
    word: KitchenWord;
    correct: boolean;
    message: string;
  } | null>(null);

  // Mutable simulation state inside ref for 60fps loop
  const simRef = useRef({
    bird: {
      x: SLING_X,
      y: SLING_Y,
      vx: 0,
      vy: 0,
      angle: 0,
      flying: false,
      dragging: false,
      settledTimer: 0,
      happyTimer: 0,
    },
    trail: [] as { x: number; y: number }[],
    blocks: [] as Block[],
    targets: [] as TargetEntity[],
    particles: [] as Particle[],
    banners: [] as FloatingBanner[],
    waveIndex: 0,
    score: 0,
    streak: 0,
    shotsFired: 0,
    targetHitsCount: 0,
    collectedHits: [] as CollectedHit[],
    targetWord: GAME_GROUPS[groupId].targets[0] as KitchenWord,
    nextWaveTimer: 0,
    ended: false,
    paused: false,
  });

  const pickNextTarget = useCallback(
    (currentWord: KitchenWord, activeTargets: TargetEntity[]): KitchenWord => {
      const groupTargets = GAME_GROUPS[groupId].targets;
      const available = activeTargets
        .filter((t) => !t.hit && groupTargets.includes(t.word))
        .map((t) => t.word);
      const pool = available.length > 0 ? available : groupTargets;
      const different = pool.filter((w) => w !== currentWord);
      const finalPool = different.length > 0 ? different : pool;
      return finalPool[Math.floor(Math.random() * finalPool.length)];
    },
    [groupId]
  );

  // Initialize backdrop image and level
  useEffect(() => {
    const img = new Image();
    img.src = '/src/assets/images/kitchen_sunny_backdrop_1796797729115.jpg';
    img.onload = () => {
      bgImgRef.current = img;
    };

    const initial = buildLevelLayout(groupId, 0);
    const firstWord = GAME_GROUPS[groupId].targets[0];
    simRef.current.blocks = initial.blocks;
    simRef.current.targets = initial.targets;
    simRef.current.targetWord = firstWord;
    setTargetWord(firstWord);

    audioEngine.unlock();
    const t = window.setTimeout(() => {
      speakTargetPrompt(firstWord);
    }, 350);

    return () => {
      window.clearTimeout(t);
    };
  }, [groupId]);

  useEffect(() => {
    simRef.current.paused = paused;
  }, [paused]);

  // Countdown timer
  useEffect(() => {
    if (paused) return;
    if (timeLeft <= 0) {
      if (!simRef.current.ended) {
        simRef.current.ended = true;
        audioEngine.playRoundEnd();
        speakEnglish('Time is up! Let us put the dishes away and read aloud!', 0.9);
        onRoundComplete({
          slingshotScore: simRef.current.score,
          collectedHits: simRef.current.collectedHits,
          shotsFired: simRef.current.shotsFired,
          targetHitsCount: simRef.current.targetHitsCount,
        });
      }
      return;
    }

    const timer = window.setInterval(() => {
      setTimeLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [timeLeft, paused, onRoundComplete]);

  const resetBirdToSling = useCallback(() => {
    const b = simRef.current.bird;
    b.x = SLING_X;
    b.y = SLING_Y;
    b.vx = 0;
    b.vy = 0;
    b.angle = 0;
    b.flying = false;
    b.dragging = false;
    b.settledTimer = 0;
    simRef.current.trail = [];
  }, []);

  const spawnBurst = (x: number, y: number, color: string, count = 14) => {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 90 + Math.random() * 210;
      simRef.current.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 60,
        life: 0.65 + Math.random() * 0.3,
        maxLife: 0.95,
        color,
        size: 4 + Math.random() * 5,
      });
    }
  };

  // Physics + Canvas Render Loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(rawDt, 0.032);

      const sim = simRef.current;

      if (!sim.paused && !sim.ended) {
        // Wave advance countdown
        if (sim.nextWaveTimer > 0) {
          sim.nextWaveTimer -= dt;
          if (sim.nextWaveTimer <= 0) {
            sim.waveIndex += 1;
            const nextLayout = buildLevelLayout(groupId, sim.waveIndex);
            sim.blocks = nextLayout.blocks;
            sim.targets = nextLayout.targets;
            const nextW = pickNextTarget(sim.targetWord, sim.targets);
            sim.targetWord = nextW;
            setTargetWord(nextW);
            resetBirdToSling();
            speakTargetPrompt(nextW);
          }
        }

        // Update bird physics
        const bird = sim.bird;
        if (bird.happyTimer > 0) bird.happyTimer -= dt;

        if (bird.flying) {
          bird.vy += GRAVITY * dt;
          bird.x += bird.vx * dt;
          bird.y += bird.vy * dt;
          bird.angle = Math.atan2(bird.vy, bird.vx) * 0.35;

          if (Math.random() < 0.45) {
            sim.trail.push({ x: bird.x, y: bird.y });
            if (sim.trail.length > 28) sim.trail.shift();
          }

          // Ground bounce
          if (bird.y + BIRD_RADIUS >= GROUND_Y) {
            bird.y = GROUND_Y - BIRD_RADIUS;
            bird.vy = -bird.vy * 0.48;
            bird.vx *= 0.8;
            if (Math.abs(bird.vy) < 45) bird.vy = 0;
          }

          // Block collisions
          for (const blk of sim.blocks) {
            const halfW = blk.w / 2;
            const halfH = blk.h / 2;
            const closestX = Math.max(blk.x - halfW, Math.min(bird.x, blk.x + halfW));
            const closestY = Math.max(blk.y - halfH, Math.min(bird.y, blk.y + halfH));
            const dx = bird.x - closestX;
            const dy = bird.y - closestY;
            const distSq = dx * dx + dy * dy;

            if (distSq < BIRD_RADIUS * BIRD_RADIUS) {
              const dist = Math.sqrt(distSq) || 0.001;
              const nx = dx / dist;
              const ny = dy / dist;
              const overlap = BIRD_RADIUS - dist;
              bird.x += nx * overlap;
              bird.y += ny * overlap;

              const dot = bird.vx * nx + bird.vy * ny;
              if (dot < 0) {
                bird.vx = (bird.vx - 1.6 * dot * nx) * 0.72;
                bird.vy = (bird.vy - 1.6 * dot * ny) * 0.72;
                audioEngine.playWoodKnock();
                spawnBurst(closestX, closestY, '#D97706', 6);
                if (!blk.isStatic) {
                  blk.vx += -nx * 240 + bird.vx * 0.45;
                  blk.vy += -ny * 140 - 60;
                  blk.va += (Math.random() - 0.5) * 6;
                }
              }
            }
          }

          // Target collisions
          for (const t of sim.targets) {
            if (t.hit) continue;
            const tr = t.size * 0.45;
            const dx = bird.x - t.x;
            const dy = bird.y - t.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < BIRD_RADIUS + tr) {
              handleTargetHit(t, bird.vx, bird.vy);
              bird.vx *= 0.55;
              bird.vy = -Math.abs(bird.vy) * 0.4 - 90;
            }
          }

          // Auto-reload bird if off-screen or settled
          const speed = Math.hypot(bird.vx, bird.vy);
          if (
            bird.x > CANVAS_W + 70 ||
            bird.x < -70 ||
            bird.y > CANVAS_H + 80
          ) {
            resetBirdToSling();
          } else if (speed < 36 && bird.y >= GROUND_Y - BIRD_RADIUS - 4) {
            bird.settledTimer += dt;
            if (bird.settledTimer > 0.7) {
              resetBirdToSling();
            }
          } else {
            bird.settledTimer = 0;
          }
        }

        // Update dynamic wooden crates & check crate-to-target domino hits
        for (const blk of sim.blocks) {
          if (blk.isStatic) continue;
          blk.vy += GRAVITY * dt;
          blk.x += blk.vx * dt;
          blk.y += blk.vy * dt;
          blk.angle += blk.va * dt;

          if (blk.y + blk.h / 2 >= GROUND_Y) {
            blk.y = GROUND_Y - blk.h / 2;
            blk.vy = -blk.vy * 0.25;
            blk.vx *= 0.75;
            blk.va *= 0.6;
            if (Math.abs(blk.vy) < 25) blk.vy = 0;
          }

          // Domino check against unhit targets
          if (Math.hypot(blk.vx, blk.vy) > 65) {
            for (const t of sim.targets) {
              if (t.hit) continue;
              const dist = Math.hypot(blk.x - t.x, blk.y - t.y);
              if (dist < blk.w * 0.55 + t.size * 0.42) {
                handleTargetHit(t, blk.vx, blk.vy);
              }
            }
          }
        }

        // Animate hit targets popping away
        for (const t of sim.targets) {
          if (!t.hit) continue;
          t.vy += GRAVITY * 0.7 * dt;
          t.x += t.vx * dt;
          t.y += t.vy * dt;
          t.rotation += t.vr * dt;
          t.hitTimer += dt;
        }

        // Update particles
        for (let i = sim.particles.length - 1; i >= 0; i--) {
          const p = sim.particles[i];
          p.vy += 420 * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.life -= dt;
          if (p.life <= 0) sim.particles.splice(i, 1);
        }

        // Update floating banners
        for (let i = sim.banners.length - 1; i >= 0; i--) {
          const b = sim.banners[i];
          b.y -= 32 * dt;
          b.life -= dt;
          if (b.life <= 0) sim.banners.splice(i, 1);
        }
      }

      renderCanvas();
      rafId = requestAnimationFrame(step);
    };

    const handleTargetHit = (t: TargetEntity, impVx: number, impVy: number) => {
      const sim = simRef.current;
      t.hit = true;
      t.vx = Math.max(120, Math.abs(impVx) * 0.6) * (Math.random() > 0.3 ? 1 : -1);
      t.vy = -260 - Math.random() * 110;
      t.vr = (Math.random() - 0.5) * 9;

      audioEngine.playItemHit(t.word);

      const isMatch = t.word === sim.targetWord;
      const hitRecord: CollectedHit = {
        uid: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        word: t.word,
        matchedTarget: isMatch,
        timestamp: Date.now(),
      };
      sim.collectedHits = [...sim.collectedHits, hitRecord];
      setCollectedHits(sim.collectedHits);

      if (isMatch) {
        sim.streak += 1;
        sim.targetHitsCount += 1;
        const gained = 100 + (sim.streak - 1) * 25;
        sim.score += gained;
        sim.bird.happyTimer = 1.2;

        setScore(sim.score);
        setStreak(sim.streak);
        setLastFeedback({
          word: t.word,
          correct: true,
          message: `Great! "${t.word}" +${gained} · Read aloud: ${t.word}!`,
        });

        audioEngine.playSuccess();
        spawnBurst(t.x, t.y, '#10B981', 20);
        spawnBurst(t.x, t.y, '#F59E0B', 14);
        sim.banners.push({
          id: Date.now() + Math.random(),
          text: `${t.word.toUpperCase()}! +${gained}`,
          subtext: `Say: "${t.word}"`,
          x: t.x,
          y: t.y - 30,
          color: '#059669',
          life: 1.5,
        });

        speakEnglish(`Great! ${t.word}! Say ${t.word}!`, 0.9);

        // Pick next target word or advance wave if all group targets cleared
        const groupTargets = GAME_GROUPS[groupId].targets;
        const remainingGroupTargets = sim.targets.filter(
          (item) => !item.hit && groupTargets.includes(item.word)
        );
        if (remainingGroupTargets.length === 0) {
          sim.nextWaveTimer = 1.05;
        } else {
          const nextW = pickNextTarget(sim.targetWord, sim.targets);
          sim.targetWord = nextW;
          setTargetWord(nextW);
          window.setTimeout(() => {
            if (!simRef.current.ended && !simRef.current.paused) {
              speakTargetPrompt(nextW);
            }
          }, 1350);
        }
      } else {
        sim.streak = 0;
        sim.score += 20;
        setScore(sim.score);
        setStreak(0);
        setLastFeedback({
          word: t.word,
          correct: false,
          message: `That's a ${t.word}! Keep listening for "${sim.targetWord}".`,
        });

        audioEngine.playWrong();
        spawnBurst(t.x, t.y, '#F59E0B', 10);
        sim.banners.push({
          id: Date.now() + Math.random(),
          text: `${t.word}!`,
          subtext: `Find ${sim.targetWord}`,
          x: t.x,
          y: t.y - 26,
          color: '#D97706',
          life: 1.3,
        });

        speakEnglish(`Oops! That is a ${t.word}.`, 0.92);
      }
    };

    const renderCanvas = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      const targetW = CANVAS_W * dpr;
      const targetH = CANVAS_H * dpr;
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      // 1. Backdrop
      ctx.fillStyle = '#E8F4FA';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      if (bgImgRef.current) {
        ctx.save();
        ctx.globalAlpha = 0.88;
        ctx.drawImage(bgImgRef.current, 0, 0, CANVAS_W, CANVAS_H);
        ctx.fillStyle = 'rgba(255, 251, 245, 0.28)';
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
        ctx.restore();
      }

      // 2. Kitchen wooden countertop ground
      const counterGrad = ctx.createLinearGradient(0, GROUND_Y, 0, CANVAS_H);
      counterGrad.addColorStop(0, '#D99B58');
      counterGrad.addColorStop(0.18, '#C88441');
      counterGrad.addColorStop(1, '#9C5E28');
      ctx.fillStyle = counterGrad;
      ctx.fillRect(0, GROUND_Y, CANVAS_W, CANVAS_H - GROUND_Y);

      // Countertop highlight strip
      ctx.fillStyle = '#F3C78E';
      ctx.fillRect(0, GROUND_Y, CANVAS_W, 7);
      ctx.strokeStyle = '#5C3414';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, GROUND_Y);
      ctx.lineTo(CANVAS_W, GROUND_Y);
      ctx.stroke();

      const sim = simRef.current;

      // 3. Trajectory preview dots while dragging
      if (sim.bird.dragging) {
        const pullX = SLING_X - sim.bird.x;
        const pullY = SLING_Y - sim.bird.y;
        const vx0 = pullX * LAUNCH_POWER;
        const vy0 = pullY * LAUNCH_POWER;
        for (let i = 1; i <= 15; i++) {
          const t = i * 0.055;
          const px = sim.bird.x + vx0 * t;
          const py = sim.bird.y + vy0 * t + 0.5 * GRAVITY * t * t;
          if (py > GROUND_Y) break;
          ctx.fillStyle = `rgba(225, 75, 50, ${0.85 - i * 0.045})`;
          ctx.beginPath();
          ctx.arc(px, py, Math.max(2.5, 6 - i * 0.25), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 4. Flight trail
      for (let i = 0; i < sim.trail.length; i++) {
        const pt = sim.trail[i];
        ctx.fillStyle = `rgba(255, 255, 255, ${(i / sim.trail.length) * 0.7})`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // 5. Slingshot back fork & back rubber band
      drawSlingshotBack(ctx, sim.bird.x, sim.bird.y, sim.bird.dragging || !sim.bird.flying);

      // 6. Shelves and crates
      for (const blk of sim.blocks) {
        ctx.save();
        ctx.translate(blk.x, blk.y);
        ctx.rotate(blk.angle);
        if (blk.kind === 'shelf') {
          ctx.fillStyle = '#A86734';
          ctx.strokeStyle = '#4A2B11';
          ctx.lineWidth = 2.5;
          roundRect(ctx, -blk.w / 2, -blk.h / 2, blk.w, blk.h, 5);
          ctx.fill();
          ctx.stroke();
          // Shelf brackets
          ctx.fillStyle = '#7C4A22';
          ctx.fillRect(-blk.w / 2 + 16, blk.h / 2, 12, 12);
          ctx.fillRect(blk.w / 2 - 28, blk.h / 2, 12, 12);
        } else {
          ctx.fillStyle = '#E6B274';
          ctx.strokeStyle = '#5C3414';
          ctx.lineWidth = 2.5;
          roundRect(ctx, -blk.w / 2, -blk.h / 2, blk.w, blk.h, 6);
          ctx.fill();
          ctx.stroke();
          // Crate cross braces
          ctx.strokeStyle = '#9C5E28';
          ctx.lineWidth = 2;
          ctx.strokeRect(-blk.w / 2 + 6, -blk.h / 2 + 6, blk.w - 12, blk.h - 12);
        }
        ctx.restore();
      }

      // 7. Kitchen item targets
      for (const t of sim.targets) {
        if (t.hit && t.hitTimer > 0.75) continue;
        ctx.save();
        if (t.hit) {
          ctx.globalAlpha = Math.max(0, 1 - t.hitTimer / 0.75);
        }
        drawKitchenItemSprite(ctx, t.word, t.x, t.y, t.size, t.rotation, false);
        ctx.restore();
      }

      // 8. Bird sprite
      const aimAngle = sim.bird.dragging
        ? Math.atan2(SLING_Y - sim.bird.y, SLING_X - sim.bird.x)
        : 0;
      drawBirdSprite(
        ctx,
        sim.bird.x,
        sim.bird.y,
        BIRD_RADIUS,
        sim.bird.angle,
        aimAngle,
        sim.bird.happyTimer > 0
      );

      // 9. Slingshot front fork & front band
      drawSlingshotFront(ctx, sim.bird.x, sim.bird.y, sim.bird.dragging || !sim.bird.flying);

      // 10. Particles
      for (const p of sim.particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 11. Floating hit banners
      for (const b of sim.banners) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, b.life * 1.2);
        ctx.font = '700 24px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 5;
        ctx.strokeStyle = '#FFFFFF';
        ctx.strokeText(b.text, b.x, b.y);
        ctx.fillStyle = b.color;
        ctx.fillText(b.text, b.x, b.y);

        ctx.font = '600 15px Plus Jakarta Sans, sans-serif';
        ctx.lineWidth = 4;
        ctx.strokeText(b.subtext, b.x, b.y + 22);
        ctx.fillStyle = '#1F2421';
        ctx.fillText(b.subtext, b.x, b.y + 22);
        ctx.restore();
      }

      // Subtle drag hint when ready in sling
      if (!sim.bird.flying && !sim.bird.dragging && sim.shotsFired === 0) {
        ctx.save();
        ctx.font = '600 14px Plus Jakarta Sans, sans-serif';
        ctx.fillStyle = '#2B2118';
        ctx.textAlign = 'center';
        ctx.fillText('Drag back to aim & launch!', SLING_X + 10, SLING_Y - 58);
        ctx.restore();
      }

      ctx.restore();
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [groupId, pickNextTarget, resetBirdToSling]);

  // Pointer handlers for slingshot aiming
  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * CANVAS_W,
      y: ((e.clientY - rect.top) / rect.height) * CANVAS_H,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    audioEngine.unlock();
    const sim = simRef.current;
    if (sim.paused || sim.ended || sim.bird.flying) return;

    const pt = getCanvasPoint(e);
    const dist = Math.hypot(pt.x - sim.bird.x, pt.y - sim.bird.y);
    if (dist <= 75) {
      sim.bird.dragging = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      audioEngine.playStretch();
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const sim = simRef.current;
    if (!sim.bird.dragging) return;
    const pt = getCanvasPoint(e);
    let dx = pt.x - SLING_X;
    let dy = pt.y - SLING_Y;
    const dist = Math.hypot(dx, dy);
    if (dist > MAX_PULL) {
      dx = (dx / dist) * MAX_PULL;
      dy = (dy / dist) * MAX_PULL;
    }
    sim.bird.x = SLING_X + dx;
    sim.bird.y = Math.min(GROUND_Y - BIRD_RADIUS, SLING_Y + dy);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const sim = simRef.current;
    if (!sim.bird.dragging) return;
    sim.bird.dragging = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }

    const pullX = SLING_X - sim.bird.x;
    const pullY = SLING_Y - sim.bird.y;
    const pullDist = Math.hypot(pullX, pullY);

    if (pullDist < 18) {
      resetBirdToSling();
      return;
    }

    sim.bird.vx = pullX * LAUNCH_POWER;
    sim.bird.vy = pullY * LAUNCH_POWER;
    sim.bird.flying = true;
    sim.shotsFired += 1;
    audioEngine.playLaunch();
  };

  const handleEarlyFinish = () => {
    if (simRef.current.ended) return;
    simRef.current.ended = true;
    audioEngine.playRoundEnd();
    onRoundComplete({
      slingshotScore: simRef.current.score,
      collectedHits: simRef.current.collectedHits,
      shotsFired: simRef.current.shotsFired,
      targetHitsCount: simRef.current.targetHitsCount,
    });
  };

  const progressPct = Math.max(0, Math.min(100, (timeLeft / durationSec) * 100));

  return (
    <div className="space-y-4">
      {/* Top Game HUD Strip */}
      <div className="bg-white border border-[#E7E2DA] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 shadow-xs">
        {/* Left: Spoken Target Prompt */}
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => {
              audioEngine.unlock();
              speakTargetPrompt(targetWord);
            }}
            className="flex items-center gap-2.5 bg-[#E14B32] hover:bg-[#C93D26] active:scale-[0.98] text-white font-semibold px-4 py-2.5 rounded-xl transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            <Volume2 className="w-5 h-5" />
            <span>Listen Again</span>
          </button>

          <div>
            <div className="text-xs font-medium text-[#64748B]">
              {GAME_GROUPS[groupId].title}
            </div>
            {promptMode === 'listen_and_word' ? (
              <div className="flex items-baseline gap-2">
                <span className="text-sm text-[#475569]">Target:</span>
                <span className="font-display text-2xl font-bold text-[#1F2421] tracking-wide">
                  {targetWord}
                </span>
                <span className="text-xs text-[#64748B] font-mono">
                  {VOCAB_ITEMS[targetWord].phonetic}
                </span>
              </div>
            ) : (
              <div className="font-display text-lg font-bold text-[#1F2421]">
                Listen &amp; hit the matching item!
              </div>
            )}
          </div>
        </div>

        {/* Center: Timer & Score */}
        <div className="flex items-center gap-6">
          <div className="min-w-[130px]">
            <div className="flex items-center justify-between text-xs font-medium text-[#64748B] mb-1">
              <span>Time Left</span>
              <span
                className={`font-mono font-bold tabular-nums text-sm ${
                  timeLeft <= 10 ? 'text-[#DC2626]' : 'text-[#1F2421]'
                }`}
              >
                {timeLeft}s
              </span>
            </div>
            <div className="w-full h-2.5 bg-[#EFECE6] rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  timeLeft <= 10 ? 'bg-[#DC2626]' : 'bg-[#10B981]'
                }`}
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <div className="h-9 w-px bg-[#E7E2DA]" />

          <div className="flex items-center gap-5 tabular-nums">
            <div>
              <div className="text-xs text-[#64748B]">Score</div>
              <div className="font-mono text-xl font-bold text-[#1F2421]">{score}</div>
            </div>
            <div>
              <div className="text-xs text-[#64748B]">Streak</div>
              <div className="font-mono text-xl font-bold text-[#D97706]">{streak}x</div>
            </div>
          </div>
        </div>

        {/* Right: Quick Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={resetBirdToSling}
            className="px-3 py-2 text-xs font-semibold text-[#334155] bg-[#F4F1EA] hover:bg-[#EAE5DB] rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reload Bird</span>
          </button>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="px-3 py-2 text-xs font-semibold text-[#334155] bg-[#F4F1EA] hover:bg-[#EAE5DB] rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            <span>{paused ? 'Resume' : 'Pause'}</span>
          </button>
          <button
            type="button"
            onClick={handleEarlyFinish}
            className="px-3.5 py-2 text-xs font-semibold text-white bg-[#1F2421] hover:bg-[#333B36] rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <span>Put Away &amp; Read</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Physics Canvas */}
      <div className="relative bg-white border border-[#E7E2DA] rounded-2xl overflow-hidden shadow-sm">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          className="w-full h-auto block touch-none select-none cursor-grab active:cursor-grabbing aspect-[1120/540]"
        />

        {paused && (
          <div className="absolute inset-0 bg-[#1F2421]/45 backdrop-blur-[2px] flex items-center justify-center p-6">
            <div className="bg-white border border-[#E7E2DA] rounded-2xl p-6 max-w-sm w-full text-center space-y-4 shadow-lg">
              <h3 className="font-display text-2xl font-bold text-[#1F2421]">Game Paused</h3>
              <p className="text-sm text-[#475569]">
                Take a breath or practice saying the kitchen words together!
              </p>
              <div className="flex items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setPaused(false)}
                  className="px-5 py-2.5 bg-[#E14B32] hover:bg-[#C93D26] text-white font-semibold rounded-xl text-sm cursor-pointer"
                >
                  Resume Game
                </button>
                <button
                  type="button"
                  onClick={onExitToMenu}
                  className="px-4 py-2.5 bg-[#F4F1EA] hover:bg-[#EAE5DB] text-[#334155] font-semibold rounded-xl text-sm cursor-pointer"
                >
                  Back to Menu
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Live Hit Basket & Read-Aloud Prompt Strip */}
      <div className="bg-white border border-[#E7E2DA] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {lastFeedback ? (
            <div
              className={`flex items-center gap-3 px-3.5 py-2 rounded-xl border ${
                lastFeedback.correct
                  ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                  : 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]'
              }`}
            >
              <KitchenItemSvg item={lastFeedback.word} className="w-9 h-9 shrink-0" />
              <span className="text-sm font-semibold">{lastFeedback.message}</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-sm text-[#475569]">
              <Sparkles className="w-4 h-4 text-[#F59E0B]" />
              <span>
                Pull the bird back in the slingshot and knock down the matching kitchen item!
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-[#64748B] whitespace-nowrap">
            Collected for Reading ({collectedHits.length})
          </span>
          <div className="flex items-center gap-1.5 max-w-[340px] overflow-x-auto py-0.5">
            {collectedHits.length === 0 ? (
              <span className="text-xs text-[#94A3B8]">No items hit yet</span>
            ) : (
              collectedHits.slice(-8).map((hit) => (
                <div
                  key={hit.uid}
                  title={hit.word}
                  className="w-8 h-8 rounded-lg bg-[#FAF8F5] border border-[#E7E2DA] flex items-center justify-center shrink-0"
                >
                  <KitchenItemSvg item={hit.word} className="w-6 h-6" />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

function drawSlingshotBack(
  ctx: CanvasRenderingContext2D,
  birdX: number,
  birdY: number,
  showBand: boolean
) {
  // Back wooden prong
  ctx.save();
  ctx.strokeStyle = '#4A2B11';
  ctx.fillStyle = '#7C4A22';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(SLING_X, SLING_Y + 40);
  ctx.lineTo(SLING_X + 16, SLING_Y - 12);
  ctx.lineWidth = 14;
  ctx.strokeStyle = '#4A2B11';
  ctx.stroke();
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#8B5428';
  ctx.stroke();

  if (showBand) {
    ctx.strokeStyle = '#451A03';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(SLING_X + 16, SLING_Y - 10);
    ctx.lineTo(birdX - 6, birdY + 4);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSlingshotFront(
  ctx: CanvasRenderingContext2D,
  birdX: number,
  birdY: number,
  showBand: boolean
) {
  ctx.save();
  ctx.lineCap = 'round';

  if (showBand) {
    ctx.strokeStyle = '#5C2406';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(SLING_X - 15, SLING_Y - 8);
    ctx.lineTo(birdX - 8, birdY + 4);
    ctx.stroke();
  }

  // Main trunk + front prong
  ctx.beginPath();
  ctx.moveTo(SLING_X, GROUND_Y + 2);
  ctx.lineTo(SLING_X, SLING_Y + 38);
  ctx.lineTo(SLING_X - 16, SLING_Y - 10);
  ctx.lineWidth = 16;
  ctx.strokeStyle = '#4A2B11';
  ctx.stroke();
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#A16230';
  ctx.stroke();

  ctx.restore();
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
