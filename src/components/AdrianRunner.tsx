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

const RUN_SVGS = [
  "/AdrianManRun1.svg",
  "/AdrianManRun2.svg",
  "/AdrianManRun3.svg",
  "/AdrianManRun2.svg",
];

const RUN_PUNCH_SVGS = [
  "/AdrianManRunPunch1.svg",
  "/AdrianManRunPunch2.svg",
  "/AdrianManRunPunch3.svg",
  "/AdrianManRunPunch2.svg",
];

const OBSTACLE_SPECS: Array<{ kind: ObstacleKind; width: number; height: number }> = [
  { kind: "big-cactus", width: 88, height: 120 },
  { kind: "error-404", width: 104, height: 82 },
  { kind: "server-fire", width: 82, height: 112 },
  { kind: "heavy-bag", width: 66, height: 118 },
];

const PixelBigCactus = () => (
  <svg viewBox="0 0 36 48" width="88" height="120" aria-hidden="true">
    {/* Tall main cactus */}
    <rect x="11" y="2" width="7" height="46" fill="#0b2b26" />
    <rect x="3" y="12" width="5" height="14" fill="#0b2b26" />
    <rect x="5" y="22" width="7" height="4" fill="#0b2b26" />
    <rect x="20" y="16" width="5" height="12" fill="#0b2b26" />
    <rect x="17" y="24" width="6" height="4" fill="#0b2b26" />
    {/* Smaller side cactus */}
    <rect x="27" y="20" width="5" height="28" fill="#445D48" />
    <rect x="23" y="28" width="4" height="8" fill="#445D48" />
    <rect x="32" y="26" width="4" height="9" fill="#445D48" />
  </svg>
);

const PixelError404 = () => (
  <svg viewBox="0 0 42 32" width="104" height="82" aria-hidden="true">
    {/* Window frame */}
    <rect x="1" y="1" width="40" height="30" fill="#ffffff" stroke="#1971c2" strokeWidth="2" />
    {/* Title bar */}
    <rect x="1" y="1" width="40" height="7" fill="#1971c2" />
    <rect x="4" y="3" width="3" height="3" fill="#d0ebff" />
    <rect x="9" y="3" width="3" height="3" fill="#d0ebff" />
    <rect x="35" y="3" width="3" height="3" fill="#ff6b6b" />
    {/* Pixel "404" */}
    {/* First 4 */}
    <rect x="5" y="12" width="2" height="7" fill="#1864ab" />
    <rect x="5" y="17" width="8" height="2" fill="#1864ab" />
    <rect x="11" y="12" width="2" height="14" fill="#1864ab" />
    {/* 0 */}
    <rect x="17" y="12" width="8" height="2" fill="#1864ab" />
    <rect x="17" y="24" width="8" height="2" fill="#1864ab" />
    <rect x="17" y="12" width="2" height="14" fill="#1864ab" />
    <rect x="23" y="12" width="2" height="14" fill="#1864ab" />
    {/* Second 4 */}
    <rect x="29" y="12" width="2" height="7" fill="#1864ab" />
    <rect x="29" y="17" width="8" height="2" fill="#1864ab" />
    <rect x="35" y="12" width="2" height="14" fill="#1864ab" />
  </svg>
);

const PixelServerFire = () => (
  <svg viewBox="0 0 32 44" width="82" height="112" aria-hidden="true">
    {/* Pixel flames on top */}
    <rect x="13" y="1" width="4" height="5" fill="#f08c00" />
    <rect x="9" y="4" width="4" height="6" fill="#e8590c" />
    <rect x="17" y="5" width="5" height="6" fill="#e8590c" />
    <rect x="11" y="7" width="8" height="6" fill="#f59f00" />
    <rect x="13" y="9" width="4" height="4" fill="#ffe066" />
    {/* Server rack chassis (grey) */}
    <rect x="4" y="13" width="24" height="30" fill="#495057" />
    <rect x="6" y="16" width="20" height="6" fill="#868e96" />
    <rect x="6" y="25" width="20" height="6" fill="#868e96" />
    <rect x="6" y="34" width="20" height="6" fill="#868e96" />
    {/* Status LEDs */}
    <rect x="8" y="18" width="2" height="2" fill="#ff6b6b" />
    <rect x="12" y="18" width="2" height="2" fill="#ffe066" />
    <rect x="8" y="27" width="2" height="2" fill="#ff6b6b" />
    <rect x="8" y="36" width="2" height="2" fill="#51cf66" />
    {/* Vents */}
    <rect x="18" y="18" width="6" height="2" fill="#343a40" />
    <rect x="18" y="27" width="6" height="2" fill="#343a40" />
    <rect x="18" y="36" width="6" height="2" fill="#343a40" />
  </svg>
);

const PixelHeavyBag = () => (
  <svg viewBox="0 0 26 46" width="66" height="118" aria-hidden="true">
    {/* Hanging chain & ring */}
    <rect x="11" y="1" width="4" height="3" fill="#6c757d" />
    <rect x="9" y="4" width="2" height="6" fill="#6c757d" />
    <rect x="15" y="4" width="2" height="6" fill="#6c757d" />
    {/* Red bag body */}
    <rect x="5" y="10" width="16" height="34" fill="#c92a2a" />
    <rect x="7" y="10" width="3" height="34" fill="#fa5252" />
    {/* Target band */}
    <rect x="5" y="20" width="16" height="6" fill="#212529" />
    <rect x="7" y="22" width="12" height="2" fill="#ffffff" />
    {/* Bottom cap */}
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
  const [playerY, setPlayerY] = useState(0);
  const [isKicking, setIsKicking] = useState(false);
  const [obstacles, setObstacles] = useState<Obstacle[]>([]);
  const [introDone, setIntroDone] = useState(false);
  const [runStep, setRunStep] = useState(0);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<HTMLButtonElement | null>(null);
  const kickTimerRef = useRef<number | null>(null);

  const stateRef = useRef({
    y: 0,
    vy: 0,
    speed: BASE_SPEED,
    score: 0,
    kicks: 0,
    nextId: 1,
    spawnTimer: 0.9,
    obstacles: [] as Obstacle[],
    lastTime: 0,
  });

  const triggerKickAnim = useCallback(() => {
    setIsKicking(true);
    if (kickTimerRef.current) window.clearTimeout(kickTimerRef.current);
    kickTimerRef.current = window.setTimeout(() => setIsKicking(false), 140);
  }, []);

  useEffect(() => {
    for (const src of [
      "/AdrianManRun1.svg",
      "/AdrianManRun2.svg",
      "/AdrianManRun3.svg",
      "/AdrianManRunPunch1.svg",
      "/AdrianManRunPunch2.svg",
      "/AdrianManRunPunch3.svg",
      "/AdrianManJump.svg",
    ]) {
      const preload = new Image();
      preload.src = src;
    }
    return () => {
      if (kickTimerRef.current) window.clearTimeout(kickTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (mode !== "playing") return;
    setRunStep(0);
    const id = window.setInterval(() => {
      setRunStep((prev) => (prev + 1) % RUN_SVGS.length);
    }, 105);
    return () => window.clearInterval(id);
  }, [mode]);

  const startGame = useCallback(() => {
    stateRef.current = {
      y: 0,
      vy: JUMP_VELOCITY * 0.75,
      speed: BASE_SPEED,
      score: 0,
      kicks: 0,
      nextId: 1,
      spawnTimer: 0.85,
      obstacles: [],
      lastTime: performance.now(),
    };
    setPlayerY(0);
    setObstacles([]);
    setMode("playing");
  }, []);

  const jump = useCallback(() => {
    if (mode === "idle") {
      startGame();
      return;
    }
    if (stateRef.current.y <= 1) {
      stateRef.current.vy = JUMP_VELOCITY;
    }
  }, [mode, startGame]);

  useEffect(() => {
    if (mode === "idle") return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "ArrowUp") {
        e.preventDefault();
        jump();
      } else if (e.code === "Escape") {
        setMode("idle");
        setPlayerY(0);
        setObstacles([]);
        setIsKicking(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mode, jump]);

  useEffect(() => {
    if (mode !== "playing") return;

    let rafId = 0;

    const tick = (now: number) => {
      const s = stateRef.current;
      const dt = Math.min((now - s.lastTime) / 1000, 0.05);
      s.lastTime = now;

      // Player physics
      s.vy += GRAVITY * dt;
      s.y += s.vy * dt;
      if (s.y < 0) {
        s.y = 0;
        s.vy = 0;
      }

      // Speed & score progression
      s.speed = Math.min(MAX_SPEED, s.speed + 12 * dt);
      s.score += dt * 15;

      const stageWidth = stageRef.current?.clientWidth || window.innerWidth;

      // Spawn obstacles from right edge (first obstacle is always a cactus)
      s.spawnTimer -= dt;
      if (s.spawnTimer <= 0) {
        const spec =
          s.nextId === 1
            ? OBSTACLE_SPECS[0]
            : OBSTACLE_SPECS[Math.floor(Math.random() * OBSTACLE_SPECS.length)];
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
        const minGap = Math.max(0.95, 1.65 - (s.speed - BASE_SPEED) / 700);
        s.spawnTimer = minGap + Math.random() * 0.8;
      }

      // Measure actual rendered player position inside the stage
      let pLeft = 0;
      let pRight = 0;
      if (stageRef.current && playerRef.current) {
        const stageRect = stageRef.current.getBoundingClientRect();
        const playerRect = playerRef.current.getBoundingClientRect();
        const insetX = playerRect.width * 0.25;
        pLeft = playerRect.left - stageRect.left + insetX;
        pRight = playerRect.right - stageRect.left - insetX;
      }

      let punchedThisFrame = false;
      const pCenter = (pLeft + pRight) / 2;

      // Move obstacles & punch forward on front contact (ignore obstacles already under AdrianMan)
      s.obstacles = s.obstacles
        .map((obs) => {
          if (obs.kicked) {
            const nextVy = obs.vy + GRAVITY * 0.65 * dt;
            return {
              ...obs,
              x: obs.x + obs.vx * dt,
              y: obs.y + nextVy * dt,
              vy: nextVy,
              rot: obs.rot + obs.vrot * dt,
            };
          }

          const nextX = obs.x - s.speed * dt;
          const oLeft = nextX + 4;
          const oRight = nextX + obs.width - 4;
          const oCenter = (oLeft + oRight) / 2;
          const oTop = obs.height - 4;

          const isTouching =
            pRight > 0 &&
            pRight + 8 > oLeft &&
            pLeft < oRight &&
            s.y < oTop;

          if (isTouching) {
            const isFrontPunch = oCenter >= pCenter && s.y < oTop * 0.55;
            if (isFrontPunch) {
              punchedThisFrame = true;
            }
            s.kicks += 1;
            s.score += 10;
            return {
              ...obs,
              x: nextX + 14,
              y: Math.max(14, s.y * 0.4),
              vx: 980 + Math.random() * 250,
              vy: 540 + Math.random() * 180,
              vrot: 720 + Math.random() * 360,
              kicked: true,
            };
          }

          return { ...obs, x: nextX };
        })
        .filter(
          (obs) =>
            obs.x + obs.width > -60 &&
            obs.x < stageWidth + 160 &&
            obs.y > -200
        );

      if (punchedThisFrame) {
        triggerKickAnim();
      }

      setPlayerY(s.y);
      setObstacles([...s.obstacles]);

      rafId = requestAnimationFrame(tick);
    };

    stateRef.current.lastTime = performance.now();
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [mode, triggerKickAnim]);

  const isActive = mode === "playing";
  const isJumping = isActive && playerY > 1;

  return (
    <div
      ref={stageRef}
      className={`adrian-runner-seamless ${isActive ? "is-active" : ""}`}
      onClick={isActive ? jump : undefined}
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
          className={`adrian-avatar-trigger ${isKicking ? "is-kicking" : ""}`}
          style={{
            transform: `translateY(${-playerY}px) ${
              isKicking ? "translateX(8px)" : ""
            }`,
          }}
          onClick={(e) => {
            e.stopPropagation();
            jump();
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
            {isActive ? (
              <img
                src={
                  isJumping
                    ? "/AdrianManJump.svg"
                    : isKicking
                      ? RUN_PUNCH_SVGS[runStep]
                      : RUN_SVGS[runStep]
                }
                alt={
                  isJumping
                    ? "AdrianMan jumping"
                    : isKicking
                      ? "AdrianMan running and punching"
                      : "AdrianMan running"
                }
                width={200}
                height={200}
                id="adrianman-pic"
                style={{ objectFit: "contain" }}
                draggable={false}
              />
            ) : (
              avatar
            )}
          </motion.div>
        </button>

        {obstacles.map((obs) => (
          <div
            key={obs.id}
            className="adrian-runner-obstacle"
            style={{
              left: obs.x,
              bottom: 2 + obs.y,
              width: obs.width,
              height: obs.height,
              transform: obs.kicked ? `rotate(${obs.rot}deg)` : undefined,
            }}
          >
            {renderObstacle(obs.kind)}
          </div>
        ))}
      </div>
    </div>
  );
}
