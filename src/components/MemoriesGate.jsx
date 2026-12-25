import { useState } from 'react';
import { isMemoriesUnlocked } from '../lib/memories';
import { navigate } from '../lib/navigation';
import MemoriesPasswordOverlay from './MemoriesPasswordOverlay';
import MemoriesScreen from './MemoriesScreen';
import styles from './MemoriesScreen.module.css';

export default function MemoriesGate() {
  const [unlocked, setUnlocked] = useState(isMemoriesUnlocked);

  if (unlocked) {
    return <MemoriesScreen />;
  }

  return (
    <div className={styles.container}>
      <MemoriesPasswordOverlay
        onUnlock={() => setUnlocked(true)}
        onCancel={() => {
          navigate('/');
        }}
      />
    </div>
  );
}
