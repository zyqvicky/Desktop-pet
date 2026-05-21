import React, { useEffect, useState } from 'react';

function TeaserCursor() {
  const [pos, setPos] = useState({ x: -100, y: -100 });

  useEffect(() => {
    const handleMove = (e) => setPos({ x: e.clientX, y: e.clientY });
    document.addEventListener('mousemove', handleMove);
    return () => document.removeEventListener('mousemove', handleMove);
  }, []);

  return (
    <div
      className="
        fixed z-10001 pointer-events-none select-none
        text-3xl drop-shadow-md
      "
      style={{
        left: `${pos.x}px`,
        top: `${pos.y}px`,
        transform: 'translate(-50%, -100%) rotate(-25deg)',
      }}
    >
      🥩
    </div>
  );
}

export default TeaserCursor;
