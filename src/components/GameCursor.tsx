import React, { useEffect, useRef, useState } from 'react';

interface GameCursorProps {
  enabled: boolean; // only active when in Cursor Mode (not in locked camera mode)
}

export const GameCursor: React.FC<GameCursorProps> = ({ enabled }) => {
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const [isPointer, setIsPointer] = useState(false);
  const [isClicking, setIsClicking] = useState(false);

  useEffect(() => {
    if (!enabled) {
      if (cursorRef.current) cursorRef.current.style.display = 'none';
      return;
    }

    const handleMouseMove = (e: MouseEvent) => {
      if (cursorRef.current) {
        cursorRef.current.style.display = 'block';
        cursorRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      }

      try {
        const target = e.target as HTMLElement | null;
        if (target && typeof target.closest === 'function') {
          const isClickable =
            target.tagName === 'BUTTON' ||
            target.tagName === 'A' ||
            target.closest('button') !== null ||
            target.closest('[role="button"]') !== null ||
            (target.classList && target.classList.contains('cursor-pointer'));
          setIsPointer(Boolean(isClickable));
        }
      } catch {
        // Prevent cross-origin inspection errors
      }
    };

    const handleMouseDown = () => setIsClicking(true);
    const handleMouseUp = () => setIsClicking(false);
    const handleMouseLeave = () => {
      if (cursorRef.current) cursorRef.current.style.display = 'none';
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mousedown', handleMouseDown, { passive: true });
    window.addEventListener('mouseup', handleMouseUp, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave, { passive: true });

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={cursorRef}
      className="pointer-events-none fixed top-0 left-0 z-50 select-none will-change-transform"
      style={{
        display: 'none',
        transform: 'translate3d(-100px, -100px, 0)',
      }}
    >
      {/* RPG / Roblox style custom arrow pointer */}
      <div
        className={`relative transition-transform duration-75 ${
          isClicking ? 'scale-90 -translate-y-0.5' : isPointer ? 'scale-110' : 'scale-100'
        }`}
      >
        <svg
          width="26"
          height="26"
          viewBox="0 0 28 28"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)] filter"
        >
          {/* Outer stroke */}
          <path
            d="M3 3L11 25L15 15L25 11L3 3Z"
            fill={isPointer ? '#F59E0B' : '#0284C7'}
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Inner jewel shine */}
          <path
            d="M6 6L11 18L13.5 12.5L19 10L6 6Z"
            fill={isPointer ? '#FDE047' : '#38BDF8'}
          />
        </svg>

        {/* Hover ring pulse when over hotbar or buttons */}
        {isPointer && (
          <div className="absolute -top-1 -left-1 w-6 h-6 rounded-full border border-amber-300 animate-ping opacity-60 pointer-events-none" />
        )}
      </div>
    </div>
  );
};

