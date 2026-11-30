import './index.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/caveat/400.css';
import '@fontsource/caveat/600.css';
import '@fontsource/ibm-plex-mono/400.css';
import './journal.css';
import IslandGame from './IslandGame';

export const App = () => {
  return (
    <div className="flex relative flex-col justify-center items-center min-h-screen gap-4">
      <IslandGame />
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
