import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Volume2, X } from 'lucide-react';

interface VideoInterludeProps {
  src: string;
  poster?: string;
  /** Texto para leitores de tela. */
  label: string;
  /** Chamado quando o vídeo termina, é pulado ou não consegue tocar. */
  onDone: () => void;
}

/**
 * Vídeo em tela cheia entre etapas (ex.: mascote escolhido no onboarding).
 * Tenta tocar com som; se o navegador bloquear, toca sem som e mostra "Ativar som".
 */
export const VideoInterlude: React.FC<VideoInterludeProps> = ({ src, poster, label, onDone }) => {
  const ref = useRef<HTMLVideoElement>(null);
  const done = useRef(false);
  const [muted, setMuted] = useState(false);

  const finish = () => {
    if (done.current) return;
    done.current = true;
    onDone();
  };

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.play().catch(() => {
      v.muted = true;
      setMuted(true);
      v.play().catch(finish);
    });
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && finish();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={label}
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black"
    >
      <video
        ref={ref}
        src={src}
        poster={poster}
        playsInline
        preload="auto"
        onEnded={finish}
        onError={finish}
        className="w-full h-full object-contain"
      />
      <div className="absolute top-0 inset-x-0 flex justify-end gap-2 p-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
        {muted && (
          <button
            type="button"
            onClick={() => {
              const v = ref.current;
              if (!v) return;
              v.muted = false;
              setMuted(false);
              void v.play();
            }}
            className="touch-target inline-flex items-center gap-1.5 rounded-full bg-black/60 text-white text-sm font-bold px-4 py-2 border border-white/30 cursor-pointer"
          >
            <Volume2 className="w-4 h-4" aria-hidden="true" />
            Ativar som
          </button>
        )}
        <button
          type="button"
          onClick={finish}
          aria-label="Pular vídeo"
          className="touch-target inline-flex items-center gap-1.5 rounded-full bg-black/60 text-white text-sm font-bold px-4 py-2 border border-white/30 cursor-pointer"
        >
          Pular
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>,
    document.body
  );
};
