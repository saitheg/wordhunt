import { useEffect, useState } from 'react';
import CelebrationScreen from './components/CelebrationScreen';
import MemoriesGate from './components/MemoriesGate';
import ResetScreen from './components/ResetScreen';

export default function App() {
  const [path, setPath] = useState(() => window.location.pathname);

  useEffect(() => {
    const syncPath = () => setPath(window.location.pathname);
    window.addEventListener('popstate', syncPath);
    return () => window.removeEventListener('popstate', syncPath);
  }, []);

  if (path === '/reset') {
    return <ResetScreen />;
  }

  const isMemories = path === '/memories';

  return (
    <div className="app-container">
      <div className="avatar-logo-bg"></div>
      
      {/* Background drifting particles */}
      <div className="particle">🍃</div>
      <div className="particle">✨</div>
      <div className="particle">🍂</div>
      <div className="particle">✨</div>
      <div className="particle">🍃</div>
      
      {isMemories ? <MemoriesGate /> : <CelebrationScreen />}
    </div>
  );
}
