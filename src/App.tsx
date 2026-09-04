import { Fretboard } from './components/Fretboard';
import { fixtureDiagrams } from './fixtures/diagrams';
import './App.css';

/**
 * Temporary fixtures gallery for Phase 1 — proves out <Fretboard> with sample
 * diagrams. Gets replaced by the real Jam Sheet (setup bar, chord strip,
 * pentatonic board) in later phases.
 */
function App() {
  return (
    <main className="fixtures">
      <h1>jammr — Fretboard fixtures</h1>
      {fixtureDiagrams.map(({ title, description, props }) => (
        <section key={title} className="fixtures__item">
          <h2>{title}</h2>
          <p>{description}</p>
          <Fretboard {...props} />
        </section>
      ))}
    </main>
  );
}

export default App;
