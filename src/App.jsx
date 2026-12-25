import CelebrationScreen from './components/CelebrationScreen';
import MemoriesGate from './components/MemoriesGate';
import ResetScreen from './components/ResetScreen';

export default function App() {
  if (window.location.pathname === '/reset') {
    return <ResetScreen />;
  }

  const isMemories = window.location.pathname === '/memories';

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
