import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookmarkPlus,
  Check,
  ChevronDown,
  Minus,
  Plus,
  Snowflake,
  Trash2,
  Utensils,
  X,
} from 'lucide-react';
import { Button, DraftNotice } from '../ui';
import { useDraftState, clearDraft } from '../../hooks/useDraftState';
import {
  MEAL_LABELS,
  MEAL_ORDER,
  MealType,
  SavedMealFood,
  deleteSavedMealFood,
  findSavedMealFood,
  getSavedMealFoods,
  linkMealToSavedFood,
  normalizeFoodName,
  recordSavedFoodUsage,
  toggleMealOnSavedFood,
  upsertSavedMealFood,
} from '../../services/mealFoods';
import { useAppStore } from '../../services/store';
import { resolveBabyProfile } from '../../utils/babyName';

interface MealModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: {
    mealType: MealType;
    foodName?: string;
    amount?: string;
    amountUnit?: 'g' | 'cubos';
    amountValue?: number;
    notes?: string;
  }) => void;
}

const GRAM_PRESETS = [60, 90, 120, 150, 180, 200];
const CUBE_PRESETS = [1, 2, 3, 4, 5, 6];

function parseNumericInput(raw: string): number {
  const normalized = raw.replace(',', '.').replace(/[^0-9.]/g, '');
  const val = parseFloat(normalized);
  return Number.isFinite(val) ? val : 0;
}

function formatNumericDisplay(val: number): string {
  if (!Number.isFinite(val) || val <= 0) return '';
  return Number.isInteger(val) ? String(val) : String(val).replace('.', ',');
}

function formatAmountString(value: number, unit: 'g' | 'cubos'): string | undefined {
  if (!Number.isFinite(value) || value <= 0) return undefined;
  const formatted = Number.isInteger(value)
    ? String(value)
    : String(value).replace('.', ',');
  if (unit === 'g') return `${formatted}g`;
  return `${formatted} ${value === 1 ? 'cubo' : 'cubos'}`;
}

export const MealModal: React.FC<MealModalProps> = ({ isOpen, onClose, onSave }) => {
  const currentUser = useAppStore((s) => s.currentUser);
  const onboardingState = useAppStore((s) => s.onboardingState);
  const baby = resolveBabyProfile(currentUser, onboardingState);
  const [mealType, setMealType] = useState<MealType>('almoco');
  const [foodName, setFoodName] = useState<string>('');
  const [amountUnit, setAmountUnit] = useState<'g' | 'cubos'>('g');
  const [amountInput, setAmountInput] = useState<string>('120');
  const [notes, setNotes, notesDraft] = useDraftState('refeicao', 'notes');

  const [savedFoods, setSavedFoods] = useState<SavedMealFood[]>([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false);
  const [filterByTyped, setFilterByTyped] = useState<boolean>(false);
  const [draftMealsToSave, setDraftMealsToSave] = useState<MealType[]>(['almoco']);
  const [justSavedToast, setJustSavedToast] = useState<boolean>(false);

  const dropdownContainerRef = useRef<HTMLDivElement>(null);

  // Carrega o catálogo salvo ao abrir o modal
  useEffect(() => {
    if (!isOpen) return;
    setSavedFoods(getSavedMealFoods());
    setIsDropdownOpen(false);
    setFilterByTyped(false);
    setJustSavedToast(false);
  }, [isOpen]);

  // Fecha a lista suspensa ao clicar fora
  useEffect(() => {
    if (!isDropdownOpen) return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        dropdownContainerRef.current &&
        !dropdownContainerRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [isDropdownOpen]);

  // Garante que a refeição ativa esteja marcada por padrão para novos alimentos
  useEffect(() => {
    setDraftMealsToSave((prev) => (prev.includes(mealType) ? prev : [...prev, mealType]));
  }, [mealType]);

  const matchedFood = useMemo(
    () => findSavedMealFood(savedFoods, foodName),
    [savedFoods, foodName]
  );

  // Separa os alimentos da refeição atual e os das demais refeições para que as listas se conversem
  const { currentMealFoods, otherMealFoods } = useMemo(() => {
    const query = filterByTyped ? normalizeFoodName(foodName) : '';
    const sortByUsage = (a: SavedMealFood, b: SavedMealFood) =>
      b.usageCount - a.usageCount || b.updatedAt - a.updatedAt;

    const matching = savedFoods.filter((item) =>
      query ? normalizeFoodName(item.name).includes(query) : true
    );

    const current = matching
      .filter((item) => item.meals.includes(mealType))
      .sort(sortByUsage);
    const others = matching
      .filter((item) => !item.meals.includes(mealType))
      .sort(sortByUsage);

    return { currentMealFoods: current, otherMealFoods: others };
  }, [savedFoods, mealType, foodName, filterByTyped]);

  if (!isOpen) return null;

  const numericAmount = parseNumericInput(amountInput);

  const handleSelectUnit = (nextUnit: 'g' | 'cubos') => {
    if (nextUnit === amountUnit) return;
    setAmountUnit(nextUnit);
    if (nextUnit === 'cubos') {
      if (numericAmount <= 0 || numericAmount > 12) {
        setAmountInput('2');
      }
    } else {
      if (numericAmount <= 0 || numericAmount <= 12) {
        setAmountInput('120');
      }
    }
  };

  const handleStepAmount = (delta: number) => {
    const next = Math.max(0, Math.round((numericAmount + delta) * 10) / 10);
    setAmountInput(formatNumericDisplay(next) || '0');
  };

  const applyFoodSelection = (item: SavedMealFood, linkCurrentMeal: boolean) => {
    let nextFoods = savedFoods;
    if (linkCurrentMeal && !item.meals.includes(mealType)) {
      nextFoods = linkMealToSavedFood(item.id, mealType);
      setSavedFoods(nextFoods);
    }
    setFoodName(item.name);
    if (item.lastUnit) {
      setAmountUnit(item.lastUnit);
      if (item.lastValue && item.lastValue > 0) {
        setAmountInput(formatNumericDisplay(item.lastValue));
      }
    }
    setFilterByTyped(false);
    setIsDropdownOpen(false);
  };

  const handleToggleDraftMeal = (targetMeal: MealType) => {
    setDraftMealsToSave((prev) => {
      if (prev.includes(targetMeal)) {
        if (prev.length <= 1) return prev;
        return prev.filter((m) => m !== targetMeal);
      }
      return MEAL_ORDER.filter((m) => [...prev, targetMeal].includes(m));
    });
  };

  const handleSaveFoodToCatalog = () => {
    const trimmed = foodName.trim();
    if (!trimmed) return;
    const updated = upsertSavedMealFood({
      name: trimmed,
      meals: draftMealsToSave.length > 0 ? draftMealsToSave : [mealType],
      lastUnit: amountUnit,
      lastValue: numericAmount > 0 ? numericAmount : undefined,
    });
    setSavedFoods(updated);
    setJustSavedToast(true);
    setTimeout(() => setJustSavedToast(false), 2000);
  };

  const handleToggleExistingFoodMeal = (foodId: string, targetMeal: MealType) => {
    const updated = toggleMealOnSavedFood(foodId, targetMeal);
    setSavedFoods(updated);
  };

  const handleDeleteSavedFood = (e: React.MouseEvent, foodId: string) => {
    e.stopPropagation();
    const updated = deleteSavedMealFood(foodId);
    setSavedFoods(updated);
  };

  const handleSave = () => {
    const trimmedFood = foodName.trim();
    const formattedAmount = formatAmountString(numericAmount, amountUnit);

    if (trimmedFood && matchedFood && numericAmount > 0) {
      recordSavedFoodUsage(trimmedFood, amountUnit, numericAmount);
    }

    onSave({
      mealType,
      foodName: trimmedFood || undefined,
      amount: formattedAmount,
      amountUnit,
      amountValue: numericAmount > 0 ? numericAmount : undefined,
      notes: notes.trim() || undefined,
    });
    clearDraft('refeicao');
    notesDraft.reset();
    onClose();
  };

  const presets = amountUnit === 'g' ? GRAM_PRESETS : CUBE_PRESETS;
  const currentCount = savedFoods.filter((f) => f.meals.includes(mealType)).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-dominant)]/75 backdrop-blur-xs p-2 sm:p-4 overflow-y-auto">
      {/* Click outside backdrop */}
      <div className="absolute inset-0" onClick={onClose} />

      <div className="relative z-10 w-full max-w-[430px] landscape:max-w-lg h-auto max-h-[90vh] bg-[var(--color-dominant)] text-[var(--color-text-primary)] rounded-3xl flex flex-col justify-between overflow-y-auto shadow-2xl border border-[var(--color-border)] animate-in zoom-in-95 duration-200">
        
        {/* Navigation Header */}
        <header className="relative px-5 pt-4 pb-3 flex items-center border-b border-[var(--color-border)]">
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="p-1.5 -ml-1 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition rounded-xl hover:bg-[var(--color-secondary)] cursor-pointer"
          >
            <X className="w-6 h-6 stroke-[2.2]" />
          </button>
          <div className="flex-1 text-center pr-7">
            <h1 className="text-base font-bold text-[var(--color-text-primary)]">Registrar Alimentação</h1>
            <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">Hoje · Agora</p>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4.5 no-scrollbar">
          {/* Heading */}
          <section className="flex items-center gap-3.5 pt-1">
            <div className="w-12 h-12 rounded-2xl bg-[var(--color-accent-subtle)] border border-[var(--color-accent-subtle-border)] flex items-center justify-center text-[var(--color-accent-fg)]">
              <Utensils className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)] leading-tight">Comeu</h2>
              <p className="text-xs text-[var(--color-text-secondary)] font-medium">
                O que {baby.withObjectArticle} comeu hoje?
              </p>
            </div>
          </section>

          {/* Meal Type selector (Café, Almoço, Lanche, Janta) */}
          <section>
            <h3 className="text-sm font-bold text-[var(--color-text-primary)] mb-2.5">Refeição</h3>
            <div className="grid grid-cols-4 gap-2">
              {MEAL_ORDER.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setMealType(type)}
                  className={`py-3 rounded-2xl text-xs font-bold transition cursor-pointer ${
                    mealType === type
                      ? 'bg-[var(--color-accent)] text-[var(--color-accent-text)] shadow-md'
                      : 'bg-[var(--color-secondary)] text-[var(--color-card-text)] border border-[var(--color-border)] hover:border-[var(--color-accent)]'
                  }`}
                >
                  {MEAL_LABELS[type]}
                </button>
              ))}
            </div>
          </section>

          {/* Food description + Dynamic Cross-Meal Dropdown */}
          <section ref={dropdownContainerRef} className="space-y-2 relative">
            <div className="flex items-center justify-between">
              <label className="text-sm font-bold text-[var(--color-text-primary)]">
                Alimento / Prato
              </label>
              <button
                type="button"
                onClick={() => {
                  setFilterByTyped(false);
                  setIsDropdownOpen((prev) => !prev);
                }}
                className="text-xs font-semibold text-[var(--color-accent-fg)] hover:underline cursor-pointer"
              >
                Lista de {MEAL_LABELS[mealType]} ({currentCount})
              </button>
            </div>

            <div className="relative flex items-center">
              <input
                type="text"
                value={foodName}
                onFocus={() => setIsDropdownOpen(true)}
                onChange={(e) => {
                  setFoodName(e.target.value);
                  setFilterByTyped(true);
                  setIsDropdownOpen(true);
                }}
                placeholder={`Digite ou escolha para ${MEAL_LABELS[mealType].toLowerCase()}...`}
                className="w-full bg-[var(--color-secondary)] border border-[var(--color-border)] rounded-2xl pl-4 pr-20 py-3.5 text-sm text-[var(--color-card-text)] placeholder:text-[var(--color-card-text)]/50 focus:outline-none focus:border-[var(--color-accent)]"
              />

              <div className="absolute right-2 flex items-center gap-1">
                {foodName && (
                  <button
                    type="button"
                    aria-label="Limpar alimento"
                    onClick={() => {
                      setFoodName('');
                      setFilterByTyped(false);
                      setIsDropdownOpen(true);
                    }}
                    className="p-1.5 rounded-xl text-[var(--color-text-secondary)] hover:text-[var(--color-card-text)] hover:bg-[var(--color-dominant)]/25 transition cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Abrir lista suspensa de alimentos"
                  aria-expanded={isDropdownOpen}
                  onClick={() => {
                    setFilterByTyped(false);
                    setIsDropdownOpen((prev) => !prev);
                  }}
                  className="p-1.5 rounded-xl text-[var(--color-text-secondary)] hover:text-[var(--color-card-text)] hover:bg-[var(--color-dominant)]/25 transition cursor-pointer"
                >
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${
                      isDropdownOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Lista Suspensa Dinâmica */}
            {isDropdownOpen && (
              <div className="rounded-2xl bg-[var(--color-secondary)] border border-[var(--color-border)] shadow-xl max-h-60 overflow-y-auto no-scrollbar divide-y divide-[var(--color-border)]">
                {/* Grupo 1: Alimentos vinculados à refeição atual */}
                <div className="p-2 space-y-1">
                  <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-secondary)]">
                    Salvos para {MEAL_LABELS[mealType]}
                  </div>
                  {currentMealFoods.length === 0 ? (
                    <p className="px-2 py-2 text-xs text-[var(--color-text-secondary)]">
                      Nenhum alimento encontrado para {MEAL_LABELS[mealType]}.
                    </p>
                  ) : (
                    currentMealFoods.map((item) => {
                      const sharedMeals = item.meals.filter((m) => m !== mealType);
                      const portionHint =
                        item.lastUnit && item.lastValue
                          ? formatAmountString(item.lastValue, item.lastUnit)
                          : undefined;

                      return (
                        <div
                          key={item.id}
                          className="w-full flex items-center justify-between gap-1 rounded-xl hover:bg-[var(--color-dominant)]/40 transition"
                        >
                          <button
                            type="button"
                            onClick={() => applyFoodSelection(item, false)}
                            className="min-w-0 flex-1 text-left px-2.5 py-2 cursor-pointer"
                          >
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold text-[var(--color-card-text)] truncate">
                                {item.name}
                              </span>
                              {portionHint && (
                                <span className="text-[11px] font-medium text-[var(--color-text-secondary)] shrink-0">
                                  · {portionHint}
                                </span>
                              )}
                            </div>
                            {sharedMeals.length > 0 && (
                              <div className="flex flex-wrap items-center gap-1 mt-1">
                                <span className="text-[10px] text-[var(--color-text-secondary)]">
                                  Também em:
                                </span>
                                {sharedMeals.map((m) => (
                                  <span
                                    key={m}
                                    className="px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-[var(--color-dominant)]/45 text-[var(--color-text-secondary)] border border-[var(--color-border)]"
                                  >
                                    {MEAL_LABELS[m]}
                                  </span>
                                ))}
                              </div>
                            )}
                          </button>
                          <button
                            type="button"
                            aria-label={`Remover ${item.name} da lista`}
                            onClick={(e) => handleDeleteSavedFood(e, item.id)}
                            className="p-2 mr-1 rounded-lg text-[var(--color-text-secondary)] hover:text-[var(--color-danger-fg)] hover:bg-[var(--color-dominant)]/30 transition shrink-0 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Grupo 2: Alimentos de outras refeições (listas se conversando) */}
                {otherMealFoods.length > 0 && (
                  <div className="p-2 space-y-1 bg-[var(--color-dominant)]/25">
                    <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-secondary)]">
                      De outras refeições (toque para usar e vincular)
                    </div>
                    {otherMealFoods.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => applyFoodSelection(item, true)}
                        className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl hover:bg-[var(--color-secondary)] transition text-left cursor-pointer"
                      >
                        <div className="min-w-0 flex-1">
                          <span className="text-sm font-medium text-[var(--color-card-text)] block truncate">
                            {item.name}
                          </span>
                          <div className="flex flex-wrap items-center gap-1 mt-1">
                            {item.meals.map((m) => (
                              <span
                                key={m}
                                className="px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-[var(--color-secondary)] text-[var(--color-text-secondary)] border border-[var(--color-border)]"
                              >
                                {MEAL_LABELS[m]}
                              </span>
                            ))}
                          </div>
                        </div>
                        <span className="px-2 py-1 rounded-lg text-[11px] font-bold bg-[var(--color-accent-subtle)] text-[var(--color-accent-fg)] border border-[var(--color-accent-subtle-border)] shrink-0">
                          + {MEAL_LABELS[mealType]}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {/* Atalho para salvar termo digitado direto da lista */}
                {foodName.trim().length > 0 && !matchedFood && (
                  <div className="p-2">
                    <button
                      type="button"
                      onClick={() => {
                        handleSaveFoodToCatalog();
                        setIsDropdownOpen(false);
                      }}
                      className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-[var(--color-accent-subtle)] text-[var(--color-accent-fg)] border border-[var(--color-accent-subtle-border)] hover:opacity-90 transition cursor-pointer"
                    >
                      <BookmarkPlus className="w-3.5 h-3.5" />
                      <span>Salvar &ldquo;{foodName.trim()}&rdquo; na lista de {MEAL_LABELS[mealType]}</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Opção para salvar alimento novo ou gerenciar em quais refeições ele aparece */}
            {foodName.trim().length > 0 && (
              <div className="rounded-2xl bg-[var(--color-secondary)]/65 border border-[var(--color-border)] p-3 space-y-2">
                {matchedFood ? (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[var(--color-card-text)] flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-[var(--color-success-fg)]" />
                        <span>
                          {justSavedToast
                            ? 'Salvo na lista suspensa!'
                            : 'Salvo na lista · aparece em:'}
                        </span>
                      </span>
                      {!matchedFood.meals.includes(mealType) && (
                        <button
                          type="button"
                          onClick={() => handleToggleExistingFoodMeal(matchedFood.id, mealType)}
                          className="px-2 py-1 rounded-lg text-[11px] font-bold bg-[var(--color-accent)] text-[var(--color-accent-text)] cursor-pointer"
                        >
                          + Incluir em {MEAL_LABELS[mealType]}
                        </button>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {MEAL_ORDER.map((m) => {
                        const active = matchedFood.meals.includes(m);
                        return (
                          <button
                            key={m}
                            type="button"
                            onClick={() => handleToggleExistingFoodMeal(matchedFood.id, m)}
                            className={`px-2.5 py-1 rounded-xl text-[11px] font-bold transition cursor-pointer border ${
                              active
                                ? 'bg-[var(--color-accent)] text-[var(--color-accent-text)] border-transparent'
                                : 'bg-[var(--color-dominant)]/50 text-[var(--color-text-secondary)] border-[var(--color-border)] hover:border-[var(--color-accent)]'
                            }`}
                          >
                            {MEAL_LABELS[m]}
                          </button>
                        );
                      })}
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[var(--color-card-text)]">
                        Salvar na lista suspensa para:
                      </span>
                      <button
                        type="button"
                        onClick={handleSaveFoodToCatalog}
                        className="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-[var(--color-accent)] text-[var(--color-accent-text)] flex items-center gap-1 shadow-xs active:scale-95 transition cursor-pointer shrink-0"
                      >
                        <BookmarkPlus className="w-3.5 h-3.5" />
                        <span>Salvar</span>
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {MEAL_ORDER.map((m) => {
                        const active = draftMealsToSave.includes(m);
                        return (
                          <button
                            key={m}
                            type="button"
                            onClick={() => handleToggleDraftMeal(m)}
                            className={`px-2.5 py-1 rounded-xl text-[11px] font-bold transition cursor-pointer border ${
                              active
                                ? 'bg-[var(--color-accent-subtle)] text-[var(--color-accent-fg)] border-[var(--color-accent-subtle-border)]'
                                : 'bg-[var(--color-dominant)]/50 text-[var(--color-text-secondary)] border-[var(--color-border)] hover:border-[var(--color-accent)]'
                            }`}
                          >
                            {MEAL_LABELS[m]}
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            )}
          </section>

          {/* Amount: Gramas (g) ou Cubos (forminha de gelo) */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label className="text-sm font-bold text-[var(--color-text-primary)]">Quantidade</label>
              <div className="inline-flex p-1 rounded-xl bg-[var(--color-secondary)] border border-[var(--color-border)]">
                <button
                  type="button"
                  onClick={() => handleSelectUnit('g')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                    amountUnit === 'g'
                      ? 'bg-[var(--color-accent)] text-[var(--color-accent-text)] shadow-xs'
                      : 'text-[var(--color-text-secondary)] hover:text-[var(--color-card-text)]'
                  }`}
                >
                  Gramas (g)
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectUnit('cubos')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer ${
                    amountUnit === 'cubos'
                      ? 'bg-[var(--color-accent)] text-[var(--color-accent-text)] shadow-xs'
                      : 'text-[var(--color-text-secondary)] hover:text-[var(--color-card-text)]'
                  }`}
                >
                  <Snowflake className="w-3.5 h-3.5" />
                  <span>Cubos</span>
                </button>
              </div>
            </div>

            {amountUnit === 'cubos' && (
              <p className="text-xs text-[var(--color-text-secondary)]">
                Porções congeladas na forminha
              </p>
            )}

            {/* Presets */}
            <div className="grid grid-cols-6 gap-1.5">
              {presets.map((preset) => {
                const isSelected = numericAmount === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setAmountInput(String(preset))}
                    className={`py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                      isSelected
                        ? 'bg-[var(--color-accent)] text-[var(--color-accent-text)] shadow-sm'
                        : 'bg-[var(--color-secondary)] text-[var(--color-card-text)] border border-[var(--color-border)] hover:border-[var(--color-accent)]'
                    }`}
                  >
                    {amountUnit === 'g' ? `${preset}g` : preset}
                  </button>
                );
              })}
            </div>

            {/* Stepper + Input */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Diminuir quantidade"
                onClick={() => handleStepAmount(amountUnit === 'g' ? -10 : -1)}
                className="w-11 h-11 rounded-2xl bg-[var(--color-secondary)] border border-[var(--color-border)] text-[var(--color-card-text)] hover:border-[var(--color-accent)] flex items-center justify-center transition active:scale-95 shrink-0 cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>

              <div className="relative flex-1">
                <input
                  type="text"
                  inputMode="decimal"
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  placeholder={amountUnit === 'g' ? 'Ex: 120' : 'Ex: 3'}
                  className="w-full bg-[var(--color-secondary)] border border-[var(--color-border)] rounded-2xl pl-4 pr-16 py-3 text-sm font-bold text-center text-[var(--color-card-text)] placeholder:text-[var(--color-card-text)]/50 focus:outline-none focus:border-[var(--color-accent)]"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-[var(--color-text-secondary)] pointer-events-none">
                  {amountUnit === 'g' ? 'g' : numericAmount === 1 ? 'cubo' : 'cubos'}
                </span>
              </div>

              <button
                type="button"
                aria-label="Aumentar quantidade"
                onClick={() => handleStepAmount(amountUnit === 'g' ? 10 : 1)}
                className="w-11 h-11 rounded-2xl bg-[var(--color-secondary)] border border-[var(--color-border)] text-[var(--color-card-text)] hover:border-[var(--color-accent)] flex items-center justify-center transition active:scale-95 shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </section>

          {/* Notes */}
          <section className="space-y-2">
            <label className="text-sm font-bold text-[var(--color-text-primary)]">Observações (opcional)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Como foi a aceitação do alimento?"
              aria-label="Observações"
              rows={3}
              className="w-full bg-[var(--color-secondary)] border border-[var(--color-border)] rounded-2xl p-4 text-sm text-[var(--color-card-text)] placeholder:text-[var(--color-card-text)]/50 focus:outline-none focus:border-[var(--color-accent)] resize-none"
            />
            {notesDraft.restored && <DraftNotice onDiscard={notesDraft.reset} />}
          </section>
        </div>

        {/* Footer button */}
        <footer className="p-5 pt-2 pb-6 bg-[var(--color-dominant)] border-t border-[var(--color-border)]">
          <Button variant="primary" size="lg"
            type="button"
            onClick={handleSave} fullWidth
          >
            Registrar refeição
          </Button>
        </footer>

      </div>
    </div>
  );
};
