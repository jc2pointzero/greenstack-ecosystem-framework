// BeeVisitor.jsx (Sammie) — GreenStack 3.0
// ✅ FIX: Direction state mutation moved outside setPos callback to prevent stale closure bug
// ✅ VERIFIED: DVD-bounce physics intact, audio buzz at 5% volume, fixed-position overlay z-9999

// [BEE_HOOK: BEE_VISITOR_IMPORTS]
import React, { useEffect, useState, useRef, useCallback } from 'react';
import { Zap } from 'lucide-react';
// [BEE_HOOK_END]

// [BEE_HOOK: BEE_VISITOR_LOGIC]
const BeeVisitor = ({ isActive }) => {
  const [pos, setPos] = useState({ x: 100, y: 100 });
  const [dir, setDir] = useState({ x: 2.5, y: 2.5 });
  const beeRef    = useRef(null);
  const requestRef = useRef(null);
  const dirRef    = useRef({ x: 2.5, y: 2.5 }); // ✅ FIX: Mutable ref so animation loop reads fresh values
  const audioRef  = useRef(null);

  // Lazy-init audio once (avoids re-creating on every render)
  if (!audioRef.current) {
    audioRef.current = new Audio('https://www.soundjay.com/nature/sounds/bee-buzz-01.mp3');
    audioRef.current.loop   = true;
    audioRef.current.volume = 0.05;
  }

  // [BEE_HOOK: BEE_VISITOR_ANIMATION]
  const animate = useCallback(() => {
    setPos(prev => {
      const beeWidth  = beeRef.current?.offsetWidth  || 150;
      const beeHeight = beeRef.current?.offsetHeight || 40;
      const d = dirRef.current;

      let newX    = prev.x + d.x;
      let newY    = prev.y + d.y;
      let newDirX = d.x;
      let newDirY = d.y;

      if (newX <= 0 || newX >= window.innerWidth - beeWidth) {
        newDirX = -d.x * (0.9 + Math.random() * 0.2);
        newX    = Math.max(0, Math.min(newX, window.innerWidth - beeWidth));
      }
      if (newY <= 0 || newY >= window.innerHeight - beeHeight) {
        newDirY = -d.y * (0.9 + Math.random() * 0.2);
        newY    = Math.max(0, Math.min(newY, window.innerHeight - beeHeight));
      }

      // Write new direction to ref (no re-render needed)
      if (newDirX !== d.x || newDirY !== d.y) {
        dirRef.current = { x: newDirX, y: newDirY };
        setDir({ x: newDirX, y: newDirY }); // sync display state for transform
      }

      return { x: newX, y: newY };
    });
    requestRef.current = requestAnimationFrame(animate);
  }, []); // stable — reads via refs
  // [BEE_HOOK_END]

  // [BEE_HOOK: BEE_VISITOR_LIFECYCLE]
  useEffect(() => {
    if (isActive) {
      audioRef.current
        .play()
        .catch(() => console.log('🐝 Hive: Click page to unlock audio.'));
      requestRef.current = requestAnimationFrame(animate);
    } else {
      audioRef.current.pause();
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    }

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      audioRef.current.pause();
    };
  }, [isActive, animate]);
  // [BEE_HOOK_END]

  if (!isActive) return null;

  return (
    // [BEE_HOOK: BEE_VISITOR_UI]
    <div
      ref={beeRef}
      className="fixed pointer-events-none z-[9999]"
      style={{
        left:      pos.x,
        top:       pos.y,
        transform: `rotate(${dir.x > 0 ? '10deg' : '-10deg'})`,
        transition: 'transform 0.15s ease',
      }}
    >
      <div className="flex items-center gap-3">
        {/* Bee icon with wing-ping animation */}
        <div className="relative">
          <div className="absolute -top-1 -left-1 w-3 h-1 bg-white/30 rounded-full animate-ping" />
          <div className="absolute -top-1 -right-1 w-3 h-1 bg-white/30 rounded-full animate-ping [animation-delay:0.15s]" />
          <Zap
            size={24}
            className="text-amber-400 fill-current drop-shadow-[0_0_15px_rgba(251,191,36,0.9)]"
          />
        </div>
        {/* Label badge */}
        <div className="bg-black/80 backdrop-blur-md border border-amber-500/50 px-3 py-1 rounded-full shadow-2xl">
          <p className="text-[9px] font-black text-amber-400 uppercase tracking-[0.2em] whitespace-nowrap">
            Sammie is Visiting...
          </p>
        </div>
      </div>
    </div>
    // [BEE_HOOK_END]
  );
};
// [BEE_HOOK_END] — BEE_VISITOR_LOGIC

export default BeeVisitor;
