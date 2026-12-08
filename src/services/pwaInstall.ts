interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

type Listener = () => void;

class PwaInstallManager {
  private deferredPrompt: BeforeInstallPromptEvent | null = null;
  private installed = false;
  private listeners = new Set<Listener>();

  constructor() {
    if (typeof window === 'undefined') return;

    // Verifica se já roda como PWA/TWA instalado
    const isStandalone =
      window.matchMedia?.('(display-mode: standalone)').matches ||
      (window.navigator as { standalone?: boolean }).standalone === true;
    this.installed = Boolean(isStandalone);

    window.addEventListener('beforeinstallprompt', (e: Event) => {
      e.preventDefault();
      this.deferredPrompt = e as BeforeInstallPromptEvent;
      this.notify();
    });

    window.addEventListener('appinstalled', () => {
      this.installed = true;
      this.deferredPrompt = null;
      this.notify();
    });
  }

  private notify() {
    this.listeners.forEach((cb) => cb());
  }

  subscribe(cb: Listener): () => void {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  canInstall(): boolean {
    return Boolean(this.deferredPrompt) && !this.installed;
  }

  isInstalled(): boolean {
    return this.installed;
  }

  async promptInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
    if (!this.deferredPrompt) return 'unavailable';
    try {
      await this.deferredPrompt.prompt();
      const { outcome } = await this.deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        this.installed = true;
      }
      this.deferredPrompt = null;
      this.notify();
      return outcome;
    } catch {
      return 'unavailable';
    }
  }
}

export const pwaInstallService = new PwaInstallManager();
