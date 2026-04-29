import { useEffect, useState } from "react";

type Particle = {
  id: number;
  x: number;
  points: number;
  drift: number;
  size: "sm" | "md" | "lg";
};

type PointsAnimationProps = {
  points: number | null;
  onComplete?: () => void;
};

export function PointsAnimation({ points, onComplete }: PointsAnimationProps) {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    if (!points) return;

    const count = Math.min(points / 100 + 3, 8);
    const newParticles: Particle[] = Array.from({ length: count }, (_, i) => ({
      id: Date.now() + i,
      x: 34 + Math.random() * 28,
      points,
      drift: -18 + Math.random() * 36,
      size: i % 3 === 0 ? "lg" : i % 2 === 0 ? "md" : "sm",
    }));

    setParticles(newParticles);

    const timeout = setTimeout(() => {
      setParticles([]);
      onComplete?.();
    }, 1700);

    return () => clearTimeout(timeout);
  }, [points]);

  if (particles.length === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      <div className="absolute left-1/2 top-[42%] -translate-x-1/2 animate-float-up rounded-full border border-yellow-200 bg-white/95 px-5 py-3 text-3xl font-black text-yellow-500 shadow-2xl shadow-yellow-200/70">
        +{points}
      </div>
      {particles.map((p, i) => (
        <div
          key={p.id}
          className="absolute bottom-1/3 animate-float-up rounded-full bg-yellow-100/90 px-3 py-1 font-bold text-yellow-600 drop-shadow"
          style={{
            left: `${p.x + i * 3}%`,
            marginLeft: `${p.drift}px`,
            animationDelay: `${i * 100}ms`,
            fontSize: p.size === "lg" ? "1.25rem" : p.size === "md" ? "1rem" : "0.875rem",
          }}
        >
          +{p.points}
        </div>
      ))}
    </div>
  );
}
