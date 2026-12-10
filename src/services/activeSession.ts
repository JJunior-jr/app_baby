/** Sessão com cronômetro em andamento (amamentação ou sono), lida do localStorage. */
export interface ActiveSession {
  kind: 'amamentacao' | 'sono';
  /** Lado em andamento, na amamentação. */
  side?: 'left' | 'right';
  /** Segundos decorridos. */
  seconds: number;
}

const num = (k: string): number => {
  try {
    const v = parseInt(localStorage.getItem(k) ?? '', 10);
    return isNaN(v) ? 0 : v;
  } catch {
    return 0;
  }
};

export function readActiveSession(now = Date.now()): ActiveSession | null {
  let side: string | null = null;
  try {
    side = localStorage.getItem('babyjohn_active_nursing_side');
  } catch {}
  const nursingStart = num('babyjohn_active_nursing_start');
  if ((side === 'left' || side === 'right') && nursingStart > 0) {
    const base = num('babyjohn_active_nursing_left_secs') + num('babyjohn_active_nursing_right_secs');
    return { kind: 'amamentacao', side, seconds: base + Math.max(0, Math.floor((now - nursingStart) / 1000)) };
  }
  const sleepStart = num('babyjohn_active_sleep_start');
  if (sleepStart > 0) {
    return { kind: 'sono', seconds: Math.max(0, Math.floor((now - sleepStart) / 1000)) };
  }
  return null;
}

export function formatElapsed(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  const mm = String(m).padStart(2, '0');
  const ss = String(s).padStart(2, '0');
  return h > 0 ? `${h}h${mm}` : `${mm}:${ss}`;
}
