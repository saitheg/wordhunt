import { useState } from 'react';
import { MEMORIES_PIN, unlockMemories } from '../lib/memories';
import styles from './MemoriesPasswordOverlay.module.css';

export default function MemoriesPasswordOverlay({ onUnlock, onCancel }) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    if (pin !== MEMORIES_PIN) {
      setError('incorrect pin');
      return;
    }

    unlockMemories();
    onUnlock();
  };

  return (
    <div className={styles.overlay}>
      <form className={`parchment ${styles.modal}`} onSubmit={handleSubmit}>
        <h2 className={`heading-font ${styles.title}`}>memories</h2>
        <p className={styles.message}>enter the pin to open this page</p>
        <input
          className={styles.input}
          type="password"
          inputMode="numeric"
          autoComplete="off"
          value={pin}
          onChange={(event) => {
            setPin(event.target.value);
            setError('');
          }}
          placeholder="Enter PIN"
          maxLength={4}
          autoFocus
        />
        <p className={styles.error}>{error}</p>
        <div className={styles.actions}>
          <button className={styles.btnOpen} type="submit">
            open
          </button>
          <button className={styles.btnCancel} type="button" onClick={onCancel}>
            cancel
          </button>
        </div>
      </form>
    </div>
  );
}
