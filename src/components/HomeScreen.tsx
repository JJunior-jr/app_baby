import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import {
  Baby,
  Utensils,
  Plus,
  List,
  Sparkles,
  Send,
  Info,
  CheckCircle2,
  Clock,
  Shirt,
  Moon,
  Volume2,
  WifiOff,
  RefreshCw,
  Sliders,
  Sun,
  Milk,
  Droplets,
  Activity,
  Bell,
  Gauge,
  Share2,
  X,
  Check,
} from 'lucide-react';
import { ActivityItem, CustomActivityDefinition, UserProfile, SyncStatusState } from '../types';
import { FormulaDrawer } from './modals/FormulaDrawer';
import { remindersService } from '../services/reminders';
import { syncService } from '../services/syncService';
import { isDaytimeInBrazil } from '../services/brazilTime';
import { SleepGaugeView } from './SleepGaugeView';
import { BreastfeedingGaugeView } from './BreastfeedingGaugeView';
import { DiaperGaugeView } from './DiaperGaugeView';
import { GaugeHeaderBar } from './GaugeHeaderBar';
import { notificationService } from '../services/notificationService';
import { PulsingDot } from './PulsingDot';
import { showToast as showGlobalToast } from '../services/toastStore';
import { AvatarDisplay } from '../services/avatars';
import {
  ActivationChecklistItem,
  OnboardingState,
  onboardingService,
} from '../services/onboarding';
import { ActivationChecklistContent } from './ActivationChecklistCard';
import { resolveBabyProfile } from '../utils/babyName';

interface HomeScreenProps {
  currentUser: UserProfile | null;
  activities?: ActivityItem[];
  onOpenAuth: () => void;
  onOpenDockerGuide: () => void;
  onOpenManageActivities: () => void;
  onOpenNewActivity: () => void;
  onOpenActivitySheet: () => void;
  onOpenSleepModal: () => void;
  onOpenBreastfeedingModal: () => void;
  onOpenDiaperModal: () => void;
  onOpenMealModal: () => void;
  onQuickTrack: (type: 'sleep' | 'diaper_xixi' | 'diaper_coco' | 'custom', customName?: string) => void;
  onSaveFormula?: (data: any, notes?: string) => void;
  onSaveBreastfeeding?: (data: any) => void;
  onSaveDiaper?: (data: any) => void;
  customActivities: CustomActivityDefinition[];
  onOpenFeedback?: () => void;
  onOpenOfflineSync?: () => void;
  onOpenNotificationCenter?: () => void;
  onOpenFamilySharing?: () => void;
  onboardingState?: OnboardingState;
  onOpenChecklist?: () => void;
  onActionChecklistStep?: (stepId: ActivationChecklistItem['id']) => void;
  onDismissChecklist?: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  currentUser,
  activities = [],
  onOpenAuth,
  onOpenDockerGuide,
  onOpenManageActivities,
  onOpenNewActivity,
  onOpenActivitySheet,
  onOpenSleepModal,
  onOpenBreastfeedingModal,
  onOpenDiaperModal,
  onOpenMealModal,
  onQuickTrack,
  onSaveFormula,
  onSaveBreastfeeding,
  onSaveDiaper,
  customActivities,
  onOpenFeedback,
  onOpenOfflineSync,
  onOpenNotificationCenter,
  onOpenFamilySharing,
  onboardingState,
  onOpenChecklist,
  onActionChecklistStep,
  onDismissChecklist,
}) => {
  const [syncStatus, setSyncStatus] = useState<SyncStatusState>(() => syncService.getSyncStatus());
  const [pendingAlarmsCount, setPendingAlarmsCount] = useState<number>(() =>
    notificationService.getPendingCount()
  );

  useEffect(() => {
    notificationService.init();
    const updateAlarms = () => {
      setPendingAlarmsCount(notificationService.getPendingCount());
    };
    const unsub = notificationService.subscribe(updateAlarms);
    return () => unsub();
  }, []);

  // Sleep state and timers - initialized DEACTIVATED by default unless an active session exists in localStorage
  const [isSleeping, setIsSleeping] = useState<boolean>(() => {
    try {
      const savedStart = localStorage.getItem('babyjohn_active_sleep_start');
      return savedStart !== null && !isNaN(parseInt(savedStart, 10)) && parseInt(savedStart, 10) > 0;
    } catch {
      return false;
    }
  });
  const [sleepAnimation, setSleepAnimation] = useState<boolean>(false);
  const [sleepSeconds, setSleepSeconds] = useState<number>(() => {
    try {
      const savedStart = localStorage.getItem('babyjohn_active_sleep_start');
      if (savedStart !== null) {
        const start = parseInt(savedStart, 10);
        if (!isNaN(start) && start > 0) {
          return Math.max(0, Math.floor((Date.now() - start) / 1000));
        }
      }
    } catch {}
    return 0; // Starts at 0
  });

  const [homeViewType, setHomeViewType] = useState<'list' | 'gauge'>(() => {
    try {
      const saved = localStorage.getItem('babyjohn_home_view');
      return (saved === 'list' || saved === 'gauge') ? (saved as 'list' | 'gauge') : 'gauge';
    } catch {
      return 'gauge';
    }
  });

  const handleSetHomeViewType = (type: 'list' | 'gauge') => {
    setHomeViewType(type);
    try {
      localStorage.setItem('babyjohn_home_view', type);
    } catch {}
  };

  // UI Visibility Flags
  const isAiAssistantVisible = false;
  const isBabyJohnVisible = false;
  const isRoutineLevelVisible = false;

  const [aiQuestion, setAiQuestion] = useState('');
  const [aiResponse, setAiResponse] = useState<string | null>(null);

  // Breastfeeding timer state - initialized DEACTIVATED (null) by default unless active in localStorage
  const [activeBreastSide, setActiveBreastSide] = useState<'left' | 'right' | null>(() => {
    try {
      const savedSide = localStorage.getItem('babyjohn_active_nursing_side');
      const savedStart = localStorage.getItem('babyjohn_active_nursing_start');
      if (savedSide && (savedSide === 'left' || savedSide === 'right') && savedStart) {
        const start = parseInt(savedStart, 10);
        if (!isNaN(start) && start > 0) {
          return savedSide as 'left' | 'right';
        }
      }
    } catch {}
    return null; // Starts deactivated
  });

  const [leftNursingSeconds, setLeftNursingSeconds] = useState<number>(() => {
    try {
      const savedSide = localStorage.getItem('babyjohn_active_nursing_side');
      const savedStart = localStorage.getItem('babyjohn_active_nursing_start');
      const savedLeftSecs = localStorage.getItem('babyjohn_active_nursing_left_secs');
      let base = savedLeftSecs ? parseInt(savedLeftSecs, 10) || 0 : 0;
      if (savedSide === 'left' && savedStart) {
        const start = parseInt(savedStart, 10);
        if (!isNaN(start)) {
          const elapsed = Math.floor((Date.now() - start) / 1000);
          if (elapsed > 0) base += elapsed;
        }
      }
      return base;
    } catch {
      return 0;
    }
  });

  const [rightNursingSeconds, setRightNursingSeconds] = useState<number>(() => {
    try {
      const savedSide = localStorage.getItem('babyjohn_active_nursing_side');
      const savedStart = localStorage.getItem('babyjohn_active_nursing_start');
      const savedRightSecs = localStorage.getItem('babyjohn_active_nursing_right_secs');
      let base = savedRightSecs ? parseInt(savedRightSecs, 10) || 0 : 0;
      if (savedSide === 'right' && savedStart) {
        const start = parseInt(savedStart, 10);
        if (!isNaN(start)) {
          const elapsed = Math.floor((Date.now() - start) / 1000);
          if (elapsed > 0) base += elapsed;
        }
      }
      return base;
    } catch {
      return 0;
    }
  });

  const [nursingSeconds, setNursingSeconds] = useState<number>(() => leftNursingSeconds + rightNursingSeconds);
  const [activeSessionPromptDismissed, setActiveSessionPromptDismissed] = useState<boolean>(false);
  const [gaugeSubView, setGaugeSubView] = useState<'sono' | 'amamentacao' | 'fralda'>(() => {
    try {
      return (localStorage.getItem('babyjohn_gauge_subview') as 'sono' | 'amamentacao' | 'fralda') || 'sono';
    } catch {
      return 'sono';
    }
  });

  const handleSetGaugeSubView = (sub: 'sono' | 'amamentacao' | 'fralda') => {
    setGaugeSubView(sub);
    try {
      localStorage.setItem('babyjohn_gauge_subview', sub);
    } catch {}
  };

  useEffect(() => {
    const onGaugeSync = (ev: Event) => {
      const detail = (ev as CustomEvent<'sono' | 'amamentacao' | 'fralda'>).detail;
      if (detail === 'sono' || detail === 'amamentacao' || detail === 'fralda') {
        setGaugeSubView(detail);
        setHomeViewType('gauge');
      }
    };
    window.addEventListener('babyjohn:gauge-subview', onGaugeSync);
    return () => window.removeEventListener('babyjohn:gauge-subview', onGaugeSync);
  }, []);

  const [isFormulaDrawerOpen, setIsFormulaDrawerOpen] = useState(false);
  const [activeRemindersCount, setActiveRemindersCount] = useState<number>(() => remindersService.getActiveCount());
  const [isDaytime, setIsDaytime] = useState<boolean>(() => isDaytimeInBrazil());

  useEffect(() => {
    const checkTime = () => setIsDaytime(isDaytimeInBrazil());
    checkTime();
    const timer = setInterval(checkTime, 30000);
    window.addEventListener('focus', checkTime);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', checkTime);
    };
  }, []);

  useEffect(() => {
    const syncReminders = () => {
      setActiveRemindersCount(remindersService.getActiveCount());
    };
    syncReminders();
    window.addEventListener('focus', syncReminders);
    return () => window.removeEventListener('focus', syncReminders);
  }, []);

  // Sync state subscription
  useEffect(() => {
    const unsubscribe = syncService.subscribe((status) => {
      setSyncStatus(status);
    });
    return () => unsubscribe();
  }, []);

  // Real-time sleep timer when isSleeping is active
  useEffect(() => {
    let sleepInterval: NodeJS.Timeout | null = null;
    if (isSleeping) {
      sleepInterval = setInterval(() => {
        setSleepSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (sleepInterval) clearInterval(sleepInterval);
    };
  }, [isSleeping]);

  // Sync active sleep state when SleepModal saves/toggles in-progress status
  useEffect(() => {
    const onSleepSync = (ev: Event) => {
      const detail = (ev as CustomEvent<{ isSleeping: boolean; startMs: number }>).detail;
      if (!detail) return;
      setIsSleeping(detail.isSleeping);
      if (detail.isSleeping && detail.startMs > 0) {
        setSleepSeconds(Math.max(0, Math.floor((Date.now() - detail.startMs) / 1000)));
      } else {
        setSleepSeconds(0);
      }
    };
    window.addEventListener('babyjohn:sleep-sync', onSleepSync);
    return () => window.removeEventListener('babyjohn:sleep-sync', onSleepSync);
  }, []);

  // Real-time nursing timer (updates left and right sides)
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (activeBreastSide === 'left') {
      interval = setInterval(() => {
        setLeftNursingSeconds((prev) => prev + 1);
        setNursingSeconds((prev) => prev + 1);
      }, 1000);
    } else if (activeBreastSide === 'right') {
      interval = setInterval(() => {
        setRightNursingSeconds((prev) => prev + 1);
        setNursingSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [activeBreastSide]);

  const showToast = (msg: string) => showGlobalToast(msg);

  const formatSleepTime = (totalSec: number) => {
    const hours = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${Math.max(1, mins)}min`;
  };

  const formatNursingTime = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const clearActiveNursingSessionStorage = () => {
    try {
      localStorage.removeItem('babyjohn_active_nursing_side');
      localStorage.removeItem('babyjohn_active_nursing_start');
      localStorage.removeItem('babyjohn_active_nursing_left_secs');
      localStorage.removeItem('babyjohn_active_nursing_right_secs');
    } catch {}
  };

  const clearActiveSleepSessionStorage = () => {
    try {
      localStorage.removeItem('babyjohn_active_sleep_start');
    } catch {}
  };

  // Handle side click
  const handleBreastSideClick = (side: 'left' | 'right') => {
    if (activeBreastSide === side) {
      // Toggle off and save
      const sideSec = side === 'left' ? leftNursingSeconds : rightNursingSeconds;
      const minutesElapsed = Math.max(1, Math.round(sideSec / 60));
      const sideLabel = side === 'left' ? 'Lado Esquerdo' : 'Lado Direito';
      onQuickTrack('custom', `Amamentação (${sideLabel} - ${minutesElapsed} min)`);
      setActiveBreastSide(null);
      clearActiveNursingSessionStorage();
      showToast(`Amamentação no ${sideLabel} (${minutesElapsed} min) registrada!`);
    } else {
      // Switch or start
      setActiveBreastSide(side);
      try {
        localStorage.setItem('babyjohn_active_nursing_side', side);
        localStorage.setItem('babyjohn_active_nursing_start', String(Date.now()));
      } catch {}
      setActiveSessionPromptDismissed(false);
      showToast(`Cronômetro iniciado: Lado ${side === 'left' ? 'Esquerdo' : 'Direito'}`);
    }
  };

  const handleToggleBreastSideGauge = (side: 'left' | 'right') => {
    if (activeBreastSide === side) {
      // Conclui e registra o fim da mamada diretamente ao tocar no botão ativo
      let leftM = Math.round(leftNursingSeconds / 60);
      let rightM = Math.round(rightNursingSeconds / 60);
      if (leftM === 0 && rightM === 0) {
        if (side === 'left' || leftNursingSeconds > 0) leftM = 1;
        else rightM = 1;
      }
      handleSaveNursingSession(leftM, rightM);
    } else {
      setActiveBreastSide(side);
      try {
        localStorage.setItem('babyjohn_active_nursing_side', side);
        localStorage.setItem('babyjohn_active_nursing_start', String(Date.now()));
      } catch {}
      setActiveSessionPromptDismissed(false);
      showToast(`Mamando no lado ${side === 'left' ? 'Esquerdo' : 'Direito'}`);
    }
  };

  const handleResetNursingTimers = () => {
    setActiveBreastSide(null);
    clearActiveNursingSessionStorage();
    setLeftNursingSeconds(0);
    setRightNursingSeconds(0);
    setNursingSeconds(0);
    showToast('Cronômetros de amamentação zerados.');
  };

  // Calculate total nursing seconds in the last 24h from activities and/or localStorage
  const calculatePast24hNursingSeconds = (): number => {
    let seconds = 0;
    const now = Date.now();
    const oneDayMs = 24 * 60 * 60 * 1000;

    if (activities && activities.length > 0) {
      for (const act of activities) {
        const actTime = act.timestamp ? new Date(act.timestamp).getTime() : 0;
        const isRecent = actTime > 0 ? (now - actTime >= 0 && now - actTime <= oneDayMs) : true;
        const isToday = act.dateStr === '2026-08-19' || act.dateStr === new Date().toISOString().split('T')[0];

        if (!isRecent && !isToday) continue;

        if (act.type === 'amamentacao') {
          const bf = act.details?.breastfeeding;
          if (bf?.mode === 'formula') continue;

          let mins = 0;
          if (bf?.leftMinutes || bf?.rightMinutes) {
            mins = (bf.leftMinutes || 0) + (bf.rightMinutes || 0);
          } else if (act.durationMinutes) {
            mins = act.durationMinutes;
          } else if (!act.title.toLowerCase().includes('mamadeira') && !act.title.toLowerCase().includes('fórmula')) {
            mins = 15;
          }
          seconds += mins * 60;
        } else if (act.type === 'custom' && act.title.toLowerCase().includes('amamentação')) {
          const matchTotal = act.title.match(/Total:\s*(\d+)\s*min/i);
          const matchMin = act.title.match(/(\d+)\s*min/i);
          if (matchTotal && matchTotal[1]) {
            seconds += parseInt(matchTotal[1], 10) * 60;
          } else if (matchMin && matchMin[1]) {
            seconds += parseInt(matchMin[1], 10) * 60;
          } else {
            seconds += 15 * 60;
          }
        }
      }
    }

    try {
      const saved = localStorage.getItem('babyjohn_past_nursing_seconds_24h');
      if (saved !== null) {
        const savedVal = parseInt(saved, 10);
        if (!isNaN(savedVal) && savedVal > 0) {
          seconds = Math.max(seconds, savedVal);
        }
      } else if (seconds === 0) {
        // Realistic default baseline (e.g. 1h 45m = 6300s) if no prior records exist yet
        seconds = 105 * 60;
        localStorage.setItem('babyjohn_past_nursing_seconds_24h', String(seconds));
      }
    } catch {}

    return seconds;
  };

  const [past24hNursingSeconds, setPast24hNursingSeconds] = useState<number>(() => calculatePast24hNursingSeconds());

  useEffect(() => {
    setPast24hNursingSeconds(calculatePast24hNursingSeconds());
  }, [activities]);

  const handleAdjust24hNursingSeconds = (addedSeconds: number) => {
    setPast24hNursingSeconds((prev) => {
      const next = Math.max(0, prev + addedSeconds);
      try {
        localStorage.setItem('babyjohn_past_nursing_seconds_24h', String(next));
      } catch {}
      return next;
    });
    const mins = Math.round(addedSeconds / 60);
    showToast(addedSeconds > 0 ? `+${mins} min adicionados ao acumulado de 24h` : `${mins} min ajustados`);
  };

  const handleSaveNursingSession = (leftMinutes: number, rightMinutes: number) => {
    const totalMin = Math.max(1, leftMinutes + rightMinutes);
    const addedSec = totalMin * 60;

    setPast24hNursingSeconds((prev) => {
      const next = prev + addedSec;
      try {
        localStorage.setItem('babyjohn_past_nursing_seconds_24h', String(next));
      } catch {}
      return next;
    });

    if (onSaveBreastfeeding) {
      onSaveBreastfeeding({
        mode: 'peito',
        leftMinutes,
        rightMinutes,
        durationMinutes: totalMin,
        feeling: 'Amamentação tranquila',
      });
    } else {
      onQuickTrack('custom', `Amamentação (Esq: ${leftMinutes}m, Dir: ${rightMinutes}m - Total: ${totalMin} min)`);
    }

    setActiveBreastSide(null);
    clearActiveNursingSessionStorage();
    setLeftNursingSeconds(0);
    setRightNursingSeconds(0);
    setNursingSeconds(0);
    showToast(`Mamada registrada: ${totalMin} min (Esq: ${leftMinutes}m · Dir: ${rightMinutes}m)`);
  };

  const handleQuickSaveFormula = (ml: number, leftoverMl: number = 0) => {
    const consumed = Math.max(0, ml - leftoverMl);
    const pct = ml > 0 ? Math.round((consumed / ml) * 100) : 100;
    if (onSaveFormula) {
      onSaveFormula({
        offeredMl: ml,
        leftoverMl: leftoverMl,
        consumedMl: consumed,
        consumedPercentage: pct,
        milkType: 'formula',
        notes:
          leftoverMl > 0
            ? `Ofertado: ${ml}ml · Sobrou: ${leftoverMl}ml`
            : 'Registro rápido via Gauge',
      });
    } else {
      onQuickTrack('custom', `Mamadeira (${consumed}ml Fórmula)`);
    }
    showToast(
      leftoverMl > 0
        ? `Mamadeira registrada: ${consumed}ml bebidos (${leftoverMl}ml sobraram)`
        : `Mamadeira de ${ml}ml registrada!`
    );
  };

  // Handle sleep click with green animation, returning to yellow with in-progress status
  const handleSleepClick = () => {
    if (!isSleeping) {
      // Start sleeping: trigger green registration animation
      setSleepAnimation(true);
      setIsSleeping(true);
      setSleepSeconds(0);
      try {
        localStorage.setItem('babyjohn_active_sleep_start', String(Date.now()));
      } catch {}
      setActiveSessionPromptDismissed(false);
      onQuickTrack('sleep');
      const baby = resolveBabyProfile(currentUser, onboardingState);
      const label = isDaytime ? 'Soneca diurna' : 'Sono noturno';
      showToast(`${label} iniciada! ${baby.withSubjectArticle} começou a dormir.`);
      // After 1.4s, green animation ends and card returns to yellow showing "Em andamento"
      setTimeout(() => {
        setSleepAnimation(false);
      }, 1400);
    } else {
      // If already sleeping, finish and save
      const baby = resolveBabyProfile(currentUser, onboardingState);
      const durationText = formatSleepTime(sleepSeconds);
      setIsSleeping(false);
      clearActiveSleepSessionStorage();
      setSleepSeconds(0);
      showToast(`Sono finalizado (${durationText})! ${baby.withSubjectArticle} acordou.`);
    }
  };

  const handleAiAsk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiQuestion.trim()) return;
    const baby = resolveBabyProfile(currentUser, onboardingState);
    setAiResponse(
      `Sobre ${baby.withObjectArticle}: ${baby.gender === 'feminino' ? 'Ela' : 'Ele'} dormiu bem na última noite e a próxima janela de sono ideal é por volta das 00:44. Mantenha o ambiente calmo e meia-luz.`
    );
  };

  const handleConfirmFormula = (data: any, notes?: string) => {
    const isObject = typeof data === 'object' && data !== null;
    const consumed = isObject ? data.consumedMl : data;
    const pct = isObject ? data.consumedPercentage : 100;
    if (onSaveFormula) {
      onSaveFormula(data, notes);
    } else {
      onQuickTrack('custom', `Mamadeira (${consumed}ml - ${pct}%)`);
    }
    showToast(`Mamadeira registrada: ${consumed}ml (${pct}%)!`);
  };

  const [showReopenPopover, setShowReopenPopover] = useState<boolean>(() => {
    try {
      const hasSleep = localStorage.getItem('babyjohn_active_sleep_start');
      const hasNursing = localStorage.getItem('babyjohn_active_nursing_start');
      const inSession = sessionStorage.getItem('babyjohn_session_started');
      if ((hasSleep || hasNursing) && !inSession) {
        return true;
      }
    } catch {}
    return false;
  });

  useEffect(() => {
    try {
      sessionStorage.setItem('babyjohn_session_started', 'true');
    } catch {}

    const handleReopenCheck = () => {
      if (document.visibilityState === 'visible') {
        const hasSleep = localStorage.getItem('babyjohn_active_sleep_start');
        const hasNursing = localStorage.getItem('babyjohn_active_nursing_start');
        if (hasSleep || hasNursing) {
          setShowReopenPopover(true);
        }
      }
    };

    document.addEventListener('visibilitychange', handleReopenCheck);
    window.addEventListener('focus', handleReopenCheck);
    return () => {
      document.removeEventListener('visibilitychange', handleReopenCheck);
      window.removeEventListener('focus', handleReopenCheck);
    };
  }, []);

  const activeSessionPopover = showReopenPopover && !activeSessionPromptDismissed && (activeBreastSide || isSleeping) ? (
    <div className="fixed top-12 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-[400px] p-4 rounded-[var(--app-card-radius)] bg-[var(--color-secondary)]/95 backdrop-blur-xl border border-[var(--color-border)] shadow-2xl text-[var(--color-card-text)] flex flex-col space-y-3 animate-in fade-in slide-in-from-top-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <PulsingDot color="emerald" className="relative shrink-0" size="sm" />
          <span className="px-2.5 py-0.5 rounded-lg bg-[var(--color-dominant)]/20 border border-[var(--color-border)] text-[var(--color-card-text)] text-caption font-bold uppercase tracking-wider">
            Sessão em Andamento
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            setShowReopenPopover(false);
            setActiveSessionPromptDismissed(true);
          }}
          className="w-7 h-7 rounded-lg bg-[var(--color-dominant)]/20 hover:bg-[var(--color-dominant)]/30 border border-[var(--color-border)] flex items-center justify-center opacity-80 hover:opacity-100 transition cursor-pointer"
          title="Ocultar aviso"
          aria-label="Ocultar aviso"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Content text */}
      <div className="text-xs text-[var(--color-card-text)] font-medium leading-relaxed">
        {activeBreastSide ? (
          <span>
            Amamentação no <strong className="text-[var(--color-accent-fg)] font-bold">Lado {activeBreastSide === 'left' ? 'Esquerdo' : 'Direito'}</strong> em andamento há <strong className="font-mono text-[var(--color-warning-fg)] font-bold">{formatNursingTime(nursingSeconds)}</strong> min.
          </span>
        ) : (
          <span>
            Registro de <strong className="text-[var(--color-accent-fg)] font-bold">sono</strong> ativo em andamento há <strong className="font-mono text-[var(--color-warning-fg)] font-bold">{formatSleepTime(sleepSeconds)}</strong>.
          </span>
        )}
      </div>

      {/* Action buttons */}
      <div className="flex items-center space-x-2 pt-0.5">
        <button
          type="button"
          onClick={() => {
            if (activeBreastSide) {
              let leftM = Math.round(leftNursingSeconds / 60);
              let rightM = Math.round(rightNursingSeconds / 60);
              if (leftM === 0 && rightM === 0) {
                if (activeBreastSide === 'left' || leftNursingSeconds > 0) leftM = 1;
                else rightM = 1;
              }
              handleSaveNursingSession(leftM, rightM);
            } else if (isSleeping) {
              handleSleepClick();
            }
            setShowReopenPopover(false);
            setActiveSessionPromptDismissed(true);
          }}
          className="flex-1 py-2.5 px-3 rounded-xl bg-[var(--color-success)] hover:bg-[var(--color-success)] border border-[var(--color-success)]/50 text-[var(--color-on-success)] text-xs font-bold shadow-sm active:scale-95 transition cursor-pointer flex items-center justify-center gap-1.5"
        >
          <Check className="w-4 h-4 shrink-0" />
          <span>Concluir & Salvar</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setShowReopenPopover(false);
            setActiveSessionPromptDismissed(true);
          }}
          className="py-2.5 px-3 rounded-xl bg-[var(--color-dominant)]/20 hover:bg-[var(--color-dominant)]/30 text-[var(--color-card-text)] text-xs font-bold border border-[var(--color-border)] active:scale-95 transition cursor-pointer"
        >
          Manter Ativo
        </button>
      </div>
    </div>
  ) : null;

  const gaugeContainerRef = useRef<HTMLDivElement>(null);

  const checklistSummary = onboardingState
    ? onboardingService.getActivationChecklist(onboardingState, activities)
    : null;

  // If user selected minimalist gauge view, render unified GaugeHeaderBar + active subview
  if (homeViewType === 'gauge') {
    return (
      <div ref={gaugeContainerRef} className="flex-1 flex flex-col min-h-0 overflow-hidden relative bg-[var(--color-dominant)] text-[var(--color-text-primary)]">
        {/* Single Unified Header Bar for all Gauge views */}
        <GaugeHeaderBar
          currentMode={gaugeSubView}
          onSelectMode={(mode) => handleSetGaugeSubView(mode)}
          onSwitchToCardsView={() => handleSetHomeViewType('list')}
          onOpenFamilySharing={onOpenFamilySharing}
          checklistCompletedCount={checklistSummary?.completedCount ?? 0}
          checklistTotalCount={checklistSummary?.items.length ?? 0}
          checklistDismissed={onboardingState?.checklistDismissed ?? true}
          onOpenChecklist={onOpenChecklist}
          onAdjustSleepSeconds={(deltaSeconds) => {
            setSleepSeconds((prev) => {
              const next = Math.max(0, prev + deltaSeconds);
              if (isSleeping) {
                try {
                  localStorage.setItem('babyjohn_active_sleep_start', String(Date.now() - next * 1000));
                } catch {}
              }
              return next;
            });
            showToast('Tempo de sono ajustado!');
          }}
          sleepSeconds={sleepSeconds}
          isSleeping={isSleeping}
          onAdjust24hNursingSeconds={handleAdjust24hNursingSeconds}
          total24hNursingSeconds={past24hNursingSeconds}
          onAdjustLastDiaperChange={(minutesAgo) => {
            const adjustedTime = Date.now() - (minutesAgo * 60 * 1000);
            try {
              localStorage.setItem('babyjohn_last_diaper_timestamp', String(adjustedTime));
            } catch {}
            showToast(minutesAgo === 0 ? 'Fralda marcada como trocada agora!' : `Ajustado para ${minutesAgo}m atrás`);
          }}
        />

        {/* Dynamic Center/Bottom Gauge Content */}
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden relative">
          {gaugeSubView === 'amamentacao' ? (
            <BreastfeedingGaugeView
              currentUser={currentUser}
              leftSeconds={leftNursingSeconds}
              rightSeconds={rightNursingSeconds}
              activeSide={activeBreastSide}
              past24hNursingSeconds={past24hNursingSeconds}
              onAdjust24hNursingSeconds={handleAdjust24hNursingSeconds}
              onToggleSide={handleToggleBreastSideGauge}
              onResetTimers={handleResetNursingTimers}
              onSaveSession={handleSaveNursingSession}
              onOpenFormulaDrawer={() => setIsFormulaDrawerOpen(true)}
              onQuickSaveFormula={handleQuickSaveFormula}
              onSwitchToCardsView={() => handleSetHomeViewType('list')}
              onSwitchToSleepGauge={() => handleSetGaugeSubView('sono')}
              onSwitchToDiaperGauge={() => handleSetGaugeSubView('fralda')}
              isSleeping={isSleeping}
              onToggleSleep={handleSleepClick}
              onOpenDiaperModal={onOpenDiaperModal}
              onOpenMealModal={onOpenMealModal}
            />
          ) : gaugeSubView === 'fralda' ? (
            <DiaperGaugeView
              currentUser={currentUser}
              activities={activities}
              onQuickSaveDiaper={(type, notes) => {
                if (onSaveDiaper) {
                  onSaveDiaper({ diaperType: type, notes });
                } else if (type === 'xixi') {
                  onQuickTrack('diaper_xixi');
                } else if (type === 'coco') {
                  onQuickTrack('diaper_coco');
                } else {
                  onQuickTrack('custom', 'Fralda (Xixi + Cocô)');
                }
              }}
              onOpenDiaperModal={onOpenDiaperModal}
              onSwitchToCardsView={() => handleSetHomeViewType('list')}
              onSwitchToSleepGauge={() => handleSetGaugeSubView('sono')}
              onSwitchToBreastfeedingGauge={() => handleSetGaugeSubView('amamentacao')}
              isSleeping={isSleeping}
              isNursingActive={Boolean(activeBreastSide)}
              onToggleSleep={handleSleepClick}
              onOpenFormulaDrawer={() => setIsFormulaDrawerOpen(true)}
              onOpenMealModal={onOpenMealModal}
            />
          ) : (
            <SleepGaugeView
              currentUser={currentUser}
              isSleeping={isSleeping}
              isNursingActive={Boolean(activeBreastSide)}
              sleepSeconds={sleepSeconds}
              onToggleSleep={handleSleepClick}
              onAdjustSleepSeconds={(deltaSeconds) => {
                setSleepSeconds((prev) => {
                  const next = Math.max(0, prev + deltaSeconds);
                  if (isSleeping) {
                    try {
                      localStorage.setItem('babyjohn_active_sleep_start', String(Date.now() - next * 1000));
                    } catch {}
                  }
                  return next;
                });
                showToast('Tempo de sono ajustado!');
              }}
              onOpenSleepModal={onOpenSleepModal}
              onOpenDiaperModal={onOpenDiaperModal}
              onOpenFormulaDrawer={() => setIsFormulaDrawerOpen(true)}
              onOpenMealModal={onOpenMealModal}
              onSwitchToCardsView={() => handleSetHomeViewType('list')}
              onSwitchToBreastfeedingGauge={() => handleSetGaugeSubView('amamentacao')}
              onSwitchToDiaperGauge={() => handleSetGaugeSubView('fralda')}
              onOpenNotificationCenter={onOpenNotificationCenter}
            />
          )}
        </div>
        {/* Formula Drawer can still be opened from quick action or popover */}
        <FormulaDrawer
          isOpen={isFormulaDrawerOpen}
          onClose={() => setIsFormulaDrawerOpen(false)}
          onConfirm={handleConfirmFormula}
        />
        {/* Active Session Notification Popover Banner on launch / return */}
        {activeSessionPopover}
        {/* Toast feedback notification */}
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-4 sm:px-6 landscape:px-6 pt-2 pb-6 space-y-4 no-scrollbar">
      
      {/* Active Session Notification Popover Banner on launch / return */}
      {activeSessionPopover}
      {/* Toast feedback notification */}

      {/* Top Header: Sidebar Menu + Baby Avatar + Greeting + Baby John Badge + Notifications */}
      <header className="flex items-center justify-between pt-1">
        {/* Left: Sidebar Trigger & Avatar with Greeting */}
        <div className="flex items-center space-x-2.5">
          <button
            type="button"
            onClick={onOpenManageActivities}
            title="Abrir Menu Lateral de Configurações"
            className="relative w-10 h-10 rounded-xl border flex items-center justify-center transition active:scale-95 cursor-pointer shadow-xs shrink-0"
            style={{
              backgroundColor: 'var(--color-secondary)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-card-text)',
            }}
          >
            <Sliders className="w-4 h-4" />
            {(activeRemindersCount > 0 || pendingAlarmsCount > 0 || syncStatus.pendingCount > 0) && (
              <span
                className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full border-2 text-xs font-black flex items-center justify-center shadow-sm animate-pulse"
                style={{
                  backgroundColor: 'var(--color-accent)',
                  color: 'var(--color-accent-text)',
                  borderColor: 'var(--color-dominant)',
                }}
              >
                {activeRemindersCount + pendingAlarmsCount + (syncStatus.pendingCount > 0 ? syncStatus.pendingCount : 0)}
              </span>
            )}
          </button>

          <div className="relative shrink-0">
            <button
              type="button"
              onClick={onOpenAuth}
              title="Gerenciar Conta & Avatar"
              className="w-11 h-11 rounded-full border-2 flex items-center justify-center overflow-hidden shadow-md active:scale-95 transition cursor-pointer"
              style={{
                backgroundColor: 'var(--color-secondary)',
                borderColor: 'var(--color-accent)',
              }}
            >
              <AvatarDisplay
                avatarId={currentUser?.avatarId}
                avatarUrl={currentUser?.avatarUrl}
                alt={currentUser?.name || 'Perfil'}
                sizeClassName="w-11 h-11"
              />
            </button>
            <button
              type="button"
              onClick={onOpenAuth}
              className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center text-xs font-bold cursor-pointer"
              style={{
                backgroundColor: 'var(--color-accent)',
                color: 'var(--color-accent-text)',
                borderColor: 'var(--color-dominant)',
              }}
            >
              +
            </button>
          </div>
          <div className="min-w-0">
            <h1
              className="text-base sm:text-lg font-bold tracking-tight leading-tight truncate"
              style={{ color: 'var(--color-text-primary)' }}
            >
              Boa noite, {currentUser?.name || 'Papai'}!
            </h1>
          </div>
        </div>

        {/* Right: Family Sharing + Master Switch Button to Gauge View */}
        <div className="flex items-center gap-2 shrink-0">
          {onOpenFamilySharing && (
            <button
              type="button"
              onClick={onOpenFamilySharing}
              className="h-8 px-2.5 rounded-xl flex items-center justify-center gap-1.5 text-xs font-semibold border transition active:scale-95 cursor-pointer shadow-xs shrink-0"
              style={{
                backgroundColor: 'var(--color-secondary)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-card-text)',
              }}
              title="Família, Álbuns e Tokens"
            >
              <Share2 className="w-3.5 h-3.5" style={{ color: 'var(--color-accent)' }} />
              <span>Família</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => handleSetHomeViewType('gauge')}
            className="w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold border transition active:scale-95 cursor-pointer shadow-xs shrink-0"
            style={{
              backgroundColor: 'var(--color-secondary)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-card-text)',
            }}
            title="Alternar para visão em medidores (Gauge)"
          >
            <Gauge className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Offline Alert Banner (shown when offline or has pending items to sync) */}
      {(!syncStatus.isOnline || syncStatus.pendingCount > 0) && onOpenOfflineSync && (
        <div
          onClick={onOpenOfflineSync}
          className={`p-3 rounded-[var(--app-card-radius)] border flex items-center justify-between transition cursor-pointer active:scale-98 text-xs shadow-sm bg-[var(--color-secondary)] text-[var(--color-card-text)] ${
            !syncStatus.isOnline
              ? 'border-[var(--color-warning)]/50'
              : 'border-[var(--color-accent)]/50'
          }`}
        >
          <div className="flex items-center space-x-2">
            {!syncStatus.isOnline ? (
              <WifiOff className="w-4 h-4 text-[var(--color-warning-fg)] shrink-0" />
            ) : (
              <RefreshCw className="w-4 h-4 text-[var(--color-accent-fg)] shrink-0" />
            )}
            <span className="text-xs font-medium leading-snug">
              {!syncStatus.isOnline
                ? 'Modo Offline Ativo: Mamadas e atividades são salvas no aparelho e gravadas no banco ao reconectar.'
                : `${syncStatus.pendingCount} ite${syncStatus.pendingCount === 1 ? 'm pendente' : 'ns pendentes'} para gravar no banco.`}
            </span>
          </div>
          <span className="text-xs font-bold underline shrink-0 ml-2">
            Ver Fila
          </span>
        </div>
      )}



      {/* Activation Checklist Card (List View) */}
      {onboardingState &&
        !onboardingState.checklistDismissed &&
        checklistSummary &&
        checklistSummary.completedCount < checklistSummary.items.length &&
        onActionChecklistStep &&
        onDismissChecklist && (
          <section
            className="p-4 rounded-[var(--app-card-radius)] border shadow-sm"
            style={{
              backgroundColor: 'var(--color-secondary)',
              borderColor: 'var(--color-border)',
            }}
          >
            <ActivationChecklistContent
              onboardingState={onboardingState}
              activities={activities}
              onActionStep={onActionChecklistStep}
              onDismiss={onDismissChecklist}
            />
          </section>
        )}

      {/* Section: "O que aconteceu agora?" */}
      <section className="space-y-3 pt-1">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold tracking-tight" style={{ color: 'var(--color-text-primary)' }}>
            O que aconteceu agora?
          </h2>
        </div>

        {/* View Mode: Lista de Atividades (4 elementos líquidos um abaixo do outro com Glassmorphism) */}
        <div className="flex flex-col gap-2.5 w-full animate-in fade-in-50 duration-200">
            
            {/* List Item 1: Sono - Solid Card */}
            <motion.div
              whileHover={{ scale: 1.015, y: -1 }}
              transition={{ type: 'spring', stiffness: 450, damping: 20 }}
              onClick={handleSleepClick}
              className={`w-full rounded-xl p-3.5 flex flex-col gap-3 cursor-pointer border transition-all text-left relative overflow-hidden select-none group shadow-sm ${
                sleepAnimation
                  ? 'bg-[var(--color-success)] text-[var(--color-on-success)] border-[var(--color-success)] ring-2 ring-emerald-400/60'
                  : isSleeping
                    ? 'border-[var(--color-success)]/40'
                    : ''
              }`}
              style={
                sleepAnimation
                  ? undefined
                  : {
                      backgroundColor: 'var(--color-secondary)',
                      borderColor: isSleeping ? 'var(--color-success)' : 'var(--color-border)',
                      color: 'var(--color-card-text)',
                    }
              }
            >
              {sleepAnimation ? (
                <div className="flex items-center space-x-3 w-full justify-center py-1 relative z-10">
                  <div className="w-8 h-8 rounded-full bg-[var(--color-secondary)] flex items-center justify-center text-[var(--color-success-fg)] shadow-sm">
                    <CheckCircle2 className="w-5 h-5 fill-current stroke-white" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-bold uppercase tracking-wider text-[var(--color-card-text)]">
                      Registrado!
                    </span>
                    <span className="text-xs text-[var(--color-success-fg)] font-medium">
                      {isDaytime ? 'Soneca' : 'Sono noturno'} iniciado com sucesso
                    </span>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between gap-2 min-w-0 relative z-10 w-full">
                    <div className="flex items-center space-x-3 min-w-0 flex-1">
                      <div className="w-11 h-11 rounded-[var(--app-card-radius)] bg-[var(--color-secondary)]/60 border border-[var(--color-border)]/15 flex items-center justify-center shrink-0">
                        {isDaytime ? (
                          <Sun className="w-6 h-6 text-amber-300" />
                        ) : (
                          <Moon className="w-6 h-6 text-indigo-300" />
                        )}
                      </div>
                      <div className="flex flex-col min-w-0 flex-1 justify-center">
                        <span className="text-sm font-bold tracking-tight leading-tight">
                          {isSleeping ? (isDaytime ? 'Soneca' : 'Sono Noturno') : (isDaytime ? 'Soneca (Dormir)' : 'Sono Noturno')}
                        </span>
                        <div className="mt-1 flex items-center gap-1.5 text-xs font-medium opacity-85 min-w-0">
                          {isSleeping ? (
                            <span className="inline-flex items-center gap-1.5 text-[var(--color-success-fg)] min-w-0 truncate whitespace-nowrap">
                              <PulsingDot color="emerald" className="relative shrink-0" size="sm" />
                              <span className="truncate">
                                {isDaytime ? 'Soneca' : 'Sono'} em andamento · {formatSleepTime(sleepSeconds)}
                              </span>
                            </span>
                          ) : (
                            <span className="truncate whitespace-nowrap">
                              Toque para iniciar {isDaytime ? 'soneca' : 'sono noturno'}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Quick sleep actions: Iniciar/Acordou? + Horário Manual */}
                  <div
                    className="grid grid-cols-2 gap-2 w-full relative z-10"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <motion.button
                      type="button"
                      onClick={handleSleepClick}
                      whileTap={{ scale: 0.94 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                      className={`w-full py-2 px-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 border transition-all whitespace-nowrap cursor-pointer ${
                        isSleeping
                          ? 'bg-[var(--color-secondary)]/75 text-[var(--color-card-text)] border-[var(--color-success)]/40 shadow-xs'
                          : 'border-transparent shadow-xs'
                      }`}
                      style={
                        isSleeping
                          ? undefined
                          : {
                              backgroundColor: 'var(--color-accent)',
                              color: 'var(--color-accent-text)',
                            }
                      }
                    >
                      {isSleeping && (
                        <PulsingDot color="emerald" className="relative shrink-0" size="sm" />
                      )}
                      <span>{isSleeping ? 'Acordou?' : 'Iniciar'}</span>
                    </motion.button>

                    <motion.button
                      type="button"
                      onClick={onOpenSleepModal}
                      whileTap={{ scale: 0.94 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                      className="w-full py-2 px-2.5 rounded-lg bg-[var(--color-secondary)]/65 hover:bg-[var(--color-secondary)]/85 text-xs font-bold text-[var(--color-card-text)]/90 flex items-center justify-center gap-1.5 border border-[var(--color-border)]/25 shadow-sm whitespace-nowrap cursor-pointer"
                      title={
                        isSleeping
                          ? isDaytime
                            ? 'Detalhes da Soneca'
                            : 'Detalhes do Sono'
                          : 'Configurar Horário Manualmente'
                      }
                    >
                      <Info className="w-3.5 h-3.5 text-[var(--color-accent-fg)] shrink-0" />
                      <span className="truncate">
                        {isSleeping ? 'Detalhes do sono' : 'Horário manual'}
                      </span>
                    </motion.button>
                  </div>
                </>
              )}
            </motion.div>

            {/* List Item 2: Amamentação - Solid Card */}
            <motion.div
              whileHover={{ scale: 1.015, y: -1 }}
              transition={{ type: 'spring', stiffness: 450, damping: 20 }}
              className={`w-full rounded-xl p-3.5 flex flex-col gap-3 shadow-sm cursor-pointer border select-none group transition-all ${
                activeBreastSide ? 'ring-2 ring-purple-400/60 border-[var(--color-accent)]' : ''
              }`}
              style={{
                backgroundColor: 'var(--color-secondary)',
                borderColor: activeBreastSide ? undefined : 'var(--color-border)',
                color: 'var(--color-card-text)',
              }}
              onClick={() => setIsFormulaDrawerOpen(true)}
            >
              <div className="flex items-center justify-between gap-2 min-w-0 relative z-10 w-full">
                <div className="flex items-center space-x-3 min-w-0 flex-1">
                  <div className="w-11 h-11 rounded-[var(--app-card-radius)] bg-[var(--color-secondary)]/60 border border-[var(--color-border)]/15 flex items-center justify-center shrink-0">
                    <Baby className="w-6 h-6 text-purple-300" />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-bold tracking-tight truncate">Amamentação</span>
                      {activeBreastSide && (
                        <PulsingDot color="emerald" className="relative shrink-0" size="sm" />
                      )}
                    </div>
                    <span className="text-xs opacity-85 font-medium truncate">
                      {activeBreastSide
                        ? `Peito ${activeBreastSide === 'left' ? 'esquerdo' : 'direito'} em andamento`
                        : 'Esq. há 23h · Toque para fórmula'}
                    </span>
                  </div>
                </div>

                {activeBreastSide && (
                  <span className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--color-secondary)]/80 border border-[var(--color-warning)]/40 text-[var(--color-warning-fg)] font-mono text-xs font-bold whitespace-nowrap">
                    <Clock className="w-3.5 h-3.5 text-[var(--color-warning-fg)]" />
                    <span>{formatNursingTime(nursingSeconds)}</span>
                  </span>
                )}
              </div>

              {/* Quick side action buttons: Esq., Dir., Fórmula */}
              <div className="grid grid-cols-3 gap-2 w-full relative z-10" onClick={(e) => e.stopPropagation()}>
                <motion.button
                  type="button"
                  onClick={() => handleBreastSideClick('left')}
                  whileTap={{ scale: 0.94 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                  className={`relative w-full py-2 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 border transition-all whitespace-nowrap cursor-pointer ${
                    activeBreastSide === 'left'
                      ? 'bg-[var(--color-accent)] text-[var(--color-card-text)] border-[var(--color-accent)] shadow-sm'
                      : 'bg-[var(--color-secondary)]/65 hover:bg-[var(--color-secondary)]/85 text-[var(--color-card-text)]/80 border-[var(--color-border)]/15'
                  }`}
                  title="Iniciar amamentação lado esquerdo"
                >
                  {activeBreastSide === 'left' && (
                    <PulsingDot color="pink" className="absolute -top-1 -right-1" size="sm" />
                  )}
                  <span>← Esq.</span>
                </motion.button>

                <motion.button
                  type="button"
                  onClick={() => handleBreastSideClick('right')}
                  whileTap={{ scale: 0.94 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                  className={`relative w-full py-2 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 border transition-all whitespace-nowrap cursor-pointer ${
                    activeBreastSide === 'right'
                      ? 'bg-[var(--color-accent)] text-[var(--color-card-text)] border-[var(--color-accent)] shadow-sm'
                      : 'bg-[var(--color-secondary)]/65 hover:bg-[var(--color-secondary)]/85 text-[var(--color-card-text)]/80 border-[var(--color-border)]/15'
                  }`}
                  title="Iniciar amamentação lado direito"
                >
                  {activeBreastSide === 'right' && (
                    <PulsingDot color="purple" className="absolute -top-1 -right-1" size="sm" />
                  )}
                  <span>→ Dir.</span>
                </motion.button>

                <motion.button
                  type="button"
                  onClick={() => setIsFormulaDrawerOpen(true)}
                  whileTap={{ scale: 0.94 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                  className="w-full py-2 px-2 rounded-lg bg-[var(--color-secondary)]/65 hover:bg-[var(--color-secondary)]/85 text-xs font-bold text-[var(--color-card-text)]/80 flex items-center justify-center gap-1.5 border border-[var(--color-border)]/15 shadow-sm whitespace-nowrap cursor-pointer"
                  title="Escolher fórmula em drawer"
                >
                  <Milk className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                  <span>Fórmula</span>
                </motion.button>
              </div>
            </motion.div>

            {/* List Item 3: Troca de fralda - Solid Card */}
            <motion.div
              whileHover={{ scale: 1.015, y: -1 }}
              transition={{ type: 'spring', stiffness: 450, damping: 20 }}
              className="w-full rounded-xl p-3.5 flex items-center justify-between shadow-sm border cursor-pointer select-none group transition-all"
              style={{
                backgroundColor: 'var(--color-secondary)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-card-text)',
              }}
              onClick={onOpenDiaperModal}
            >
              <div className="flex items-center space-x-3 relative z-10">
                <div className="w-11 h-11 rounded-[var(--app-card-radius)] bg-[var(--color-secondary)]/60 border border-[var(--color-border)]/15 flex items-center justify-center shrink-0">
                  <Droplets className="w-6 h-6 text-teal-300" />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-bold tracking-tight">
                    Troca de fralda
                  </span>
                  <span className="text-xs opacity-85 font-medium">
                    há 5h 36min
                  </span>
                </div>
              </div>

              {/* Quick sub-actions: Xixi and Cocô */}
              <div className="flex items-center space-x-1.5 shrink-0 relative z-10" onClick={(e) => e.stopPropagation()}>
                <motion.button
                  type="button"
                  onClick={() => {
                    onQuickTrack('diaper_xixi');
                    showToast('Troca de fralda (Xixi) registrada!');
                  }}
                  whileTap={{ scale: 0.88 }}
                  whileHover={{ scale: 1.05 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 18 }}
                  className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-[var(--color-secondary)]/65 hover:bg-[var(--color-secondary)]/85 border border-[var(--color-border)]/15 text-[var(--color-card-text)]/80 text-xs font-bold shadow-sm cursor-pointer"
                >
                  <Droplets className="w-3.5 h-3.5 text-cyan-300" />
                  <span>Xixi</span>
                </motion.button>
                <motion.button
                  type="button"
                  onClick={() => {
                    onQuickTrack('diaper_coco');
                    showToast('Troca de fralda (Cocô) registrada!');
                  }}
                  whileTap={{ scale: 0.88 }}
                  whileHover={{ scale: 1.05 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 18 }}
                  className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-[var(--color-secondary)]/65 hover:bg-[var(--color-secondary)]/85 border border-[var(--color-border)]/15 text-[var(--color-card-text)]/80 text-xs font-bold shadow-sm cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[var(--color-warning-fg)]" />
                  <span>Cocô</span>
                </motion.button>
              </div>
            </motion.div>

            {/* List Item 4: Comeu - Solid Card */}
            <motion.div
              whileTap={{ scale: 0.95, y: 1 }}
              whileHover={{ scale: 1.015, y: -1 }}
              transition={{ type: 'spring', stiffness: 450, damping: 20 }}
              className="w-full rounded-xl p-3.5 flex items-center justify-between shadow-sm border cursor-pointer select-none group transition-all"
              style={{
                backgroundColor: 'var(--color-secondary)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-card-text)',
              }}
              onClick={onOpenMealModal}
            >
              <div className="flex items-center space-x-3 relative z-10">
                <div className="w-11 h-11 rounded-[var(--app-card-radius)] bg-[var(--color-secondary)]/60 border border-[var(--color-border)]/15 flex items-center justify-center shrink-0">
                  <Utensils className="w-6 h-6 text-rose-300" />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-bold tracking-tight">Comeu</span>
                  <span className="text-xs opacity-85 font-medium">
                    Janta · 17:27
                  </span>
                </div>
              </div>

              <div className="shrink-0 relative z-10">
                <span className="px-3 py-1.5 rounded-lg bg-[var(--color-secondary)]/65 border border-[var(--color-border)]/15 text-xs font-bold text-[var(--color-card-text)]/80 shadow-sm">
                  Registrar refeição
                </span>
              </div>
            </motion.div>

          </div>
        </section>

      {/* Section: Atividades personalizadas */}
      <section className="space-y-2.5 pt-2">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold tracking-tight" style={{ color: 'var(--color-text-primary)' }}>
            Atividades personalizadas
          </h2>
          <button
            type="button"
            onClick={onOpenManageActivities}
            className="text-xs font-bold hover:underline cursor-pointer"
            style={{ color: 'var(--color-accent)' }}
          >
            Editar &gt;
          </button>
        </div>

        <div className="flex items-center space-x-3 overflow-x-auto no-scrollbar py-1">
          {/* Add custom activity button */}
          <motion.button
            type="button"
            onClick={onOpenNewActivity}
            whileTap={{ scale: 0.88, y: 1 }}
            whileHover={{ scale: 1.08, y: -2 }}
            transition={{ type: 'spring', stiffness: 500, damping: 18 }}
            className="flex flex-col items-center justify-center shrink-0 space-y-1.5 focus:outline-hidden cursor-pointer"
          >
            <div
              className="w-14 h-14 rounded-xl border flex items-center justify-center shadow-sm transition-colors"
              style={{
                backgroundColor: 'var(--color-secondary)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-accent)',
              }}
            >
              <Plus className="w-6 h-6 stroke-[2.2] relative z-10" />
            </div>
            <span
              className="text-xs font-semibold"
              style={{ color: 'var(--color-text-primary)' }}
            >
              Adicionar
            </span>
          </motion.button>

          {/* Tommy time (instant) */}
          <motion.button
            type="button"
            onClick={() => {
              onQuickTrack('custom', 'Tommy time');
              showToast('Tommy time registrado!');
            }}
            whileTap={{ scale: 0.88, y: 1 }}
            whileHover={{ scale: 1.08, y: -2 }}
            transition={{ type: 'spring', stiffness: 500, damping: 18 }}
            className="flex flex-col items-center justify-center shrink-0 space-y-1.5 relative group focus:outline-hidden cursor-pointer"
          >
            <div
              className="w-14 h-14 rounded-xl border flex items-center justify-center relative shadow-sm transition-colors"
              style={{
                backgroundColor: 'var(--color-secondary)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-card-text)',
              }}
            >
              <Activity className="w-6 h-6 relative z-10" />
              <span
                className="absolute top-1 right-1 w-4 h-4 rounded-full text-xs font-extrabold flex items-center justify-center shadow-md z-20"
                style={{
                  backgroundColor: 'var(--color-accent)',
                  color: 'var(--color-accent-text)',
                }}
              >
                <Bell className="w-2.5 h-2.5" />
              </span>
            </div>
            <span
              className="text-xs font-medium max-w-[76px] truncate text-center"
              style={{ color: 'var(--color-text-primary)' }}
            >
              Tommy tim...
            </span>
          </motion.button>

          {/* Tammy time (timer) */}
          <motion.button
            type="button"
            onClick={() => {
              onQuickTrack('custom', 'Tammy time');
              showToast('Tammy time registrado!');
            }}
            whileTap={{ scale: 0.88, y: 1 }}
            whileHover={{ scale: 1.08, y: -2 }}
            transition={{ type: 'spring', stiffness: 500, damping: 18 }}
            className="flex flex-col items-center justify-center shrink-0 space-y-1.5 relative group focus:outline-hidden cursor-pointer"
          >
            <div
              className="w-14 h-14 rounded-xl border flex items-center justify-center relative shadow-sm transition-colors"
              style={{
                backgroundColor: 'var(--color-secondary)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-card-text)',
              }}
            >
              <Baby className="w-6 h-6 relative z-10" />
              <span
                className="absolute top-1 right-1 w-4 h-4 rounded-full text-xs font-extrabold flex items-center justify-center shadow-md z-20"
                style={{
                  backgroundColor: 'var(--color-accent)',
                  color: 'var(--color-accent-text)',
                }}
              >
                <Bell className="w-2.5 h-2.5" />
              </span>
            </div>
            <span
              className="text-xs font-medium max-w-[76px] truncate text-center"
              style={{ color: 'var(--color-text-primary)' }}
            >
              Tammy time
            </span>
          </motion.button>

          {/* Any other dynamically defined activities */}
          {customActivities
            .filter((c) => !['Tommy time botao estantaneo', 'Tammy time', 'Amamentação', 'Comeu', 'Fralda', 'Sono'].includes(c.name))
            .map((custom) => (
              <motion.button
                key={custom.id}
                type="button"
                onClick={() => {
                  onQuickTrack('custom', custom.name);
                  showToast(`${custom.name} registrada!`);
                }}
                whileTap={{ scale: 0.88, y: 1 }}
                whileHover={{ scale: 1.08, y: -2 }}
                transition={{ type: 'spring', stiffness: 500, damping: 18 }}
                className="flex flex-col items-center justify-center shrink-0 space-y-1.5 focus:outline-hidden cursor-pointer"
              >
                <div
                  className="w-14 h-14 rounded-xl border flex items-center justify-center shadow-sm relative transition-colors"
                  style={{
                    backgroundColor: 'var(--color-secondary)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-card-text)',
                  }}
                >
                  <Sparkles className="w-6 h-6 relative z-10" />
                </div>
                <span
                  className="text-xs font-medium max-w-[76px] truncate text-center"
                  style={{ color: 'var(--color-text-primary)' }}
                >
                  {custom.name}
                </span>
              </motion.button>
            ))}
        </div>
      </section>

      {/* Routine Gamification Progress Card (Desabilitado e oculto da interface do usuário, código mantido) */}
      {isRoutineLevelVisible && (
        <section
          className="hidden pointer-events-none opacity-40 bg-[var(--color-secondary)] border border-[var(--color-border)] rounded-[var(--app-card-radius)] p-3.5 shadow-sm space-y-2"
          aria-hidden="true"
        >
          <div className="flex items-center justify-between text-xs font-bold text-[var(--color-card-text)]">
            <div className="flex items-center space-x-2">
              <span className="text-[var(--color-accent-fg)]">💤 0</span>
              <div className="flex items-center space-x-1 text-[var(--color-success-fg)]">
                <CheckCircle2 className="w-3.5 h-3.5 fill-current text-[var(--color-secondary)]" />
                <span className="text-[var(--color-card-text)]">D2 · Rotina variada</span>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-[var(--color-text-secondary)] font-normal">2/2</span>
              <span className="px-1.5 py-0.5 rounded-md bg-[var(--color-accent-subtle)] border border-[var(--color-accent)]/30 text-[var(--color-accent-fg)] text-xs font-extrabold flex items-center gap-0.5">
                ⭐ Nv. 1
              </span>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-2 bg-[var(--color-secondary)] rounded-full overflow-hidden">
            <div className="h-full bg-[var(--color-success)] w-full rounded-full"></div>
          </div>
        </section>
      )}

      {/* Formula Quick Drawer (Item 4) */}
      <FormulaDrawer
        isOpen={isFormulaDrawerOpen}
        onClose={() => setIsFormulaDrawerOpen(false)}
        onConfirm={handleConfirmFormula}
      />

    </div>
  );
};
