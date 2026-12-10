import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, X } from 'lucide-react';

interface VideoInterludeProps {
  src: string;
  poster?: string;
  label: string;
  onDone: () => void;
}

export const VideoInterlude: React.FC<VideoInterludeProps> = ({
  src,
  poster,
  label,
  onDone,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const doneRef = useRef(false);
  const [isMuted, setIsMuted] = useState(false);

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    onDone();
  }, [onDone]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        finish();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [finish]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    const playPromise = el.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        el.muted = true;
        setIsMuted(true);
        el.play().catch(() => {
          // If playback is still blocked, keep poster/skip button visible.
        });
      });
    }
  }, [src]);

  const toggleMute = () => {
    const el = videoRef.current;
    if (!el) return;
    const nextMuted = !el.muted;
    el.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/95 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={label}
    >
      <div className="relative w-full max-w-[430px] h-full max-h-[100dvh] flex items-center justify-center overflow-hidden bg-black">
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          playsInline
          autoPlay
          muted={isMuted}
          onEnded={finish}
          onError={finish}
          aria-label={label}
          className="w-full h-full object-contain"
        />

        <div className="absolute top-4 right-4 flex items-center gap-2">
          <button
            type="button"
            onClick={toggleMute}
            aria-label={isMuted ? 'Ativar som' : 'Silenciar vídeo'}
            className="min-w-[44px] min-h-[44px] rounded-full bg-black/60 text-white border border-white/20 flex items-center justify-center hover:bg-black/80 transition cursor-pointer"
          >
            {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={finish}
            className="min-h-[44px] px-4 rounded-full bg-black/60 text-white border border-white/20 text-xs font-bold flex items-center gap-1.5 hover:bg-black/80 transition cursor-pointer"
          >
            <span>Pular</span>
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
