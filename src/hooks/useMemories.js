import { useCallback, useEffect, useState } from 'react';
import { canUploadMemory, fetchMemories, getNextUploadAt, uploadMemory } from '../lib/memories';

export function useMemories() {
  const [memories, setMemories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const rows = await fetchMemories();
      setMemories(rows);
    } catch (err) {
      setError(err.message || 'Could not load memories.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addMemory = useCallback(async (file) => {
    setSaving(true);
    setError('');
    try {
      const saved = await uploadMemory(file, memories);
      setMemories((current) => [...current, saved]);
      return saved;
    } catch (err) {
      const message = err.message || 'Could not save this memory.';
      setError(message);
      throw err;
    } finally {
      setSaving(false);
    }
  }, [memories]);

  return {
    memories,
    loading,
    saving,
    error,
    refresh,
    addMemory,
    canUpload: canUploadMemory(memories),
    nextUploadAt: getNextUploadAt(memories),
  };
}
