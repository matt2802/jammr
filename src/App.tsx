import { SessionProvider } from './session';
import { SetupBar } from './components/SetupBar';
import { ChordPalette } from './components/ChordPalette';
import { ChordStrip } from './components/ChordStrip';
import './App.css';

/**
 * The Jam Sheet. Phase 3 wires Layers 1 + 2 — setup bar, "start from key" palette, and
 * the CAGED chord strip. The pentatonic board, hints panel and session menu land in
 * later phases.
 */
function App() {
  return (
    <SessionProvider>
      <main className="jam-sheet">
        <h1 className="jam-sheet__title">jammr</h1>
        <SetupBar />
        <ChordPalette />
        <ChordStrip />
      </main>
    </SessionProvider>
  );
}

export default App;
