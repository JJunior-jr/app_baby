import { create } from 'zustand';

export type ToastTone = 'info' | 'success' | 'error';

export interface ToastOptions {
  tone?: ToastTone;
  /** Texto do botão de ação, por exemplo "Desfazer" ou "Tentar de novo". */
  actionLabel?: string;
  onAction?: () => void;
  /** Duração em ms. Padrão: 3500, ou 5000 quando há ação. */
  durationMs?: number;
}

export interface ToastItem extends ToastOptions {
  id: number;
  message: string;
}

interface ToastState {
  current: ToastItem | null;
  show: (message: string, options?: ToastOptions) => void;
  dismiss: () => void;
}

let nextId = 1;
let timer: ReturnType<typeof setTimeout> | null = null;

export const useToastStore = create<ToastState>((set) => ({
  current: null,
  show: (message, options = {}) => {
    if (timer) clearTimeout(timer);
    const item: ToastItem = { id: nextId++, message, tone: 'info', ...options };
    set({ current: item });
    const duration = options.durationMs ?? (options.onAction ? 5000 : 3500);
    timer = setTimeout(() => set({ current: null }), duration);
  },
  dismiss: () => {
    if (timer) clearTimeout(timer);
    timer = null;
    set({ current: null });
  },
}));

/** Atalho para uso fora de componentes React. */
export const showToast = (message: string, options?: ToastOptions) =>
  useToastStore.getState().show(message, options);
