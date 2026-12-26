import { useEffect, useState } from 'react';

const COLORS = ['#4a35c8', '#8b7aee', '#f2a516', '#fcc650', '#10b981'];
export const Confetti = ({ onComplete }: { onComplete: () => void }) => {
  const [bits] = useState(() => Array.from({ length: 50 }, (_, i) => ({ id: i, x: Math.random() * 100, color: COLORS[i % COLORS.length], delay: Math.random() * 0.5, time: 2 + Math.random() })));
  useEffect(() => { const t = setTimeout(onComplete, 3200); return () => clearTimeout(t); }, [onComplete]);
  return (
    <div className="pointer-events-none fixed inset-0 z-[100] overflow-hidden motion-reduce:hidden" aria-hidden="true">
      {bits.map(b => <div key={b.id} className="hex absolute -top-6 h-4 w-3.5" style={{ left: `${b.x}%`, backgroundColor: b.color, animation: `confetti-fall ${b.time}s linear ${b.delay}s both` }} />)}
      <style>{'@keyframes confetti-fall { to { transform: translateY(110vh) rotate(540deg); opacity: 0; } }'}</style>
    </div>
  );
};
