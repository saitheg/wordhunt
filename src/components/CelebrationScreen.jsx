import { useState } from 'react';
import { useTimer } from '../hooks/useTimer';
import { navigate } from '../lib/navigation';
import MemoriesPasswordOverlay from './MemoriesPasswordOverlay';
import styles from './CelebrationScreen.module.css';

export default function CelebrationScreen() {
  const { days, hours, minutes, seconds } = useTimer();
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className={styles.container}>
      {/* Background watermark logo */}
      <div className={styles.watermark}></div>

      <div className={styles.content}>
        <h1 className={`heading-font ${styles.title}`}>
          We've been together for
        </h1>

        <div className={styles.timerGrid}>
          <div className={styles.timeBox}>
            <span className={styles.value}>{days}</span>
            <span className={styles.label}>Days</span>
          </div>
          <div className={styles.timeBox}>
            <span className={styles.value}>{hours}</span>
            <span className={styles.label}>Hours</span>
          </div>
          <div className={styles.timeBox}>
            <span className={styles.value}>{minutes}</span>
            <span className={styles.label}>Minutes</span>
          </div>
          <div className={styles.timeBox}>
            <span className={styles.value}>{seconds}</span>
            <span className={styles.label}>Seconds</span>
          </div>
        </div>

        <button
          className={styles.memoriesButton}
          type="button"
          onClick={() => setShowPassword(true)}
        >
          memories
        </button>
      </div>

      {showPassword && (
        <MemoriesPasswordOverlay
          onUnlock={() => {
            navigate('/memories');
          }}
          onCancel={() => setShowPassword(false)}
        />
      )}
    </div>
  );
}
