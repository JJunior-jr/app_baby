import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Droplets,
  Sparkles,
  Check,
  RotateCcw,
  Settings2,
  List,
  Clock,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  Info,
  Edit3,
  Crown,
  Sun,
  Moon,
  Milk,
  Lock,
  Baby,
  CheckCircle2,
  Utensils,
} from 'lucide-react';
import { UserProfile, ActivityItem } from '../types';
import { isDaytimeInBrazil } from '../services/brazilTime';
import { FloatingGaugeSelector, GaugeMode } from './FloatingGaugeSelector';
import { PulsingDot } from './PulsingDot';
import { showToast as showGlobalToast } from '../services/toastStore';

interface DiaperGaugeViewProps {
  currentUser: UserProfile | null;
  activities?: ActivityItem[];
  onQuickSaveDiaper: (type: 'xixi' | 'coco' | 'ambos', notes?: string) => void;
  onOpenDiaperModal: () => void;
  onSwitchToCardsView: () => void;
  onSwitchToSleepGauge: () => void;
  onSwitchToBreastfeedingGauge: () => void;
  gaugeSubView?: GaugeMode;
  onSelectGaugeMode?: (mode: GaugeMode) => void;
  isSleeping?: boolean;
  isNursingActive?: boolean;
  onToggleSleep?: () => void;
  onOpenFormulaDrawer?: () => void;
  onOpenMealModal?: () => void;
}

// Background twinkling stars
const STARS = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  top: `${(i * 17) % 94}%`,
  left: `${(i * 29) % 96}%`,
  size: (i % 3) + 1.2,
  opacity: 0.2 + ((i % 5) * 0.15),
  delay: (i % 6) * 0.4,
  duration: 2.2 + (i % 4),
}));

// Max recommended diaper interval: 4 hours (14,400 seconds)
const MAX_INTERVAL_SECONDS = 4 * 3600;

export const DiaperGaugeView: React.FC<DiaperGaugeViewProps> = ({
  currentUser,
  activities = [],
  onQuickSaveDiaper,
  onOpenDiaperModal,
  onSwitchToCardsView,
  onSwitchToSleepGauge,
  onSwitchToBreastfeedingGauge,
  gaugeSubView,
  onSelectGaugeMode,
  isSleeping = false,
  isNursingActive = false,
  onToggleSleep,
  onOpenFormulaDrawer,
  onOpenMealModal,
}) => {
  // Daytime state for Brazil timezone (updates every 10 seconds)
  const [isDaytime, setIsDaytime] = useState<boolean>(() => isDaytimeInBrazil());

  useEffect(() => {
    const updateTime = () => setIsDaytime(isDaytimeInBrazil());
    updateTime();
    const timer = setInterval(updateTime, 10000);
    return () => clearInterval(timer);
  }, []);

  // State for popovers
  const [isOptionsPopoverOpen, setIsOptionsPopoverOpen] = useState(false);
  const [isAdjustPopoverOpen, setIsAdjustPopoverOpen] = useState(false);
  const [customMinutesAgo, setCustomMinutesAgo] = useState('');
  const [centerDisplayMode, setCenterDisplayMode] = useState<'interval' | 'daily'>('interval');
  const [hasAppliedCream, setHasAppliedCream] = useState(false);
  const [isControlsExpanded, setIsControlsExpanded] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('babyjohn_diaper_controls_expanded');
      return saved !== null ? saved === 'true' : true;
    } catch {
      return true;
    }
  });

  const toggleControlsExpanded = () => {
    setIsControlsExpanded((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('babyjohn_diaper_controls_expanded', String(next));
      } catch {}
      return next;
    });
  };

  const popoverRef = useRef<HTMLDivElement>(null);
  const adjustRef = useRef<HTMLDivElement>(null);

  // Close popovers on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setIsOptionsPopoverOpen(false);
      }
      if (adjustRef.current && !adjustRef.current.contains(e.target as Node)) {
        setIsAdjustPopoverOpen(false);
      }
    };
    if (isOptionsPopoverOpen || isAdjustPopoverOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOptionsPopoverOpen, isAdjustPopoverOpen]);

  // Find the last diaper change from activities or localStorage
  const findLastDiaperTime = (): { timestamp: number; type: 'xixi' | 'coco' | 'ambos' } => {
    const now = Date.now();
    let latestTime = 0;
    let latestType: 'xixi' | 'coco' | 'ambos' = 'xixi';

    if (activities && activities.length > 0) {
      for (const act of activities) {
        if (act.type === 'fralda') {
          const t = act.timestamp ? new Date(act.timestamp).getTime() : 0;
          if (t > latestTime && t <= now) {
            latestTime = t;
            const dt = act.details?.diaperType;
            if (dt === 'coco' || act.title.toLowerCase().includes('cocô')) {
              latestType = 'coco';
            } else if (dt === 'ambos' || act.title.toLowerCase().includes('xixi + cocô')) {
              latestType = 'ambos';
            } else {
              latestType = 'xixi';
            }
          }
        }
      }
    }

    try {
      const saved = localStorage.getItem('babyjohn_last_diaper_timestamp');
      if (saved) {
        const savedTime = parseInt(saved, 10);
        if (!isNaN(savedTime) && savedTime > latestTime && savedTime <= now) {
          latestTime = savedTime;
          const savedType = (localStorage.getItem('babyjohn_last_diaper_type') as any) || 'xixi';
          latestType = savedType;
        }
      }
    } catch {}

    // Fallback if no diaper yet: assume changed 1h 20m ago for realistic presentation
    if (latestTime === 0) {
      latestTime = now - (80 * 60 * 1000);
      try {
        localStorage.setItem('babyjohn_last_diaper_timestamp', String(latestTime));
      } catch {}
    }

    return { timestamp: latestTime, type: latestType };
  };

  const [lastDiaperInfo, setLastDiaperInfo] = useState(() => findLastDiaperTime());
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(() => {
    const now = Date.now();
    return Math.max(0, Math.floor((now - lastDiaperInfo.timestamp) / 1000));
  });

  // Calculate 24-hour diaper counts from activities
  const calculate24hDiaperCounts = () => {
    let xixiCount = 0;
    let cocoCount = 0;
    let ambosCount = 0;
    const now = Date.now();
    const oneDayMs = 24 * 60 * 60 * 1000;

    if (activities && activities.length > 0) {
      for (const act of activities) {
        if (act.type === 'fralda') {
          const actTime = act.timestamp ? new Date(act.timestamp).getTime() : 0;
          const isRecent = actTime > 0 ? (now - actTime >= 0 && now - actTime <= oneDayMs) : true;
          if (!isRecent) continue;

          const title = act.title.toLowerCase();
          const dt = act.details?.diaperType;

          if (dt === 'ambos' || title.includes('xixi + cocô') || title.includes('ambos')) {
            ambosCount++;
          } else if (dt === 'coco' || title.includes('cocô')) {
            cocoCount++;
          } else {
            xixiCount++;
          }
        }
      }
    }

    // Default baseline if empty (4 xixi, 2 cocô = 6 trocas)
    const total = xixiCount + cocoCount + ambosCount;
    if (total === 0) {
      return { xixi: 4, coco: 2, ambos: 0, total: 6 };
    }

    return {
      xixi: xixiCount,
      coco: cocoCount,
      ambos: ambosCount,
      total: total,
    };
  };

  const [counts24h, setCounts24h] = useState(() => calculate24hDiaperCounts());

  // Update counts when activities update
  useEffect(() => {
    setCounts24h(calculate24hDiaperCounts());
    const info = findLastDiaperTime();
    setLastDiaperInfo(info);
    setElapsedSeconds(Math.max(0, Math.floor((Date.now() - info.timestamp) / 1000)));
  }, [activities]);

  // Live timer tick every second for real-time responsiveness
  useEffect(() => {
    const interval = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const showToast = (msg: string) => showGlobalToast(msg);

  // Perform quick diaper change
  const handleQuickChange = (type: 'xixi' | 'coco' | 'ambos') => {
    const now = Date.now();
    try {
      localStorage.setItem('babyjohn_last_diaper_timestamp', String(now));
      localStorage.setItem('babyjohn_last_diaper_type', type);
    } catch {}

    setLastDiaperInfo({ timestamp: now, type });
    setElapsedSeconds(0);

    const notes = hasAppliedCream ? 'Pomada antiassaduras aplicada' : undefined;
    onQuickSaveDiaper(type, notes);

    setCounts24h((prev) => {
      const next = { ...prev };
      if (type === 'xixi') next.xixi++;
      else if (type === 'coco') next.coco++;
      else next.ambos++;
      next.total++;
      return next;
    });

    const label = type === 'xixi' ? 'Xixi' : type === 'coco' ? 'Cocô' : 'Xixi + Cocô';
    showToast(`Fralda trocada com sucesso (${label})!`);
  };

  // Manual adjustment for when last change was made
  const handleAdjustLastChange = (minutesAgo: number) => {
    const adjustedTime = Date.now() - (minutesAgo * 60 * 1000);
    try {
      localStorage.setItem('babyjohn_last_diaper_timestamp', String(adjustedTime));
    } catch {}
    setLastDiaperInfo((prev) => ({ ...prev, timestamp: adjustedTime }));
    setElapsedSeconds(minutesAgo * 60);
    setIsAdjustPopoverOpen(false);
    showToast(minutesAgo === 0 ? 'Fralda marcada como trocada agora!' : `Ajustado para ${minutesAgo}m atrás`);
  };

  // Format elapsed time (HH:MM or MM:SS)
  const formatElapsedTime = (sec: number) => {
    const hours = Math.floor(sec / 3600);
    const mins = Math.floor((sec % 3600) / 60);
    const secs = sec % 60;

    if (hours > 0) {
      return `${hours.toString().padStart(2, '0')}h ${mins.toString().padStart(2, '0')}m`;
    }
    return `${mins.toString().padStart(2, '0')}m ${secs.toString().padStart(2, '0')}s`;
  };

  // Breakdown for center display
  const hours = Math.floor(elapsedSeconds / 3600);
  const mins = Math.floor((elapsedSeconds % 3600) / 60);

  // Interval Health Status:
  // < 2h: Clean & Fresh 🟢
  // 2h - 3h: Check Diaper 🟡
  // 3h - 4h: Recommended Change 🟠
  // > 4h: Urgent Change Required 🔴
  const getStatus = () => {
    if (elapsedSeconds < 2 * 3600) {
      return {
        label: 'Fralda Limpa & Seca',
        badge: 'Confortável',
        textColor: 'text-[var(--color-success-fg)]',
        borderColor: 'border-[var(--color-success)]/40',
        bgColor: 'bg-[var(--color-success)]/15',
        glowColor: 'rgba(16, 185, 129, 0.5)',
        gradStart: '#10b981',
        gradEnd: '#06b6d4',
      };
    }
    if (elapsedSeconds < 3 * 3600) {
      return {
        label: 'Hora de Verificar',
        badge: 'Checar Umidade',
        textColor: 'text-[var(--color-warning-fg)]',
        borderColor: 'border-[var(--color-warning)]/40',
        bgColor: 'bg-[var(--color-warning)]/15',
        glowColor: 'rgba(245, 158, 11, 0.5)',
        gradStart: '#06b6d4',
        gradEnd: '#f59e0b',
      };
    }
    if (elapsedSeconds < 4 * 3600) {
      return {
        label: 'Troca Recomendada',
        badge: 'Intervalo Ideal',
        textColor: 'text-[var(--color-warning-fg)]',
        borderColor: 'border-[var(--color-warning)]/40',
        bgColor: 'bg-[var(--color-warning)]/15',
        glowColor: 'rgba(249, 115, 22, 0.6)',
        gradStart: '#f59e0b',
        gradEnd: '#f97316',
      };
    }
    return {
      label: 'Trocar Imediatamente',
      badge: 'Evitar Assaduras',
      textColor: 'text-[var(--color-danger-fg)]',
      borderColor: 'border-[var(--color-danger)]/50',
      bgColor: 'bg-[var(--color-danger)]/20',
      glowColor: 'rgba(244, 63, 94, 0.7)',
      gradStart: '#f97316',
      gradEnd: '#f43f5e',
    };
  };

  const status = getStatus();

  // Arc Gauge Geometry (270 degrees total sweep, open at bottom)
  const cx = 160;
  const cy = 160;
  const r = 118;
  const strokeWidth = 24;
  const startX = (cx - r * 0.7071).toFixed(2);
  const startY = (cy + r * 0.7071).toFixed(2);
  const endX = (cx + r * 0.7071).toFixed(2);
  const endY = (cy + r * 0.7071).toFixed(2);
  const trackPath = `M ${startX} ${startY} A ${r} ${r} 0 1 1 ${endX} ${endY}`;
  const arcLength = 2 * Math.PI * r * 0.75;

  // Percentage on 4-hour scale (capped at 100%)
  const progressPercent = Math.min(100, Math.max(elapsedSeconds > 0 ? 1.5 : 0, (elapsedSeconds / MAX_INTERVAL_SECONDS) * 100));
  const strokeDashoffset = arcLength - (arcLength * progressPercent) / 100;

  // Format last change time string (e.g. "15:40")
  const lastTimeStr = new Date(lastDiaperInfo.timestamp).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="relative w-full h-full flex flex-col justify-between select-none overflow-hidden bg-[var(--color-dominant)] text-[var(--color-text-primary)]">
      {/* Background Deep Cosmic Gradient (60% Dominant token) */}
      <div
        className="absolute inset-0 pointer-events-none transition-colors duration-300"
        style={{
          background: 'radial-gradient(ellipse at top, var(--color-secondary) 0%, var(--color-dominant) 100%)',
        }}
      />

      {/* Gentle Radial Atmosphere Glow behind Gauge in soft Mint / Cyan */}
      <div
        className="absolute top-[28%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] h-[340px] rounded-full blur-3xl pointer-events-none transition-colors duration-1000"
        style={{ backgroundColor: status.glowColor, opacity: 0.15 }}
      />

      {/* Scattered Star Field */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {STARS.map((star) => (
          <motion.div
            key={star.id}
            initial={{ opacity: star.opacity }}
            animate={{ opacity: [star.opacity, star.opacity * 0.35, star.opacity] }}
            transition={{
              repeat: Infinity,
              duration: star.duration,
              delay: star.delay,
              ease: 'easeInOut',
            }}
            style={{
              position: 'absolute',
              top: star.top,
              left: star.left,
              width: `${star.size}px`,
              height: `${star.size}px`,
              backgroundColor: '#ffffff',
              borderRadius: '50%',
              boxShadow: star.size > 2 ? '0 0 3px rgba(255,255,255,0.8)' : undefined,
            }}
          />
        ))}
      </div>



      {/* Toast feedback */}
      <AnimatePresence>
      </AnimatePresence>

      {/* Centerpiece: Circular Arc Gauge */}
      <div className="relative z-10 flex flex-col items-center justify-center flex-1 min-h-0 px-3 py-1">
        <div
          className={`relative flex items-center justify-center shrink-0 transition-all duration-300 ease-out ${
            isControlsExpanded
              ? 'w-[205px] h-[205px] xs:w-[225px] xs:h-[225px] sm:w-[245px] sm:h-[245px]'
              : 'w-[260px] h-[260px] xs:w-[280px] xs:h-[280px] sm:w-[290px] sm:h-[290px]'
          }`}
        >
          {/* SVG Arc Gauge with 0h to 4h scale markers */}
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 320 320" fill="none">
            <defs>
              {/* Linear Gradient for Track */}
              <linearGradient id="diaperTrackGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" style={{ stopColor: 'var(--color-secondary)' }} />
                <stop offset="50%" style={{ stopColor: 'var(--color-dominant)' }} />
                <stop offset="100%" style={{ stopColor: 'var(--color-secondary)' }} />
              </linearGradient>

              {/* Dynamic Gradient for Diaper Progress Arc */}
              <linearGradient id="diaperProgressGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={status.gradStart} />
                <stop offset="100%" stopColor={status.gradEnd} />
              </linearGradient>

              {/* Glow Filter */}
              <filter id="diaperGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="6" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* Background Track Arc representing 4h interval */}
            <path
              d={trackPath}
              stroke="url(#diaperTrackGrad)"
              strokeWidth={strokeWidth}
              strokeLinecap="round"
            />

            {/* Subtle glass reflection edge */}
            <path
              d={trackPath}
              stroke="rgba(255, 255, 255, 0.08)"
              strokeWidth="1.5"
              strokeLinecap="round"
            />

            {/* Scale Tick dots along track (0h, 1h, 2h, 3h, 4h) */}
            {/* 0h tick dot */}
            <circle cx="76.6" cy="243.4" r="2.5" fill="#10b981" opacity="0.8" />
            {/* 1h tick dot */}
            <circle cx="51.0" cy="114.8" r="2.5" fill="#06b6d4" opacity="0.8" />
            {/* 2h tick dot (top center) */}
            <circle cx="160.0" cy="42.0" r="3.5" fill="#f59e0b" opacity="0.9" />
            {/* 3h tick dot */}
            <circle cx="269.0" cy="114.8" r="2.5" fill="#f97316" opacity="0.8" />
            {/* 4h tick dot */}
            <circle cx="243.4" cy="243.4" r="2.5" fill="#f43f5e" opacity="0.8" />

            {/* Foreground Progress Arc */}
            <path
              d={trackPath}
              stroke="url(#diaperProgressGrad)"
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={arcLength}
              strokeDashoffset={strokeDashoffset}
              filter="url(#diaperGlow)"
              className="transition-all duration-700 ease-out"
            />

            {/* Scale Numbers around the Arc */}
            <text x="58" y="268" fill="#10b981" fontSize="10" fontWeight="800" textAnchor="middle" opacity="0.9">
              0h
            </text>
            <text x="24" y="112" fill="#06b6d4" fontSize="10" fontWeight="700" textAnchor="middle" opacity="0.85">
              1h
            </text>
            <text x="160" y="22" fill="#f59e0b" fontSize="11" fontWeight="800" textAnchor="middle" opacity="0.95">
              2h (Checar)
            </text>
            <text x="296" y="112" fill="#f97316" fontSize="10" fontWeight="700" textAnchor="middle" opacity="0.85">
              3h
            </text>
            <text x="262" y="268" fill="#f43f5e" fontSize="10" fontWeight="800" textAnchor="middle" opacity="0.9">
              4h+
            </text>
          </svg>

          {/* Gauge Center Content - perfectly proportioned without breaking layout */}
          <div
            className={`relative z-10 flex flex-col items-center justify-center text-center px-4 transition-all duration-300 ${
              isControlsExpanded ? 'max-w-[170px]' : 'max-w-[210px]'
            }`}
          >
            {/* Top Label */}
            <span className="text-xs sm:text-sm font-semibold text-[var(--color-accent-fg)] tracking-wide mb-0.5">
              Última troca de fralda
            </span>

            {/* Main Big Digits */}
            <div className="flex flex-col items-center justify-center my-0.5">
              <span
                className={`font-black tracking-tight text-[var(--color-text-primary)] leading-none font-mono transition-all duration-300 ${
                  isControlsExpanded
                    ? 'text-[32px] sm:text-[36px]'
                    : 'text-[40px] sm:text-[44px]'
                }`}
              >
                {hours.toString().padStart(2, '0')}h {mins.toString().padStart(2, '0')}m
              </span>
              <span className="block text-caption text-[var(--color-accent-fg)] font-bold uppercase tracking-widest mt-0.5">
                desde a última troca
              </span>
            </div>

            {/* Pediatric Health Status Indicator */}
            <div
              className={`text-xs font-bold flex items-center gap-1.5 ${status.textColor} ${
                isControlsExpanded ? 'mt-0.5' : 'mt-1.5'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse shrink-0" />
              <span>{status.label}</span>
            </div>

            {/* Secondary Compact Details */}
            <span className="text-xs text-[var(--color-text-secondary)] mt-0.5 whitespace-nowrap">
              Última às <strong className="text-[var(--color-text-primary)]">{lastTimeStr}</strong> · {lastDiaperInfo.type === 'xixi' ? 'Xixi' : lastDiaperInfo.type === 'coco' ? 'Cocô' : 'Xixi + Cocô'}
            </span>
          </div>
        </div>

        {/* 24h Summary Pill: xixi, cocô, ambos, total - positioned below gauge */}
        <div
          className={`flex items-center justify-center space-x-2 bg-[var(--color-secondary)] px-3.5 py-1 rounded-[var(--app-card-radius)] border border-[var(--color-border)] text-xs font-bold shadow-sm select-none transition-all duration-300 ${
            isControlsExpanded ? 'mt-1 mb-0.5' : 'mt-1.5 mb-1.5'
          }`}
        >
          <span className="text-[var(--color-accent-fg)] flex items-center gap-1">
            <Droplets className="w-3 h-3" /> {counts24h.xixi}
          </span>
          <span className="opacity-40">·</span>
          <span className="text-[var(--color-warning-fg)] flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> {counts24h.coco}
          </span>
          {counts24h.ambos > 0 && (
            <>
              <span className="opacity-40">·</span>
              <span className="text-[var(--color-success-fg)] flex items-center gap-1">
                <Crown className="w-3 h-3" /> {counts24h.ambos}
              </span>
            </>
          )}
          <span className="opacity-40">·</span>
          <span className="text-[var(--color-card-text)]">Total: {counts24h.total} hoje</span>
        </div>
      </div>

      {/* Bottom Controls: 3 Action Buttons (Xixi, Cocô, Detalhes/Ambos) - Retrátil & Expansível */}
      <div className="relative z-20 pb-1.5 pt-0.5 px-4 sm:px-6 flex flex-col items-center justify-center shrink-0 w-full">
        <AnimatePresence mode="wait">
          {!isControlsExpanded ? (
            /* Retracted / Collapsed Dynamic Bar */
            <motion.div
              key="diaper-controls-collapsed"
              initial={{ opacity: 0, y: 6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.96 }}
              transition={{ duration: 0.18 }}
              className="w-full max-w-[420px] mx-auto flex items-center justify-center py-0.5"
            >
              <button
                type="button"
                onClick={toggleControlsExpanded}
                className="group flex items-center justify-center space-x-2 py-1.5 px-4 rounded-full bg-[var(--color-secondary)]/95 hover:bg-[var(--color-secondary-elevated)] border border-[var(--color-border)] text-xs font-semibold text-[var(--color-card-text)] transition-all active:scale-95 cursor-pointer shadow-sm select-none"
                title="Expandir botões de registro de fralda"
              >
                <span className="w-2 h-2 rounded-full bg-[var(--color-accent)]" />
                <Droplets className="w-3.5 h-3.5 text-teal-300 group-hover:scale-110 transition-transform" />
                <span>Troca de Fralda</span>
                <span className="text-xs opacity-75 font-normal">
                  · Expandir
                </span>
                <ChevronUp className="w-3.5 h-3.5 text-[var(--color-accent-fg)] group-hover:translate-y-[-1px] transition-transform" />
              </button>
            </motion.div>
          ) : (
            /* Expanded Full Controls with Header and Retract Trigger */
            <motion.div
              key="diaper-controls-expanded"
              initial={{ opacity: 0, height: 0, scale: 0.98 }}
              animate={{ opacity: 1, height: 'auto', scale: 1 }}
              exit={{ opacity: 0, height: 0, scale: 0.98 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className={`w-full max-w-[420px] mx-auto flex flex-col items-center ${
                isOptionsPopoverOpen ? 'overflow-visible' : 'overflow-hidden'
              }`}
            >
              {/* Header bar with Retrair button */}
              <div className="flex items-center justify-between w-full mb-1 px-1 select-none">
                <div className="flex items-center space-x-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)]" />
                  <span className="text-caption font-bold text-[var(--color-text-secondary)] uppercase tracking-wider">
                    Troca de Fralda
                  </span>
                </div>
                <button
                  type="button"
                  onClick={toggleControlsExpanded}
                  className="flex items-center space-x-1 px-2 py-0.5 rounded-md hover:bg-[var(--color-secondary)]/80 border border-transparent hover:border-[var(--color-border)] text-xs font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition active:scale-95 cursor-pointer"
                  title="Retrair controles para liberar espaço"
                >
                  <span>Retrair</span>
                  <ChevronDown className="w-3 h-3" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2.5 w-full mx-auto items-stretch relative">
                {/* Button 1: Xixi (Urina) */}
                <button
                  type="button"
                  onClick={() => handleQuickChange('xixi')}
                  className="p-2.5 h-[84px] rounded-xl flex flex-col items-center justify-between text-center transition-all duration-150 active:scale-95 cursor-pointer bg-[var(--color-secondary)] hover:bg-[var(--color-secondary-elevated)] border border-[var(--color-border)] text-[var(--color-card-text)] shadow-sm group select-none"
                >
                  <div className="h-5 flex items-center justify-center space-x-1.5 w-full text-center">
                    <Droplets className="w-3.5 h-3.5 text-cyan-400 group-hover:scale-110 transition-transform" />
                    <span className="text-caption font-bold uppercase tracking-tight">
                      Xixi
                    </span>
                  </div>

                  {/* Quick Count */}
                  <span className="h-6 flex items-center justify-center text-base font-bold font-mono leading-none w-full text-center">
                    {counts24h.xixi} hoje
                  </span>

                  {/* Prompt */}
                  <span className="h-4 flex items-center justify-center text-xs font-medium opacity-80 w-full text-center">
                    1 toque p/ salvar
                  </span>
                </button>

                {/* Button 2: Cocô (Evacuação) */}
                <button
                  type="button"
                  onClick={() => handleQuickChange('coco')}
                  className="p-2.5 h-[84px] rounded-xl flex flex-col items-center justify-between text-center transition-all duration-150 active:scale-95 cursor-pointer bg-[var(--color-secondary)] hover:bg-[var(--color-secondary-elevated)] border border-[var(--color-border)] text-[var(--color-card-text)] shadow-sm group select-none"
                >
                  <div className="h-5 flex items-center justify-center space-x-1.5 w-full text-center">
                    <Sparkles className="w-3.5 h-3.5 text-[var(--color-warning-fg)] group-hover:scale-110 transition-transform" />
                    <span className="text-caption font-bold uppercase tracking-tight">
                      Cocô
                    </span>
                  </div>

                  {/* Quick Count */}
                  <span className="h-6 flex items-center justify-center text-base font-bold font-mono leading-none w-full text-center">
                    {counts24h.coco} hoje
                  </span>

                  {/* Prompt */}
                  <span className="h-4 flex items-center justify-center text-xs font-medium opacity-80 w-full text-center">
                    1 toque p/ salvar
                  </span>
                </button>

                {/* Button 3: Ambos & Detalhes com Popover */}
                <div className="relative w-full h-[84px]" ref={popoverRef}>
                  <button
                    type="button"
                    onClick={() => setIsOptionsPopoverOpen(!isOptionsPopoverOpen)}
                    className={`w-full h-full p-2.5 rounded-xl flex flex-col items-center justify-between text-center transition-all duration-150 active:scale-95 cursor-pointer border select-none ${
                      isOptionsPopoverOpen
                        ? 'bg-[var(--color-accent)] text-[var(--color-card-text)] border-[var(--color-accent)] shadow-md'
                        : 'bg-[var(--color-secondary)] hover:bg-[var(--color-secondary-elevated)] border-[var(--color-border)] text-[var(--color-card-text)] shadow-sm'
                    }`}
                  >
                    <div className="h-5 flex items-center justify-center space-x-1.5 w-full text-center">
                      <Crown className="w-3.5 h-3.5 text-[var(--color-accent-fg)]" />
                      <span className="text-caption font-bold uppercase tracking-tight">
                        Ambos
                      </span>
                    </div>

                    {/* Label */}
                    <span className="h-6 flex items-center justify-center text-xs font-bold uppercase tracking-wider leading-none w-full text-center">
                      Xixi + Cocô
                    </span>

                    {/* Status prompt */}
                    <span className="h-4 flex items-center justify-center text-xs font-medium opacity-80 w-full text-center flex items-center gap-0.5">
                      Opções <ChevronDown className="w-2.5 h-2.5" />
                    </span>
                  </button>

                  {/* Options Popover */}
                  <AnimatePresence>
                    {isOptionsPopoverOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                        className="absolute bottom-full mb-3 right-0 sm:right-auto sm:left-1/2 sm:-translate-x-1/2 w-72 bg-[var(--color-secondary)] border border-[var(--color-border)] rounded-xl p-3.5 shadow-xl z-50 text-[var(--color-card-text)]"
                      >
                        <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-2 mb-2.5">
                          <div className="flex items-center space-x-2">
                            <Crown className="w-4 h-4 text-[var(--color-accent-fg)]" />
                            <div>
                              <h4 className="text-xs font-bold">Opções da Troca</h4>
                              <p className="text-xs opacity-80">Ações rápidas e detalhes</p>
                            </div>
                          </div>
                        </div>

                        {/* Option 1: Quick Both (Xixi + Cocô) */}
                        <button
                          type="button"
                          onClick={() => {
                            handleQuickChange('ambos');
                            setIsOptionsPopoverOpen(false);
                          }}
                          className="w-full mb-2 p-2.5 rounded-xl bg-[var(--color-accent)]/30 hover:bg-[var(--color-accent)]/50 border border-[var(--color-accent)]/40 text-left flex items-center justify-between transition cursor-pointer active:scale-98"
                        >
                          <div className="flex items-center space-x-2.5">
                            <Crown className="w-4 h-4 text-[var(--color-accent-fg)]" />
                            <div>
                              <span className="text-xs font-bold block">Registrar Ambos</span>
                              <span className="text-xs opacity-80">Xixi e cocô juntos</span>
                            </div>
                          </div>
                          <Check className="w-4 h-4 text-[var(--color-accent-fg)]" />
                        </button>

                        {/* Option 2: Anti-rash cream toggle */}
                        <div className="mb-2.5 p-2.5 rounded-xl bg-[var(--color-dominant)]/15 border border-[var(--color-border)] flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <ShieldCheck className="w-4 h-4 text-[var(--color-success-fg)]" />
                            <div>
                              <span className="text-xs font-semibold block">
                                Pomada antiassaduras
                              </span>
                              <span className="text-xs opacity-75">
                                {hasAppliedCream ? 'Marcada como aplicada' : 'Marcar proteção na pele'}
                              </span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setHasAppliedCream(!hasAppliedCream)}
                            className={`w-9 h-5 rounded-full p-0.5 transition cursor-pointer ${
                              hasAppliedCream ? 'bg-[var(--color-accent)]' : 'bg-[var(--color-secondary)]'
                            }`}
                          >
                            <div
                              className={`w-4 h-4 rounded-full bg-[var(--color-secondary)] transition-transform ${
                                hasAppliedCream ? 'translate-x-4' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </div>

                        {/* Option 3: Complete Details Modal (DiaperModal) */}
                        <button
                          type="button"
                          onClick={() => {
                            setIsOptionsPopoverOpen(false);
                            onOpenDiaperModal();
                          }}
                          className="w-full py-2 px-3 rounded-xl bg-[var(--color-dominant)]/15 hover:bg-[var(--color-dominant)]/25 border border-[var(--color-border)] text-xs font-bold flex items-center justify-center space-x-1.5 transition active:scale-95 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-[var(--color-accent-fg)]" />
                          <span>Detalhar Cor, Consistência e Notas</span>
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Floating Quick Actions: 3 buttons with ideal UX spacing (12px mobile, 16px desktop) and 48x48px touch targets */}
      <div className="relative z-20 pb-3 sm:pb-4 px-4 sm:px-6 shrink-0 w-full">
        <div
          className="quick-actions-buttons-container flex items-center justify-center mx-auto"
          style={{ gap: 'var(--quick-actions-gap, 12px)' }}
        >
          {/* Action 1: Sun or Moon Button navigating to Sleep gauge */}
          <button
            type="button"
            onClick={onSwitchToSleepGauge}
            title={
              isSleeping
                ? 'Ir para Medidor de Sono (Em andamento)'
                : isDaytime
                  ? 'Ir para Medidor de Soneca'
                  : 'Ir para Medidor de Sono'
            }
            className={`relative flex items-center justify-center w-12 h-12 min-w-[48px] min-h-[48px] rounded-xl transition duration-150 active:scale-95 cursor-pointer border shadow-sm ${
              isSleeping
                ? 'bg-[var(--color-accent)] hover:bg-[var(--color-accent)] border-[var(--color-accent)] text-[var(--color-card-text)]'
                : isDaytime
                  ? 'bg-[var(--color-secondary)] hover:bg-[var(--color-secondary-elevated)] border-[var(--color-border)] text-[var(--color-warning-fg)]'
                  : 'bg-[var(--color-secondary)] hover:bg-[var(--color-secondary-elevated)] border-[var(--color-border)] text-[var(--color-accent-fg)]'
            }`}
          >
            <div className="flex flex-col items-center justify-center">
              {isDaytime ? (
                <Sun className="w-5 h-5 stroke-[2.2]" />
              ) : (
                <Moon className="w-5 h-5 stroke-[2.2]" />
              )}
            </div>
            {isSleeping && <PulsingDot color="teal" />}
          </button>

          {/* Action 2: Breastfeeding / Peito */}
          <button
            type="button"
            onClick={onSwitchToBreastfeedingGauge}
            title={
              isNursingActive
                ? 'Ir para Medidor de Amamentação (Mamada ativa)'
                : 'Ir para Medidor de Amamentação / Peito'
            }
            className={`relative flex items-center justify-center w-12 h-12 min-w-[48px] min-h-[48px] rounded-xl transition duration-150 active:scale-95 cursor-pointer border shadow-sm ${
              isNursingActive
                ? 'bg-[var(--color-accent)]/80 hover:bg-[var(--color-accent)] border-[var(--color-accent)] text-[var(--color-card-text)]'
                : 'bg-[var(--color-secondary)] hover:bg-[var(--color-secondary-elevated)] border-[var(--color-border)] text-[var(--color-accent-fg)]'
            }`}
          >
            <Baby className={`w-5 h-5 ${isNursingActive ? 'text-white' : 'text-pink-300'}`} />
            {isNursingActive && <PulsingDot color="pink" />}
          </button>

          {/* Action 3: Formula / Mamadeira */}
          <button
            type="button"
            onClick={onOpenFormulaDrawer}
            title="Registrar Mamadeira"
            className="relative flex items-center justify-center w-12 h-12 min-w-[48px] min-h-[48px] rounded-xl bg-[var(--color-secondary)] hover:bg-[var(--color-secondary-elevated)] border border-[var(--color-border)] text-[var(--color-accent-fg)] transition duration-150 active:scale-95 cursor-pointer shadow-sm"
          >
            <Milk className="w-5 h-5 text-cyan-300" />
          </button>

          {/* Action 4: Meal / Comeu */}
          {onOpenMealModal && (
            <button
              type="button"
              onClick={onOpenMealModal}
              title="Registrar Alimentação / Comeu"
              className="relative flex items-center justify-center w-12 h-12 min-w-[48px] min-h-[48px] rounded-xl bg-[var(--color-secondary)] hover:bg-[var(--color-secondary-elevated)] border border-[var(--color-border)] text-[var(--color-accent-fg)] transition duration-150 active:scale-95 cursor-pointer shadow-sm"
            >
              <Utensils className="w-5 h-5 text-rose-400" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
