import React, { useEffect, useState, useRef } from 'react';

const NOTES = ['🎵', '🎶', '♪', '♫', '🎼'];

let idSeq = 0;

function MusicNotes() {
  const [notes, setNotes] = useState([]);
  const notesRef = useRef(notes);
  notesRef.current = notes;

  useEffect(() => {
    const spawn = () => {
      const id = ++idSeq;
      const note = {
        id,
        emoji: NOTES[Math.floor(Math.random() * NOTES.length)],
        leftOffset: Math.random() * 40 - 20, // -20 ~ 20px
        drift: `${Math.random() * 60 - 30}px`,
        spin: `${Math.random() * 60 - 30}deg`,
      };
      setNotes((cur) => [...cur, note]);
      setTimeout(() => {
        setNotes((cur) => cur.filter((n) => n.id !== id));
      }, 2500);
    };

    spawn();
    const id = setInterval(spawn, 700);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="absolute -top-4 left-1/2 -translate-x-1/2 pointer-events-none">
      {notes.map((n) => (
        <span
          key={n.id}
          className="absolute text-xl animate-note-float"
          style={{
            left: `${n.leftOffset}px`,
            '--drift': n.drift,
            '--spin': n.spin,
          }}
        >
          {n.emoji}
        </span>
      ))}
    </div>
  );
}

export default MusicNotes;
