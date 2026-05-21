import React from 'react';

const KIND_STYLES = {
  chat: '',
  greeting: 'ring-2 ring-amber-300/60',
  reminder: 'ring-2 ring-rose-400/70',
};

const KIND_ICON = {
  chat: '',
  greeting: '☀️ ',
  reminder: '⏰ ',
};

function SpeechBubble({ bubble }) {
  if (!bubble) return null;
  const kindStyle = KIND_STYLES[bubble.kind] || '';
  const icon = KIND_ICON[bubble.kind] || '';

  return (
    <div className="absolute -top-10 left-1/2 -translate-x-1/2 pointer-events-none flex flex-col items-center animate-menu-appear">
      <div
        className={`
          relative
          px-3 py-1.5
          rounded-2xl
          pet-surface-strong backdrop-blur-md
          pet-text
          pet-shadow
          text-xs font-medium
          whitespace-nowrap
          max-w-60
          ${kindStyle}
        `}
        style={{ border: '1px solid var(--pet-border)' }}
      >
        {icon}
        {bubble.text}
      </div>
      <div
        className="w-2 h-2 -mt-1 rotate-45 pet-surface-strong"
        style={{ border: '1px solid var(--pet-border)', borderTop: 'none', borderLeft: 'none' }}
      />
    </div>
  );
}

export default SpeechBubble;
