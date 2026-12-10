import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

type ObstacleKind = "big-cactus" | "error-404" | "server-fire" | "heavy-bag";

interface Obstacle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  kicked: boolean;
  width: number;
  height: number;
  kind: ObstacleKind;
}

interface AdrianRunnerProps {
  avatar: JSX.Element;
}

const GRAVITY = -2800; // px/s^2
const JUMP_VELOCITY = 1260; // px/s
const BASE_SPEED = 380; // px/s
const MAX_SPEED = 780;
const OBSTACLES_PER_RUN = 5;

// All unique action SVGs pre-mounted once in DOM so mobile browsers never re-fetch or re-decode SVGs mid-run
const ACTION_SPRITES = [
  "/AdrianManRun1.svg", // 0
  "/AdrianManRun2.svg", // 1
  "/AdrianManRun3.svg", // 2
  "/AdrianManRunPunch1.svg", // 3
  "/AdrianManRunPunch2.svg", // 4
  "/AdrianManRunPunch3.svg", // 5
  "/AdrianManJump.svg", // 6
] as const;

const RUN_SEQ = [0, 1, 2, 1];
const RUN_PUNCH_SEQ = [3, 4, 5, 4];

const OBSTACLE_SPECS: Array<{ kind: ObstacleKind; width: number; height: number }> = [
  { kind: "big-cactus", width: 88, height: 120 },
  { kind: "error-404", width: 104, height: 82 },
  { kind: "server-fire", width: 82, height: 112 },
  { kind: "heavy-bag", width: 66, height: 118 },
];

const PixelBigCactus = () => (
  <svg viewBox="0 0 36 48" width="88" height="120" aria-hidden="true">
    <rect x="11" y="2" width="7" height="46" fill="#0b2b26" />
    <rect x="3" y="12" width="5" height="14" fill="#0b2b26" />
    <rect x="5" y="22" width="7" height="4" fill="#0b2b26" />
    <rect x="20" y="16" width="5" height="12" fill="#0b2b26" />
    <rect x="17" y="24" width="6" height="4" fill="#0b2b26" />
    <rect x="27" y="20" width="5" height="28" fill="#445D48" />
    <rect x="23" y="28" width="4" height="8" fill="#445D48" />
    <rect x="32" y="26" width="4" height="9" fill="#445D48" />
  </svg>
);

const PixelError404 = () => (
  <svg viewBox="0 0 42 32" width="104" height="82" aria-hidden="true">
    <rect x="1" y="1" width="40" height="30" fill="#ffffff" stroke="#1971c2" strokeWidth="2" />
    <rect x="1" y="1" width="40" height="7" fill="#1971c2" />
    <rect x="4" y="3" width="3" height="3" fill="#d0ebff" />
    <rect x="9" y="3" width="3" height="3" fill="#d0ebff" />
    <rect x="35" y="3" width="3" height="3" fill="#ff6b6b" />
    <rect x="5" y="12" width="2" height="7" fill="#1864ab" />
    <rect x="5" y="17" width="8" height="2" fill="#1864ab" />
    <rect x="11" y="12" width="2" height="14" fill="#1864ab" />
    <rect x="17" y="12" width="8" height="2" fill="#1864ab" />
    <rect x="17" y="24" width="8" height="2" fill="#1864ab" />
    <rect x="17" y="12" width="2" height="14" fill="#1864ab" />
    <rect x="23" y="12" width="2" height="14" fill="#1864ab" />
    <rect x="29" y="12" width="2" height="7" fill="#1864ab" />
    <rect x="29" y="17" width="8" height="2" fill="#1864ab" />
    <rect x="35" y="12" width="2" height="14" fill="#1864ab" />
  </svg>
);

const PixelServerFire = () => (
  <svg viewBox="0 0 32 44" width="82" height="112" aria-hidden="true">
    <rect x="13" y="1" width="4" height="5" fill="#f08c00" />
    <rect x="9" y="4" width="4" height="6" fill="#e8590c" />
    <rect x="17" y="5" width="5" height="6" fill="#e8590c" />
    <rect x="11" y="7" width="8" height="6" fill="#f59f00" />
    <rect x="13" y="9" width="4" height="4" fill="#ffe066" />
    <rect x="4" y="13" width="24" height="30" fill="#495057" />
    <rect x="6" y="16" width="20" height="6" fill="#868e96" />
    <rect x="6" y="25" width="20" height="6" fill="#868e96" />
    <rect x="6" y="34" width="20" height="6" fill="#868e96" />
    <rect x="8" y="18" width="2" height="2" fill="#ff6b6b" />
    <rect x="12" y="18" width="2" height="2" fill="#ffe066" />
    <rect x="8" y="27" width="2" height="2" fill="#ff6b6b" />
    <rect x="8" y="36" width="2" height="2" fill="#51cf66" />
    <rect x="18" y="18" width="6" height="2" fill="#343a40" />
    <rect x="18" y="27" width="6" height="2" fill="#343a40" />
    <rect x="18" y="36" width="6" height="2" fill="#343a40" />
  </svg>
);

const PixelHeavyBag = () => (
  <svg viewBox="0 0 26 46" width="66" height="118" aria-hidden="true">
    <rect x="11" y="1" width="4" height="3" fill="#6c757d" />
    <rect x="9" y="4" width="2" height="6" fill="#6c757d" />
    <rect x="15" y="4" width="2" height="6" fill="#6c757d" />
    <rect x="5" y="10" width="16" height="34" fill="#c92a2a" />
    <rect x="7" y="10" width="3" height="34" fill="#fa5252" />
    <rect x="5" y="20" width="16" height="6" fill="#212529" />
    <rect x="7" y="22" width="12" height="2" fill="#ffffff" />
    <rect x="7" y="44" width="12" height="2" fill="#861919" />
  </svg>
);

const renderObstacle = (kind: ObstacleKind) => {
  switch (kind) {
    case "big-cactus":
      return <PixelBigCactus />;
    case "error-404":
      return <PixelError404 />;
    case "server-fire":
      return <PixelServerFire />;
    case "heavy-bag":
      return <PixelHeavyBag />;
  }
};

export default function AdrianRunner({ avatar }: AdrianRunnerProps) {
  const [mode, setMode] = useState<"idle" | "playing">("idle");
  // React state only updates when obstacles spawn or leave screen (~1/sec, NOT every frame)
  const [obstacleList, setObstacleList] = useState<Obstacle[]>([]);
  const [introDone, setIntroDone] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<HTMLButtonElement | null>(null);
  const idleWrapRef = useRef<HTMLDivElement | null>(null);
  const spriteImgRefs = useRef<Array<HTMLImageElement | null>>([]);
  const obstacleElsRef = useRef<Map<number, HTMLDivElement>>(new Map());

  const boundsRef = useRef({ stageWidth: 0, pLeft: 0, pRight: 0 });
  const hasPlayedRef = useRef(false);

  const stateRef = useRef({
    y: 0,
    vy: 0,
    speed: BASE_SPEED,
    nextId: 1,
    spawnedCount: 0,
    runnerStopped: false,
    spawnTimer: 0.85,
    runTimer: 0,
    runStep: 0,
    punchTimer: 0,
    activeSpriteIdx: -1, // -1 = idle avatar, 0..6 = ACTION_SPRITES
    obstacles: [] as Obstacle[],
    lastTime: 0,
  });

  const measureBounds = useCallback(() => {
    if (!stageRef.current || !playerRef.current) return;
    const stageRect = stageRef.current.getBoundingClientRect();
    const playerRect = playerRef.current.getBoundingClientRect();
    const insetX = playerRect.width * 0.25;
    boundsRef.current = {
      stageWidth: stageRect.width || window.innerWidth,
      pLeft: playerRect.left - stageRect.left + insetX,
      pRight: playerRect.right - stageRect.left - insetX,
    };
  }, []);

  const showSprite = useCallback((idx: number) => {
    if (stateRef.current.activeSpriteIdx === idx) return;
    stateRef.current.activeSpriteIdx = idx;
    if (idleWrapRef.current) {
      idleWrapRef.current.style.opacity = idx === -1 ? "1" : "0";
    }
    for (let i = 0; i < ACTION_SPRITES.length; i++) {
      const el = spriteImgRefs.current[i];
      if (el) {
        el.style.opacity = i === idx ? "1" : "0";
      }
    }
  }, []);

  useEffect(() => {
    window.addEventListener("resize", measureBounds, { passive: true });
    return () => window.removeEventListener("resize", measureBounds);
  }, [measureBounds]);

  const startGame = useCallback(() => {
    hasPlayedRef.current = true;
    measureBounds();
    stateRef.current = {
      y: 0,
      vy: JUMP_VELOCITY,
      speed: BASE_SPEED,
      nextId: 1,
      spawnedCount: 0,
      runnerStopped: false,
      spawnTimer: 0.85,
      runTimer: 0,
      runStep: 0,
      punchTimer: 0,
      activeSpriteIdx: -1,
      obstacles: [],
      lastTime: performance.now(),
    };
    setObstacleList([]);
    setMode("playing");
    showSprite(6); // Jump pose immediately on initial jump
  }, [measureBounds, showSprite]);

  const jump = useCallback(() => {
    if (mode === "idle") {
      startGame();
      return;
    }
    const s = stateRef.current;
    // If AdrianMan already stopped running while the 5th obstacle glides off-screen, retrigger a fresh 5-obstacle wave
    if (s.runnerStopped) {
      s.runnerStopped = false;
      s.spawnedCount = 0;
      s.spawnTimer = 0.85;
      s.speed = BASE_SPEED;
      s.vy = JUMP_VELOCITY;
      showSprite(6);
      return;
    }
    if (s.y <= 1) {
      s.vy = JUMP_VELOCITY;
    }
  }, [mode, startGame, showSprite]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "ArrowUp") {
        if (mode === "idle") {
          // Retrigger with Space/ArrowUp once user has discovered the game and is in the hero section
          if (!hasPlayedRef.current || window.scrollY > window.innerHeight * 0.5) {
            return;
          }
        }
        e.preventDefault();
        jump();
      } else if (e.code === "Escape" && mode === "playing") {
        setMode("idle");
        setObstacleList([]);
        stateRef.current.obstacles = [];
        stateRef.current.y = 0;
        stateRef.current.punchTimer = 0;
        stateRef.current.runnerStopped = false;
        if (playerRef.current) {
          playerRef.current.style.transform = "translate3d(0, 0, 0)";
        }
        showSprite(-1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mode, jump, showSprite]);

  useEffect(() => {
    if (mode !== "playing") return;

    measureBounds();
    let rafId = 0;

    const tick = (now: number) => {
      const s = stateRef.current;
      const dt = Math.min((now - s.lastTime) / 1000, 0.05);
      s.lastTime = now;

      // Player vertical physics
      s.vy += GRAVITY * dt;
      s.y += s.vy * dt;
      if (s.y < 0) {
        s.y = 0;
        s.vy = 0;
      }

      // Run-cycle & punch timers (purely in-memory, zero React re-renders)
      s.runTimer += dt;
      if (s.runTimer >= 0.105) {
        s.runTimer %= 0.105;
        s.runStep = (s.runStep + 1) % RUN_SEQ.length;
      }
      if (s.punchTimer > 0) {
        s.punchTimer = Math.max(0, s.punchTimer - dt);
      }

      s.speed = Math.min(MAX_SPEED, s.speed + 12 * dt);

      const { stageWidth: rawW, pLeft, pRight } = boundsRef.current;
      const stageWidth = rawW || window.innerWidth;
      const pCenter = (pLeft + pRight) / 2;

      let listChanged = false;

      // Spawn up to OBSTACLES_PER_RUN obstacles from right edge (first obstacle is always a cactus)
      if (s.spawnedCount < OBSTACLES_PER_RUN) {
        s.spawnTimer -= dt;
        if (s.spawnTimer <= 0) {
          const spec =
            s.spawnedCount === 0
              ? OBSTACLE_SPECS[0]
              : OBSTACLE_SPECS[
                  Math.floor(Math.random() * OBSTACLE_SPECS.length)
                ];
          s.spawnedCount += 1;
          s.obstacles.push({
            id: s.nextId++,
            x: stageWidth + 40,
            y: 0,
            vx: -s.speed,
            vy: 0,
            rot: 0,
            vrot: 0,
            kicked: false,
            width: spec.width,
            height: spec.height,
            kind: spec.kind,
          });
          listChanged = true;
          const minGap = Math.max(0.95, 1.65 - (s.speed - BASE_SPEED) / 700);
          s.spawnTimer = minGap + Math.random() * 0.8;
        }
      }

      // Update obstacles in place & write GPU transforms directly to DOM
      const surviving: Obstacle[] = [];
      for (let i = 0; i < s.obstacles.length; i++) {
        const obs = s.obstacles[i];
        if (obs.kicked) {
          obs.vy += GRAVITY * 0.65 * dt;
          obs.x += obs.vx * dt;
          obs.y += obs.vy * dt;
          obs.rot += obs.vrot * dt;
        } else {
          const nextX = obs.x - s.speed * dt;
          const oLeft = nextX + 4;
          const oRight = nextX + obs.width - 4;
          const oCenter = (oLeft + oRight) / 2;
          const oTop = obs.height - 4;

          if (
            pRight > 0 &&
            pRight + 8 > oLeft &&
            pLeft < oRight &&
            s.y < oTop
          ) {
            if (oCenter >= pCenter && s.y < oTop * 0.55) {
              s.punchTimer = 0.14;
            }
            obs.x = nextX + 14;
            obs.y = Math.max(14, s.y * 0.4);
            obs.vx = 980 + Math.random() * 250;
            obs.vy = 540 + Math.random() * 180;
            obs.vrot = 720 + Math.random() * 360;
            obs.kicked = true;
          } else {
            obs.x = nextX;
          }
        }

        const alive =
          obs.x + obs.width > -80 &&
          obs.x < stageWidth + 180 &&
          obs.y > -220;

        if (alive) {
          surviving.push(obs);
          const el = obstacleElsRef.current.get(obs.id);
          if (el) {
            el.style.transform = obs.kicked
              ? `translate3d(${obs.x}px, ${-obs.y}px, 0) rotate(${obs.rot}deg)`
              : `translate3d(${obs.x}px, 0, 0)`;
          }
        } else {
          listChanged = true;
        }
      }
      s.obstacles = surviving;

      const allPassedOrPunched =
        s.spawnedCount >= OBSTACLES_PER_RUN &&
        s.obstacles.every((o) => o.kicked || o.x + o.width < pLeft - 12);

      if (allPassedOrPunched && s.y <= 0 && s.punchTimer <= 0) {
        s.runnerStopped = true;
      }

      if (s.runnerStopped) {
        if (playerRef.current) {
          playerRef.current.style.transform = "translate3d(0, 0, 0)";
        }
        showSprite(-1);
        if (s.obstacles.length === 0) {
          setObstacleList([]);
          setMode("idle");
          return;
        }
      } else {
        // Update player GPU transform & visible pre-decoded sprite directly on DOM
        const isJumping = s.y > 1;
        const isPunching = !isJumping && s.punchTimer > 0;
        if (playerRef.current) {
          const lungeX = isPunching ? 8 : 0;
          playerRef.current.style.transform = `translate3d(${lungeX}px, ${-s.y}px, 0)`;
        }

        const targetSprite = isJumping
          ? 6
          : isPunching
            ? RUN_PUNCH_SEQ[s.runStep]
            : RUN_SEQ[s.runStep];
        showSprite(targetSprite);
      }

      if (listChanged) {
        setObstacleList([...s.obstacles]);
      }

      rafId = requestAnimationFrame(tick);
    };

    stateRef.current.lastTime = performance.now();
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [mode, measureBounds, showSprite]);

  const isActive = mode === "playing";

  return (
    <div
      ref={stageRef}
      className={`adrian-runner-seamless ${isActive ? "is-active" : ""}`}
      onPointerDown={
        isActive
          ? (e) => {
              if (e.isPrimary) jump();
            }
          : undefined
      }
    >
      <div className="adrian-runner-track">
        {!introDone && (
          <>
            <motion.div
              className="megaman-beam"
              aria-hidden="true"
              initial={{ y: "-100vh", scaleX: 1, scaleY: 1.6, opacity: 0 }}
              animate={{
                y: ["-100vh", "-100vh", "0vh", "0vh"],
                scaleX: [1, 1, 1, 2],
                scaleY: [1.6, 1.6, 1.05, 0.12],
                opacity: [0, 0.85, 0.85, 0],
              }}
              transition={{
                delay: 1.25,
                duration: 0.36,
                times: [0, 0.05, 0.68, 1],
                ease: "easeIn",
              }}
            />
            <motion.div
              className="megaman-flash"
              aria-hidden="true"
              initial={{ scaleX: 0.2, opacity: 0 }}
              animate={{ scaleX: [0.2, 1.2, 0.7], opacity: [0, 0.65, 0] }}
              transition={{
                delay: 1.48,
                duration: 0.22,
                times: [0, 0.45, 1],
                ease: "easeOut",
              }}
            />
          </>
        )}

        <button
          ref={playerRef}
          type="button"
          className="adrian-avatar-trigger"
          onPointerDown={(e) => {
            e.stopPropagation();
            e.preventDefault();
            jump();
          }}
          onClick={(e) => {
            e.stopPropagation();
            // Keyboard Enter/Space fallback (pointer taps already handled in onPointerDown)
            if (e.detail === 0) jump();
          }}
          title="Click to jump!"
          aria-label="AdrianMan avatar — click or press Space to jump"
        >
          <motion.div
            className="megaman-avatar-wrap"
            initial={{ opacity: 0, scaleX: 0.18, scaleY: 1.45 }}
            animate={{
              opacity: [0, 1, 1],
              scaleX: [0.18, 1.16, 1],
              scaleY: [1.45, 0.85, 1],
            }}
            transition={{
              delay: 1.46,
              duration: 0.28,
              times: [0, 0.55, 1],
              ease: "easeOut",
            }}
            onAnimationComplete={() => setIntroDone(true)}
          >
            <div ref={idleWrapRef} className="adrian-sprite-idle">
              {avatar}
            </div>
            {ACTION_SPRITES.map((src, idx) => (
              <img
                key={src}
                ref={(el) => {
                  spriteImgRefs.current[idx] = el;
                }}
                src={src}
                alt=""
                aria-hidden="true"
                width={200}
                height={200}
                className="adrian-sprite-layer"
                decoding="async"
                loading="eager"
                draggable={false}
              />
            ))}
          </motion.div>
        </button>

        {obstacleList.map((obs) => (
          <div
            key={obs.id}
            ref={(el) => {
              if (el) {
                obstacleElsRef.current.set(obs.id, el);
              } else {
                obstacleElsRef.current.delete(obs.id);
              }
            }}
            className="adrian-runner-obstacle"
            style={{
              width: obs.width,
              height: obs.height,
              transform: obs.kicked
                ? `translate3d(${obs.x}px, ${-obs.y}px, 0) rotate(${obs.rot}deg)`
                : `translate3d(${obs.x}px, 0, 0)`,
            }}
          >
            {renderObstacle(obs.kind)}
          </div>
        ))}
      </div>
    </div>
  );
}
