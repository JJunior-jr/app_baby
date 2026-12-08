import React, { useState } from 'react';
import { X, Utensils } from 'lucide-react';

interface MealModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: {
    mealType: 'cafe' | 'almoco' | 'janta' | 'lanche';
    foodName?: string;
    amount?: string;
    notes?: string;
  }) => void;
}

export const MealModal: React.FC<MealModalProps> = ({ isOpen, onClose, onSave }) => {
  const [mealType, setMealType] = useState<'cafe' | 'almoco' | 'janta' | 'lanche'>('janta');
  const [foodName, setFoodName] = useState<string>('Papinha de legumes e frango');
  const [amount, setAmount] = useState<string>('120g');
  const [notes, setNotes] = useState<string>('');

  if (!isOpen) return null;

  const handleSave = () => {
    onSave({
      mealType,
      foodName,
      amount,
      notes,
    });
    onClose();
  };

  const mealLabels: Record<string, string> = {
    cafe: 'Café',
    almoco: 'Almoço',
    janta: 'Janta',
    lanche: 'Lanche',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-dominant)]/75 backdrop-blur-xs p-2 sm:p-4 overflow-y-auto">
      {/* Click outside backdrop */}
      <div className="absolute inset-0" onClick={onClose} />

      <div className="relative z-10 w-full max-w-[430px] landscape:max-w-lg h-auto max-h-[90vh] bg-[var(--color-dominant)] text-[var(--color-text-primary)] rounded-3xl flex flex-col justify-between overflow-y-auto shadow-2xl border border-[var(--color-border)] animate-in zoom-in-95 duration-200">
        
        {/* Navigation Header */}
        <header className="relative px-5 pt-4 pb-3 flex items-center justify-between border-b border-[var(--color-border)]">
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="p-1.5 -ml-1 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition rounded-xl hover:bg-[var(--color-secondary)]"
          >
            <X className="w-6 h-6 stroke-[2.2]" />
          </button>
          <div className="text-center">
            <h1 className="text-base font-bold text-[var(--color-text-primary)]">Registrar Alimentação</h1>
            <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">Hoje · Agora</p>
          </div>
          <div className="w-6 h-6 text-xl">🥣</div>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4.5 no-scrollbar">
          {/* Heading */}
          <section className="flex items-center gap-3.5 pt-1">
            <div className="w-12 h-12 rounded-2xl bg-[var(--color-accent-subtle)] border border-[var(--color-accent-subtle-border)] flex items-center justify-center text-[var(--color-accent)]">
              <Utensils className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)] leading-tight">Comeu</h2>
              <p className="text-xs text-[var(--color-text-secondary)] font-medium">O que o John comeu hoje?</p>
            </div>
          </section>

          {/* Meal Type selector */}
          <section>
            <h3 className="text-sm font-bold text-[var(--color-text-primary)] mb-2.5">Refeição</h3>
            <div className="grid grid-cols-4 gap-2">
              {(['cafe', 'almoco', 'janta', 'lanche'] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setMealType(type)}
                  className={`py-3 rounded-2xl text-xs font-bold transition ${
                    mealType === type
                      ? 'bg-[var(--color-accent)] text-[var(--color-accent-text)] shadow-md'
                      : 'bg-[var(--color-secondary)] text-[var(--color-card-text)] border border-[var(--color-border)] hover:border-[var(--color-accent)]'
                  }`}
                >
                  {mealLabels[type]}
                </button>
              ))}
            </div>
          </section>

          {/* Food description */}
          <section className="space-y-1.5">
            <label className="text-sm font-bold text-[var(--color-text-primary)]">Alimento / Prato</label>
            <input
              type="text"
              value={foodName}
              onChange={(e) => setFoodName(e.target.value)}
              placeholder="Ex: Papinha de legumes"
              className="w-full bg-[var(--color-secondary)] border border-[var(--color-border)] rounded-2xl px-4 py-3.5 text-sm text-[var(--color-card-text)] placeholder:text-[var(--color-card-text)]/50 focus:outline-none focus:border-[var(--color-accent)]"
            />
          </section>

          {/* Amount */}
          <section className="space-y-1.5">
            <label className="text-sm font-bold text-[var(--color-text-primary)]">Quantidade</label>
            <input
              type="text"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Ex: 120g ou 1 porção"
              className="w-full bg-[var(--color-secondary)] border border-[var(--color-border)] rounded-2xl px-4 py-3.5 text-sm text-[var(--color-card-text)] placeholder:text-[var(--color-card-text)]/50 focus:outline-none focus:border-[var(--color-accent)]"
            />
          </section>

          {/* Notes */}
          <section className="space-y-2">
            <label className="text-sm font-bold text-[var(--color-text-primary)]">Observações (opcional)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Como foi a aceitação do alimento?"
              rows={3}
              className="w-full bg-[var(--color-secondary)] border border-[var(--color-border)] rounded-2xl p-4 text-sm text-[var(--color-card-text)] placeholder:text-[var(--color-card-text)]/50 focus:outline-none focus:border-[var(--color-accent)] resize-none"
            />
          </section>
        </div>

        {/* Footer button */}
        <footer className="p-5 pt-2 pb-6 bg-[var(--color-dominant)] border-t border-[var(--color-border)]">
          <button
            type="button"
            onClick={handleSave}
            className="w-full py-4 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] active:scale-[0.99] text-[var(--color-accent-text)] font-bold text-base rounded-2xl transition shadow-lg flex items-center justify-center"
          >
            Registrar refeição
          </button>
        </footer>

      </div>
    </div>
  );
};
