import { supabase } from './supabase';

export const MEMORIES_UNLOCK_KEY = 'memories-unlocked';
export const MEMORIES_PIN = '0409';
export const MEMORY_COOLDOWN_MS = 3 * 24 * 60 * 60 * 1000;
const BUCKET = 'memories';
const MAX_IMAGE_EDGE = 1280;
const JPEG_QUALITY = 0.82;

function friendlyMemoryError(error) {
  const message = error?.message || String(error || '');
  if (/failed to fetch|networkerror|load failed/i.test(message)) {
    return 'could not reach memories storage';
  }
  if (/could not find the table|does not exist|schema cache/i.test(message)) {
    return 'memories storage is not set up yet';
  }
  if (/every 3 days/i.test(message)) {
    return 'a memory can only be added every 3 days';
  }
  return message || 'could not load memories';
}

export function isMemoriesUnlocked() {
  return sessionStorage.getItem(MEMORIES_UNLOCK_KEY) === '1';
}

export function unlockMemories() {
  sessionStorage.setItem(MEMORIES_UNLOCK_KEY, '1');
}

export function getMonthKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export function formatMonthLabel(monthKey) {
  const [year, month] = monthKey.split('-').map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  });
}

export function getPublicMemoryUrl(storagePath) {
  if (!supabase) return '';
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(storagePath);
  return data?.publicUrl || '';
}

export function getNextUploadAt(memories) {
  if (!memories.length) return null;
  const latest = memories.reduce((newest, memory) => (
    new Date(memory.created_at) > new Date(newest.created_at) ? memory : newest
  ));
  return new Date(new Date(latest.created_at).getTime() + MEMORY_COOLDOWN_MS);
}

export function canUploadMemory(memories, now = new Date()) {
  const nextUploadAt = getNextUploadAt(memories);
  return !nextUploadAt || now >= nextUploadAt;
}

export function groupMemoriesByMonth(memories) {
  const groups = new Map();

  for (const memory of memories) {
    const key = memory.month_key;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(memory);
  }

  return [...groups.entries()]
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([monthKey, items]) => ({
      monthKey,
      items: items.slice().sort((a, b) => new Date(a.created_at) - new Date(b.created_at)),
    }));
}

async function compressImage(file) {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_IMAGE_EDGE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext('2d');
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();

    const blob = await new Promise((resolve) => {
      canvas.toBlob(resolve, 'image/jpeg', JPEG_QUALITY);
    });

    if (!blob) return file;
    return blob;
  } catch {
    return file;
  }
}

export async function fetchMemories() {
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }

  const { data, error } = await supabase
    .from('memories')
    .select('id, created_at, month_key, storage_path')
    .order('created_at', { ascending: true });

  if (error) {
    throw new Error(friendlyMemoryError(error));
  }

  return (data || []).map((memory) => ({
    ...memory,
    url: getPublicMemoryUrl(memory.storage_path),
  }));
}

export async function uploadMemory(file, existingMemories) {
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }

  if (!canUploadMemory(existingMemories)) {
    throw new Error('A memory can only be added every 3 days.');
  }

  const blob = await compressImage(file);
  const monthKey = getMonthKey();
  const extension = blob.type === 'image/png' ? 'png' : 'jpg';
  const storagePath = `${monthKey}/${crypto.randomUUID()}.${extension}`;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(storagePath, blob, {
      contentType: blob.type || 'image/jpeg',
      upsert: false,
    });

  if (uploadError) throw new Error(friendlyMemoryError(uploadError));

  const { data, error: insertError } = await supabase
    .from('memories')
    .insert({
      month_key: monthKey,
      storage_path: storagePath,
    })
    .select('id, created_at, month_key, storage_path')
    .single();

  if (insertError) {
    await supabase.storage.from(BUCKET).remove([storagePath]);
    throw new Error(friendlyMemoryError(insertError));
  }

  return {
    ...data,
    url: getPublicMemoryUrl(data.storage_path),
  };
}
