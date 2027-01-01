import { SessionProvider } from './session';
import { useHashRoute } from './routing';
import { HomePage } from './pages/HomePage';
import { JamPage } from './pages/JamPage';
import './App.css';

function CurrentPage() {
  // Learn addresses show home until the wiki is built.
  return useHashRoute().page === 'jam' ? <JamPage /> : <HomePage />;
}

/** One session sits above every page, so moving between them keeps the jam. */
function App() {
  return (
    <SessionProvider>
      <div className="jam-sheet">
        <CurrentPage />
      </div>
    </SessionProvider>
  );
}

export default App;
