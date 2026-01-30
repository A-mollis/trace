import { supabase } from '@/integrations/supabase/client';
import { v4 as uuidv4 } from 'uuid';

const USER_ID_KEY = 'trace_user_id';
const PENDING_TAPS_KEY = 'trace_pending_taps';
const DEBOUNCE_MS = 300;

let lastTapTime = 0;
let isOnline = navigator.onLine;

// Track online status
window.addEventListener('online', () => { isOnline = true; flushPendingTaps(); });
window.addEventListener('offline', () => { isOnline = false; });

export function getUserId(): string {
  let userId = localStorage.getItem(USER_ID_KEY);
  if (!userId) {
    userId = uuidv4();
    localStorage.setItem(USER_ID_KEY, userId);
  }
  return userId;
}

interface PendingTap {
  user_id: string;
  button_id: string;
  timestamp: number;
}

function getPendingTaps(): PendingTap[] {
  try {
    const data = localStorage.getItem(PENDING_TAPS_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function savePendingTaps(taps: PendingTap[]): void {
  try {
    // Keep max 100 pending taps to prevent storage bloat
    const trimmed = taps.slice(-100);
    localStorage.setItem(PENDING_TAPS_KEY, JSON.stringify(trimmed));
  } catch {
    // Storage full or unavailable - silently fail
  }
}

async function flushPendingTaps(): Promise<void> {
  if (!isOnline) return;

  const pending = getPendingTaps();
  if (pending.length === 0) return;

  const successfulIndexes: number[] = [];

  for (let i = 0; i < pending.length; i++) {
    const tap = pending[i];
    try {
      const { error } = await supabase
        .from('taps')
        .insert({
          user_id: tap.user_id,
          button_id: tap.button_id,
        });

      if (!error) {
        successfulIndexes.push(i);
      }
    } catch {
      // Network error - stop trying, will retry later
      break;
    }
  }

  // Remove successfully sent taps
  if (successfulIndexes.length > 0) {
    const remaining = pending.filter((_, idx) => !successfulIndexes.includes(idx));
    savePendingTaps(remaining);
  }
}

export async function recordTap(buttonId: string): Promise<boolean> {
  const now = Date.now();

  // Debounce: ignore rapid taps within 300ms
  if (now - lastTapTime < DEBOUNCE_MS) {
    return false;
  }
  lastTapTime = now;

  const userId = getUserId();

  // If offline, queue immediately
  if (!isOnline) {
    const pending = getPendingTaps();
    pending.push({
      user_id: userId,
      button_id: buttonId,
      timestamp: now,
    });
    savePendingTaps(pending);
    return true; // Return true so UI doesn't show error
  }

  // Try to flush any pending taps first (best effort, non-blocking)
  flushPendingTaps().catch(() => { });

  try {
    const { error } = await supabase
      .from('taps')
      .insert({
        user_id: userId,
        button_id: buttonId,
      });

    if (error) {
      // API error - queue for later
      const pending = getPendingTaps();
      pending.push({
        user_id: userId,
        button_id: buttonId,
        timestamp: now,
      });
      savePendingTaps(pending);
    }

    return true;
  } catch {
    // Network failure - queue for later
    const pending = getPendingTaps();
    pending.push({
      user_id: userId,
      button_id: buttonId,
      timestamp: now,
    });
    savePendingTaps(pending);
    return true; // Return true so UI doesn't break
  }
}
