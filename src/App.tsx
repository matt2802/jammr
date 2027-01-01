import { useEffect, useRef } from 'react';
import { SessionProvider, useSession } from './session';
import { useHashRoute } from './routing';
import { HomePage } from './pages/HomePage';
import { JamPage } from './pages/JamPage';
import { LearnPage } from './pages/LearnPage';
import './App.css';

function CurrentPage() {
  const route = useHashRoute();
  const { started } = useSession().session;
  const address = route.page === 'learn' ? `learn/${route.topic}` : route.page;

  // Going to another page starts it at the top with its heading focused; first load doesn't.
  // The jam page has no heading until a jam has started, so that is when this runs again.
  const arrivedAt = useRef(address);
  useEffect(() => {
    const heading = document.querySelector('h1');
    if (arrivedAt.current === address || !heading) return;
    arrivedAt.current = address;
    window.scrollTo(0, 0);
    heading.focus({ preventScroll: true });
  }, [address, started]);

  if (route.page === 'jam') return <JamPage />;
  if (route.page === 'learn') return <LearnPage topic={route.topic} />;
  return <HomePage />;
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
