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

  const [isFormulaDrawerOpen, setIsFormulaDrawerOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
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

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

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
      showToast(`Amamentação no ${sideLabel} (${minutesElapsed} min) registrada! 🤱`);
    } else {
      // Switch or start
      setActiveBreastSide(side);
      try {
        localStorage.setItem('babyjohn_active_nursing_side', side);
        localStorage.setItem('babyjohn_active_nursing_start', String(Date.now()));
      } catch {}
      setActiveSessionPromptDismissed(false);
      showToast(`Cronômetro iniciado: Lado ${side === 'left' ? 'Esquerdo' : 'Direito'} ⏱️`);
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
      showToast(`Mamando no lado ${side === 'left' ? 'Esquerdo' : 'Direito'} ▶️`);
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
    showToast(`Mamada registrada: ${totalMin} min (Esq: ${leftMinutes}m · Dir: ${rightMinutes}m) 🤱✨`);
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
        ? `Mamadeira registrada: ${consumed}ml bebidos (${leftoverMl}ml sobraram) 🍼`
        : `Mamadeira de ${ml}ml registrada! 🍼`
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
      const emoji = isDaytime ? '☀️' : '🌙';
      const label = isDaytime ? 'Soneca diurna' : 'Sono noturno';
      showToast(`${label} iniciada! John começou a dormir ${emoji}💤`);
      // After 1.4s, green animation ends and card returns to yellow showing "Em andamento"
      setTimeout(() => {
        setSleepAnimation(false);
      }, 1400);
    } else {
      // If already sleeping, finish and save
      const durationText = formatSleepTime(sleepSeconds);
      setIsSleeping(false);
      clearActiveSleepSessionStorage();
      setSleepSeconds(0);
      showToast(`Sono finalizado (${durationText})! John acordou 👶✨`);
    }
  };

  const handleAiAsk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiQuestion.trim()) return;
    setAiResponse(
      `👶 Sobre o John: Ele dormiu bem na última noite e a próxima janela de sono ideal é por volta das 00:44. Mantenha o ambiente calmo e meia-luz.`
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
    showToast(`Mamadeira registrada: ${consumed}ml (${pct}%)! 🍼`);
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
    <div className="fixed top-12 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-[400px] p-4 rounded-3xl bg-[#1e293b]/95 backdrop-blur-2xl border border-[#334155] shadow-2xl text-white flex flex-col space-y-3 animate-in fade-in slide-in-from-top-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping shrink-0" />
          <span className="px-2.5 py-0.5 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-300 text-[10.5px] font-extrabold uppercase tracking-wider">
            Sessão em Andamento
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            setShowReopenPopover(false);
            setActiveSessionPromptDismissed(true);
          }}
          className="w-7 h-7 rounded-xl bg-slate-800/80 hover:bg-slate-700 border border-slate-700 flex items-center justify-center text-slate-400 hover:text-white transition cursor-pointer"
          title="Ocultar aviso"
        >
          ✕
        </button>
      </div>

      {/* Content text */}
      <div className="text-xs text-slate-200 font-medium leading-relaxed">
        {activeBreastSide ? (
          <span>
            Amamentação no <strong className="text-pink-300 font-bold">Lado {activeBreastSide === 'left' ? 'Esquerdo' : 'Direito'}</strong> em andamento há <strong className="font-mono text-amber-300 font-bold">{formatNursingTime(nursingSeconds)}</strong> min.
          </span>
        ) : (
          <span>
            Registro de <strong className="text-indigo-300 font-bold">sono</strong> ativo em andamento há <strong className="font-mono text-amber-300 font-bold">{formatSleepTime(sleepSeconds)}</strong>.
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
          className="flex-1 py-2.5 px-3 rounded-2xl bg-[#7158e2] hover:bg-[#5f43d6] text-white text-xs font-bold shadow-md active:scale-95 transition cursor-pointer flex items-center justify-center space-x-1.5"
        >
          <span>✓ Concluir & Salvar</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setShowReopenPopover(false);
            setActiveSessionPromptDismissed(true);
          }}
          className="py-2.5 px-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 active:scale-95 transition cursor-pointer"
        >
          Manter Ativo
        </button>
      </div>
    </div>
  ) : null;

  const gaugeContainerRef = useRef<HTMLDivElement>(null);

  // If user selected minimalist gauge view, render unified GaugeHeaderBar + active subview
  if (homeViewType === 'gauge') {
    return (
      <div ref={gaugeContainerRef} className="flex-1 flex flex-col min-h-0 overflow-hidden relative bg-[#0c0d1c] text-white">
        {/* Single Unified Header Bar for all Gauge views */}
        <GaugeHeaderBar
          currentMode={gaugeSubView}
          onSelectMode={(mode) => handleSetGaugeSubView(mode)}
          onSwitchToCardsView={() => handleSetHomeViewType('list')}
          onAdjustSleepSeconds={(deltaSeconds) => {
            setSleepSeconds((prev) => Math.max(0, prev + deltaSeconds));
            showToast('Tempo de sono ajustado! 🌙');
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
            />
          ) : (
            <SleepGaugeView
              currentUser={currentUser}
              isSleeping={isSleeping}
              isNursingActive={Boolean(activeBreastSide)}
              sleepSeconds={sleepSeconds}
              onToggleSleep={handleSleepClick}
              onAdjustSleepSeconds={(deltaSeconds) => {
                setSleepSeconds((prev) => Math.max(0, prev + deltaSeconds));
                showToast('Tempo de sono ajustado! 🌙');
              }}
              onOpenSleepModal={onOpenSleepModal}
              onOpenDiaperModal={onOpenDiaperModal}
              onOpenFormulaDrawer={() => setIsFormulaDrawerOpen(true)}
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
        {toastMessage && (
          <div className="fixed top-12 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-2xl bg-[#7158e2] text-white text-xs font-bold shadow-2xl border border-purple-400 flex items-center space-x-2 animate-in fade-in slide-in-from-top-3">
            <span>✨</span>
            <span>{toastMessage}</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-4 sm:px-6 landscape:px-6 pt-2 pb-6 space-y-4 no-scrollbar">
      
      {/* Active Session Notification Popover Banner on launch / return */}
      {activeSessionPopover}
      {/* Toast feedback notification */}
      {toastMessage && (
        <div className="fixed top-12 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-2xl bg-[#7158e2] text-white text-xs font-bold shadow-2xl border border-purple-400 flex items-center space-x-2 animate-in fade-in slide-in-from-top-3">
          <span>✨</span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Header: Sidebar Menu + Baby Avatar + Greeting + Baby John Badge + Notifications */}
      <header className="flex items-center justify-between pt-1">
        {/* Left: Sidebar Trigger & Avatar with Greeting */}
        <div className="flex items-center space-x-2.5">
          <button
            type="button"
            onClick={onOpenManageActivities}
            title="Abrir Menu Lateral de Configurações"
            className="relative w-10 h-10 rounded-2xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 flex items-center justify-center text-purple-300 hover:text-white transition active:scale-95 cursor-pointer shadow-xs shrink-0"
          >
            <Sliders className="w-4 h-4" />
            {(activeRemindersCount > 0 || pendingAlarmsCount > 0 || syncStatus.pendingCount > 0) && (
              <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-purple-500 border-2 border-[#0c0d16] text-[9px] font-black text-white flex items-center justify-center shadow-sm animate-pulse">
                {activeRemindersCount + pendingAlarmsCount + (syncStatus.pendingCount > 0 ? syncStatus.pendingCount : 0)}
              </span>
            )}
          </button>

          <div className="relative shrink-0">
            <button
              type="button"
              onClick={onOpenAuth}
              title="Gerenciar Conta & JWT"
              className="w-11 h-11 rounded-full bg-[#242842] border-2 border-purple-500/40 flex items-center justify-center text-xl shadow-md active:scale-95 transition"
            >
              👶
            </button>
            <button
              type="button"
              onClick={onOpenAuth}
              className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#7158e2] border-2 border-[#0c0d16] flex items-center justify-center text-white text-[9px] font-bold"
            >
              +
            </button>
          </div>
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-bold tracking-tight text-white leading-tight truncate">
              Boa noite, {currentUser?.name || 'Papai'}!
            </h1>
          </div>
        </div>

        {/* Right: Master Switch Button to Gauge View (same position & styling as List button in Gauge view) */}
        <button
          type="button"
          onClick={() => handleSetHomeViewType('gauge')}
          className="w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold text-slate-200 hover:text-white bg-[#1e293b]/90 border border-[#334155] hover:bg-slate-700/70 transition active:scale-95 cursor-pointer shadow-xs shrink-0"
          title="Alternar para visão em medidores (Gauge)"
        >
          <Gauge className="w-4 h-4 text-gray-200" />
        </button>
      </header>

      {/* Offline Alert Banner (shown when offline or has pending items to sync) */}
      {(!syncStatus.isOnline || syncStatus.pendingCount > 0) && onOpenOfflineSync && (
        <div
          onClick={onOpenOfflineSync}
          className={`p-3 rounded-2xl border flex items-center justify-between transition cursor-pointer active:scale-98 text-xs shadow-sm ${
            !syncStatus.isOnline
              ? 'bg-amber-950/40 border-amber-500/40 text-amber-200'
              : 'bg-purple-950/40 border-purple-500/40 text-purple-200'
          }`}
        >
          <div className="flex items-center space-x-2">
            {!syncStatus.isOnline ? (
              <WifiOff className="w-4 h-4 text-amber-300 shrink-0" />
            ) : (
              <RefreshCw className="w-4 h-4 text-purple-300 shrink-0" />
            )}
            <span className="text-[11.5px] font-medium leading-snug">
              {!syncStatus.isOnline
                ? 'Modo Offline Ativo: Mamadas e atividades são salvas no aparelho e gravadas no banco ao reconectar.'
                : `${syncStatus.pendingCount} ite${syncStatus.pendingCount === 1 ? 'm pendente' : 'ns pendentes'} para gravar no banco.`}
            </span>
          </div>
          <span className="text-[10.5px] font-bold underline shrink-0 ml-2 text-white">
            Ver Fila
          </span>
        </div>
      )}



      {/* Section: "O que aconteceu agora?" */}
      <section className="space-y-3 pt-1">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white tracking-tight">O que aconteceu agora?</h2>
        </div>

        {/* View Mode: Lista de Atividades (4 elementos líquidos um abaixo do outro com Glassmorphism) */}
        <div className="flex flex-col gap-2.5 w-full animate-in fade-in-50 duration-200">
            
            {/* List Item 1: Sono - Solid Card */}
            <motion.button
              type="button"
              onClick={handleSleepClick}
              whileTap={{ scale: 0.98, y: 1 }}
              whileHover={{ scale: 1.015, y: -1 }}
              transition={{ type: 'spring', stiffness: 450, damping: 20 }}
              className={`w-full rounded-xl p-3.5 flex items-center justify-between cursor-pointer border transition-all text-left relative overflow-hidden select-none group shadow-sm ${
                sleepAnimation
                  ? 'bg-emerald-700 text-white border-emerald-500 ring-2 ring-emerald-400/60'
                  : isSleeping
                    ? 'bg-[#1e293b] hover:bg-slate-700/50 border-emerald-500/40 text-white'
                    : 'bg-[#1e293b] hover:bg-slate-700/50 border-[#334155] text-white'
              }`}
            >
              {sleepAnimation ? (
                <div className="flex items-center space-x-3 w-full justify-center py-1 relative z-10">
                  <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-emerald-600 shadow-sm">
                    <CheckCircle2 className="w-5 h-5 fill-current stroke-white" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-bold uppercase tracking-wider text-white">
                      Registrado!
                    </span>
                    <span className="text-[11px] text-emerald-100 font-medium">
                      {isDaytime ? 'Soneca' : 'Sono noturno'} iniciado com sucesso
                    </span>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center space-x-3 relative z-10 min-w-0 flex-1">
                    <div className="w-11 h-11 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0">
                      {isDaytime ? (
                        <Sun className="w-6 h-6 text-amber-300" />
                      ) : (
                        <Moon className="w-6 h-6 text-indigo-300" />
                      )}
                    </div>
                    <div className="flex flex-col min-w-0 flex-1 justify-center">
                      <span className="text-sm font-bold tracking-tight text-white leading-tight">
                        {isSleeping ? (isDaytime ? 'Soneca' : 'Sono Noturno') : (isDaytime ? 'Soneca (Dormir)' : 'Sono Noturno')}
                      </span>
                      <div className="mt-1 flex items-center justify-between gap-2 min-w-0">
                        <div className="text-xs font-medium text-slate-300 flex items-center gap-1.5 min-w-0">
                          {isSleeping ? (
                            <span className="inline-flex items-center gap-1.5 text-emerald-300 min-w-0 truncate whitespace-nowrap">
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

                        <div className="shrink-0">
                          {isSleeping ? (
                            <span className="relative inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-800 text-white text-xs font-bold border border-emerald-500/40 shadow-xs whitespace-nowrap">
                              <PulsingDot color="emerald" className="relative shrink-0" size="sm" />
                              <span>Acordou?</span>
                            </span>
                          ) : (
                            <span className="px-3 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-xs whitespace-nowrap">
                              Iniciar
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </motion.button>

            {/* List Item 2: Amamentação - Solid Card */}
            <motion.div
              whileHover={{ scale: 1.015, y: -1 }}
              transition={{ type: 'spring', stiffness: 450, damping: 20 }}
              className={`w-full rounded-xl p-3.5 bg-[#1e293b] hover:bg-slate-700/50 text-white flex items-center justify-between shadow-sm cursor-pointer border select-none group transition-all ${
                activeBreastSide ? 'ring-2 ring-purple-400/60 border-purple-400' : 'border-[#334155]'
              }`}
              onClick={onOpenBreastfeedingModal}
            >
              <div className="flex items-center space-x-3 min-w-0 relative z-10 flex-1 mr-2">
                <div className="w-11 h-11 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0">
                  <Baby className="w-6 h-6 text-purple-300" />
                </div>
                <div className="flex flex-col min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold tracking-tight truncate">Amamentação</span>
                    {activeBreastSide && (
                      <PulsingDot color="emerald" className="relative shrink-0" size="sm" />
                    )}
                  </div>
                  <span className="text-xs text-slate-300 font-medium truncate flex items-center">
                    {activeBreastSide ? (
                      <span className="text-amber-300 font-mono font-bold flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 inline text-amber-400" /> {formatNursingTime(nursingSeconds)}
                      </span>
                    ) : (
                      'Esq. há 23h'
                    )}
                  </span>
                </div>
              </div>

              {/* Quick side action buttons */}
              <div className="flex items-center gap-1.5 shrink-0 relative z-10" onClick={(e) => e.stopPropagation()}>
                <motion.button
                  type="button"
                  onClick={() => handleBreastSideClick('left')}
                  whileTap={{ scale: 0.88 }}
                  whileHover={{ scale: 1.05 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 18 }}
                  className={`relative px-2.5 py-1.5 rounded-lg text-[11px] font-bold flex items-center space-x-1 border transition-all ${
                    activeBreastSide === 'left'
                      ? 'bg-pink-600 text-white border-pink-400 shadow-sm'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                  }`}
                  title="Iniciar amamentação lado esquerdo"
                >
                  {activeBreastSide === 'left' && (
                    <PulsingDot color="pink" className="absolute -top-1 -right-1" size="sm" />
                  )}
                  <span>← Esq.</span>
                  {activeBreastSide === 'left' && (
                    <span className="font-mono font-bold text-white bg-pink-800 px-1 rounded text-[10px]">
                      {formatNursingTime(nursingSeconds)}
                    </span>
                  )}
                </motion.button>
                <motion.button
                  type="button"
                  onClick={() => setIsFormulaDrawerOpen(true)}
                  whileTap={{ scale: 0.88 }}
                  whileHover={{ scale: 1.05 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 18 }}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-bold text-slate-200 flex items-center gap-1 border border-slate-700 shadow-sm"
                  title="Escolher fórmula em drawer"
                >
                  <Milk className="w-3.5 h-3.5 text-cyan-300" />
                  <span>Fórm.</span>
                </motion.button>
                <motion.button
                  type="button"
                  onClick={() => handleBreastSideClick('right')}
                  whileTap={{ scale: 0.88 }}
                  whileHover={{ scale: 1.05 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 18 }}
                  className={`relative px-2.5 py-1.5 rounded-lg text-[11px] font-bold flex items-center space-x-1 border transition-all ${
                    activeBreastSide === 'right'
                      ? 'bg-purple-600 text-white border-purple-400 shadow-sm'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                  }`}
                  title="Iniciar amamentação lado direito"
                >
                  {activeBreastSide === 'right' && (
                    <PulsingDot color="purple" className="absolute -top-1 -right-1" size="sm" />
                  )}
                  <span>→ Dir.</span>
                  {activeBreastSide === 'right' && (
                    <span className="font-mono font-bold text-white bg-purple-800 px-1 rounded text-[10px]">
                      {formatNursingTime(nursingSeconds)}
                    </span>
                  )}
                </motion.button>
              </div>
            </motion.div>

            {/* List Item 3: Troca de fralda - Solid Card */}
            <motion.div
              whileHover={{ scale: 1.015, y: -1 }}
              transition={{ type: 'spring', stiffness: 450, damping: 20 }}
              className="w-full rounded-xl p-3.5 bg-[#1e293b] hover:bg-slate-700/50 text-white flex items-center justify-between shadow-sm border border-[#334155] cursor-pointer select-none group transition-all"
              onClick={onOpenDiaperModal}
            >
              <div className="flex items-center space-x-3 relative z-10">
                <div className="w-11 h-11 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0">
                  <Droplets className="w-6 h-6 text-teal-300" />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-bold tracking-tight text-white">
                    Troca de fralda
                  </span>
                  <span className="text-xs text-teal-200 font-medium">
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
                  className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-bold shadow-sm"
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
                  className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-bold shadow-sm"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>Cocô</span>
                </motion.button>
              </div>
            </motion.div>

            {/* List Item 4: Comeu - Solid Card */}
            <motion.div
              whileTap={{ scale: 0.95, y: 1 }}
              whileHover={{ scale: 1.015, y: -1 }}
              transition={{ type: 'spring', stiffness: 450, damping: 20 }}
              className="w-full rounded-xl p-3.5 bg-[#1e293b] hover:bg-slate-700/50 text-white flex items-center justify-between shadow-sm border border-[#334155] cursor-pointer select-none group transition-all"
              onClick={onOpenMealModal}
            >
              <div className="flex items-center space-x-3 relative z-10">
                <div className="w-11 h-11 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0">
                  <Utensils className="w-6 h-6 text-rose-300" />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-bold tracking-tight">Comeu</span>
                  <span className="text-xs text-rose-200 font-medium">
                    Janta · 17:27
                  </span>
                </div>
              </div>

              <div className="shrink-0 relative z-10">
                <span className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs font-bold text-rose-200 shadow-sm">
                  Registrar refeição
                </span>
              </div>
            </motion.div>

          </div>
        </section>

      {/* Section: Atividades personalizadas */}
      <section className="space-y-2.5 pt-2">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-white tracking-tight">Atividades personalizadas</h2>
          <button
            type="button"
            onClick={onOpenManageActivities}
            className="text-xs font-bold text-purple-400 hover:underline"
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
            className="flex flex-col items-center justify-center shrink-0 space-y-1.5 focus:outline-hidden"
          >
            <div className="w-14 h-14 rounded-xl bg-[#1e293b] hover:bg-slate-700/60 border border-[#334155] flex items-center justify-center text-purple-300 shadow-sm transition-colors">
              <Plus className="w-6 h-6 stroke-[2.2] relative z-10" />
            </div>
            <span className="text-[11px] font-medium text-purple-300">Adicionar</span>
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
            className="flex flex-col items-center justify-center shrink-0 space-y-1.5 relative group focus:outline-hidden"
          >
            <div className="w-14 h-14 rounded-xl bg-[#1e293b] hover:bg-slate-700/60 border border-[#334155] flex items-center justify-center text-gray-100 relative shadow-sm transition-colors">
              <Activity className="w-6 h-6 text-indigo-300 relative z-10" />
              <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-amber-400 text-black text-[9px] font-extrabold flex items-center justify-center shadow-md z-20">
                <Bell className="w-2.5 h-2.5 text-black" />
              </span>
            </div>
            <span className="text-[11px] font-medium text-gray-300 max-w-[70px] truncate text-center">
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
            className="flex flex-col items-center justify-center shrink-0 space-y-1.5 relative group focus:outline-hidden"
          >
            <div className="w-14 h-14 rounded-xl bg-[#1e293b] hover:bg-slate-700/60 border border-[#334155] flex items-center justify-center text-gray-100 relative shadow-sm transition-colors">
              <Baby className="w-6 h-6 text-purple-300 relative z-10" />
              <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-amber-400 text-black text-[9px] font-extrabold flex items-center justify-center shadow-md z-20">
                <Bell className="w-2.5 h-2.5 text-black" />
              </span>
            </div>
            <span className="text-[11px] font-medium text-gray-300 max-w-[70px] truncate text-center">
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
                className="flex flex-col items-center justify-center shrink-0 space-y-1.5 focus:outline-hidden"
              >
                <div className="w-14 h-14 rounded-xl bg-[#1e293b] hover:bg-slate-700/60 border border-[#334155] flex items-center justify-center text-gray-100 shadow-sm relative transition-colors">
                  <Sparkles className="w-6 h-6 text-purple-300 relative z-10" />
                </div>
                <span className="text-[11px] font-medium text-gray-300 max-w-[70px] truncate text-center">
                  {custom.name}
                </span>
              </motion.button>
            ))}
        </div>
      </section>

      {/* Routine Gamification Progress Card (Desabilitado e oculto da interface do usuário, código mantido) */}
      {isRoutineLevelVisible && (
        <section
          className="hidden pointer-events-none opacity-40 bg-[#17192b] border border-[#272b45] rounded-2xl p-3.5 shadow-sm space-y-2"
          aria-hidden="true"
        >
          <div className="flex items-center justify-between text-xs font-bold text-gray-200">
            <div className="flex items-center space-x-2">
              <span className="text-blue-400">💤 0</span>
              <div className="flex items-center space-x-1 text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5 fill-current text-[#17192b]" />
                <span className="text-white">D2 · Rotina variada</span>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-gray-400 font-normal">2/2</span>
              <span className="px-1.5 py-0.5 rounded-md bg-[#2d2552] border border-purple-500/30 text-purple-300 text-[10px] font-extrabold flex items-center gap-0.5">
                ⭐ Nv. 1
              </span>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
            <div className="h-full bg-emerald-500 w-full rounded-full"></div>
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
