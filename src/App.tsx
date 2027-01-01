import { SessionProvider } from './session';
import { KeyPicker } from './components/KeyPicker';
import { ChordPalette } from './components/ChordPalette';
import { ChordStrip } from './components/ChordStrip';
import { PentatonicBoard } from './components/PentatonicBoard';
import './App.css';

/**
 * The Jam Sheet: pick a key, add its chords to a progression, see a CAGED grip for each,
 * and solo over the pentatonic board underneath.
 */
function App() {
  return (
    <SessionProvider>
      <main className="jam-sheet">
        <h1 className="jam-sheet__title">jammr</h1>
        <KeyPicker />
        <ChordPalette />
        <ChordStrip />
        <PentatonicBoard />
      </main>
    </SessionProvider>
  );
}

export default App;
