import './index.css';

import { navigateTo } from '@devvit/web/client';
import { context, requestExpandedMode } from '@devvit/web/client';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

export const Splash = () => {
  return (
  <div className="relative h-screen w-screen overflow-hidden" style={{ background: 'var(--paper)' }}>
    <img
      className="absolute inset-0 w-full h-full object-cover"
      src="/cover.jpg"
      alt="Fieldwork"
    />
    <button
      className="absolute inset-0 flex items-end justify-center pb-8 cursor-pointer bg-transparent border-none"
      onClick={(e) => requestExpandedMode(e.nativeEvent, 'game')}
    >
      <span
        className="flex items-center h-10 px-5 rounded-full text-lg"
        style={{ background: 'var(--ink)', color: 'var(--paper)', fontFamily: 'var(--hand)' }}
      >
      </span>
    </button>
  </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);
