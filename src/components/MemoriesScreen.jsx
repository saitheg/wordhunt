import { useMemo, useRef, useState } from 'react';
import { useMemories } from '../hooks/useMemories';
import { formatMonthLabel, getMonthKey, groupMemoriesByMonth } from '../lib/memories';
import { navigate } from '../lib/navigation';
import styles from './MemoriesScreen.module.css';

function formatNextUpload(date) {
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export default function MemoriesScreen() {
  const fileInputRef = useRef(null);
  const [previewError, setPreviewError] = useState('');
  const {
    memories,
    loading,
    saving,
    error,
    addMemory,
    canUpload,
    nextUploadAt,
    refresh,
  } = useMemories();

  const currentMonthKey = getMonthKey();
  const grouped = useMemo(() => groupMemoriesByMonth(memories), [memories]);
  const currentMonth = grouped.find((group) => group.monthKey === currentMonthKey);
  const finishedMonths = grouped.filter((group) => group.monthKey < currentMonthKey);

  const handlePick = () => {
    setPreviewError('');
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setPreviewError('please choose a picture');
      return;
    }

    try {
      await addMemory(file);
    } catch {
      // Error text is already stored by the hook.
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.watermark}></div>

      <header className={styles.header}>
        <button
          className={styles.backButton}
          type="button"
          onClick={() => {
            navigate('/');
          }}
        >
          back
        </button>
        <h1 className={`heading-font ${styles.title}`}>memories</h1>
      </header>

      <section className={`parchment ${styles.panel}`}>
        <h2 className={`heading-font ${styles.sectionTitle}`}>
          {formatMonthLabel(currentMonthKey)}
        </h2>
        <p className={styles.sectionHint}>one picture every 3 days</p>

        {canUpload ? (
          <>
            <input
              ref={fileInputRef}
              className={styles.fileInput}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
            />
            <button
              className={styles.uploadButton}
              type="button"
              onClick={handlePick}
              disabled={saving || loading}
            >
              {saving ? 'saving...' : 'add a memory'}
            </button>
          </>
        ) : (
          <p className={styles.cooldown}>
            next picture unlocks {formatNextUpload(nextUploadAt)}
          </p>
        )}

        {(error || previewError) && (
          <p className={styles.error}>{previewError || error}</p>
        )}

        {loading ? (
          <p className={styles.empty}>loading memories...</p>
        ) : error && !memories.length ? (
          <button className={styles.retryButton} type="button" onClick={refresh}>
            try again
          </button>
        ) : currentMonth?.items.length ? (
          <div className={styles.currentGrid}>
            {currentMonth.items.map((memory) => (
              <figure key={memory.id} className={styles.currentPhoto}>
                <img src={memory.url} alt={`Memory from ${formatMonthLabel(memory.month_key)}`} />
              </figure>
            ))}
          </div>
        ) : (
          <p className={styles.empty}>no pictures yet this month</p>
        )}
      </section>

      {finishedMonths.map((group) => (
        <section key={group.monthKey} className={`parchment ${styles.panel}`}>
          <h2 className={`heading-font ${styles.sectionTitle}`}>
            {formatMonthLabel(group.monthKey)}
          </h2>
          <p className={styles.sectionHint}>month collage</p>
          <div className={styles.collage}>
            {group.items.map((memory, index) => (
              <figure
                key={memory.id}
                className={styles.collagePhoto}
                style={{ '--tilt': `${index % 2 === 0 ? -2.4 : 2.2}deg` }}
              >
                <img src={memory.url} alt={`Memory from ${formatMonthLabel(memory.month_key)}`} />
              </figure>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
