import { SessionProvider } from './session';
import { SetupBar } from './components/SetupBar';
import { ChordPalette } from './components/ChordPalette';
import { ChordStrip } from './components/ChordStrip';
import { PentatonicBoard } from './components/PentatonicBoard';
import './App.css';

/**
 * The Jam Sheet. Phase 3 wires Layers 1 + 2 — setup bar, "start from key" palette, and
 * the CAGED chord strip; Phase 4 adds Layer 3, the full-neck pentatonic board. The hints
 * panel and session menu land in later phases.
 */
function App() {
  return (
    <SessionProvider>
      <main className="jam-sheet">
        <h1 className="jam-sheet__title">jammr</h1>
        <SetupBar />
        <ChordPalette />
        <ChordStrip />
        <PentatonicBoard />
      </main>
    </SessionProvider>
  );
}

export default App;
