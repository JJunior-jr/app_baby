import type { ActivityItem } from '../types';
import { getActivitiesSnapshot } from '../services/api';

/**
 * Sugestões calculadas pelo app a partir do histórico (Lei de Tesler):
 * o sistema lembra o que o usuário fez por último, em vez de pedir de novo.
 */

const byNewest = (a: ActivityItem, b: ActivityItem) => (a.timestamp > b.timestamp ? -1 : 1);

/** Último volume oferecido em mamadeira (ml), ou null se não houver registro. */
export function getLastOfferedMl(activities: ActivityItem[] = getActivitiesSnapshot()): number | null {
  for (const act of [...activities].sort(byNewest)) {
    const d = act.details;
    const ml = d?.breastfeeding?.offeredMl ?? (typeof d?.offeredMl === 'number' ? d.offeredMl : undefined);
    if (typeof ml === 'number' && ml > 0) return ml;
  }
  return null;
}

export type BreastSide = 'esquerdo' | 'direito';

/**
 * Lado usado na última mamada no peito, quando foi só um lado.
 * Se os dois lados foram usados (ou não há registro), retorna null.
 */
export function getLastBreastSide(activities: ActivityItem[] = getActivitiesSnapshot()): BreastSide | null {
  for (const act of [...activities].sort(byNewest)) {
    if (act.type !== 'amamentacao') continue;
    const bf = act.details?.breastfeeding;
    if (!bf || bf.mode !== 'peito') continue;
    const left = bf.leftMinutes ?? 0;
    const right = bf.rightMinutes ?? 0;
    if (left > 0 && right === 0) return 'esquerdo';
    if (right > 0 && left === 0) return 'direito';
    return null;
  }
  return null;
}

/** Lado sugerido para começar: o oposto ao da última mamada. */
export function getSuggestedBreastSide(activities?: ActivityItem[]): { suggested: BreastSide; last: BreastSide } | null {
  const last = getLastBreastSide(activities);
  if (!last) return null;
  return { suggested: last === 'esquerdo' ? 'direito' : 'esquerdo', last };
}
