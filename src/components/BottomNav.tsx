import React from 'react';
import { motion } from 'motion/react';
import {
  LayoutGrid,
  BookOpen,
  Clock,
  TrendingUp,
  ShieldCheck,
  Images,
  Sparkles,
} from 'lucide-react';
import LiquidGlass from 'liquid-glass-react';

export type TabType =
  | 'inicio'
  | 'diario'
  | 'rotinas'
  | 'insights'
  | 'saude'
  | 'resumo'
  | 'albuns';

interface BottomNavProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  allowedTabs?: TabType[];
}

interface NavItem {
  id: TabType;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ALL_NAV_ITEMS: NavItem[] = [
  { id: 'inicio', label: 'Início', icon: LayoutGrid },
  { id: 'resumo', label: 'Resumo', icon: Sparkles },
  { id: 'albuns', label: 'Álbuns', icon: Images },
  { id: 'diario', label: 'Diário', icon: BookOpen },
  { id: 'rotinas', label: 'Rotinas', icon: Clock },
  { id: 'insights', label: 'Insights', icon: TrendingUp },
  { id: 'saude', label: 'Saúde', icon: ShieldCheck },
];

const DEFAULT_PARENT_TABS: TabType[] = ['inicio', 'diario', 'rotinas', 'insights', 'saude'];

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onTabChange,
  allowedTabs = DEFAULT_PARENT_TABS,
}) => {
  const navItems = ALL_NAV_ITEMS.filter((item) => allowedTabs.includes(item.id));

  if (navItems.length <= 1) {
    return null;
  }

  return (
    <LiquidGlass cornerRadius={33} className="liquid-fill w-full" padding="0">
    <nav
      role="tablist"
      aria-label="Navegação Principal"
      className="relative w-full h-[66px] bg-[var(--color-secondary)]/40 border border-[var(--color-border)] rounded-full flex items-center justify-between p-1.5 select-none shadow-2xl overflow-hidden touch-manipulation transition-all duration-300"
      data-purpose="bottom-tab-navigation"
    >
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;

        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-label={item.label}
            onClick={() => onTabChange(item.id)}
            className="relative flex-1 h-full flex flex-col items-center justify-center z-10 touch-manipulation cursor-pointer group focus:outline-none rounded-full"
          >
            {/* Animated Spotlight / Beam Light Indicator */}
            {isActive && (
              <motion.div
                layoutId="spotlight-active-indicator"
                transition={{
                  type: 'spring',
                  stiffness: 380,
                  damping: 28,
                  mass: 0.8,
                }}
                className="absolute inset-0 z-0 flex flex-col items-center justify-start overflow-hidden rounded-full pointer-events-none"
              >
                {/* Top Edge Glowing Pill Bar */}
                <div
                  className="w-10 h-[3.5px] rounded-full bg-[var(--color-accent)]"
                  style={{ boxShadow: '0 0 12px var(--color-accent)' }}
                />

                {/* Volumetric Spotlight Beam (Trapezoidal Light Cone) */}
                <div
                  className="w-full flex-1 bg-[var(--color-accent)] opacity-30"
                  style={{
                    clipPath: 'polygon(25% 0%, 75% 0%, 98% 100%, 2% 100%)',
                    maskImage:
                      'linear-gradient(to bottom, black 0%, rgba(0, 0, 0, 0.35) 55%, transparent 100%)',
                    WebkitMaskImage:
                      'linear-gradient(to bottom, black 0%, rgba(0, 0, 0, 0.35) 55%, transparent 100%)',
                  }}
                />
              </motion.div>
            )}

            {/* Icon */}
            <div
              className={`relative z-10 transition-all duration-300 flex items-center justify-center mb-0.5 ${
                isActive
                  ? 'text-[var(--color-accent)] scale-110 -translate-y-0.5'
                  : 'text-[var(--color-card-text)]/65 group-hover:text-[var(--color-card-text)] group-hover:scale-105'
              }`}
            >
              <Icon className="w-5 h-5 stroke-[2.2]" />
            </div>

            {/* Label */}
            <span
              className={`relative z-10 text-[10.5px] tracking-tight leading-none transition-all duration-200 ${
                isActive
                  ? 'font-bold text-[var(--color-card-text)]'
                  : 'font-medium text-[var(--color-card-text)]/65 group-hover:text-[var(--color-card-text)]'
              }`}
            >
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
    </LiquidGlass>
  );
};


