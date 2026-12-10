import React, { useState } from 'react';
import { Calendar, Edit3, Sparkles, Check, Droplets, Crown } from 'lucide-react';
import { Selector, TextArea } from 'antd-mobile';
import { Button } from '../ui';
import { BaseModal } from './BaseModal';

interface DiaperModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: {
    diaperType: 'xixi' | 'coco' | 'ambos';
    stoolColor?: string;
    consistency?: 'Normal' | 'Ressecado' | 'Líquido' | 'Com muco';
    notes?: string;
  }) => void;
}

const STOOL_COLORS = [
  { id: '#d69917', name: 'Mostarda' },
  { id: '#759827', name: 'Verde oliva' },
  { id: '#5f381c', name: 'Castanho escuro' },
  { id: '#cfb18b', name: 'Bege claro' },
  { id: '#991712', name: 'Vermelho' },
];

export const DiaperModal: React.FC<DiaperModalProps> = ({ isOpen, onClose, onSave }) => {
  const [diaperType, setDiaperType] = useState<'xixi' | 'coco' | 'ambos'>('ambos');
  const [stoolColor, setStoolColor] = useState<string>('#d69917');
  const [consistency, setConsistency] = useState<'Normal' | 'Ressecado' | 'Líquido' | 'Com muco'>('Normal');
  const [notes, setNotes] = useState<string>('');

  const handleSave = () => {
    onSave({
      diaperType,
      stoolColor: diaperType !== 'xixi' ? stoolColor : undefined,
      consistency: diaperType !== 'xixi' ? consistency : undefined,
      notes,
    });
    onClose();
  };

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      title="Registrar Fralda"
      subtitle="Hoje · Agora"
      footer={
        <Button variant="primary" size="lg" fullWidth onClick={handleSave}>
          Registrar fralda
        </Button>
      }
    >
      {/* Activity Heading */}
      <section className="flex items-center gap-3.5 pt-1">
        <div className="w-12 h-12 rounded-xl bg-[var(--color-success)]/15 border border-[var(--color-success)]/30 flex items-center justify-center text-[var(--color-success-fg)]">
          <Sparkles className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-xl font-bold tracking-tight text-[var(--color-text-primary)] leading-tight">Fralda</h3>
          <p className="text-xs text-[var(--color-text-secondary)] font-medium">Como estava a fralda do bebê?</p>
        </div>
      </section>

      {/* Timestamp Card */}
      <section className="bg-[var(--color-secondary)] rounded-[var(--app-card-radius)] p-4 flex items-center justify-between border border-[var(--color-border)]">
        <div className="flex items-center gap-3.5">
          <div className="text-[var(--color-success-fg)]">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <span className="block text-xs text-[var(--color-card-text)]/70 leading-tight">Quando aconteceu</span>
            <span className="block text-sm font-semibold text-[var(--color-card-text)] mt-0.5">Hoje · Agora</span>
          </div>
        </div>
        <button type="button" aria-label="Editar data e hora" className="text-[var(--color-card-text)]/70 hover:text-[var(--color-card-text)] p-1 cursor-pointer">
          <Edit3 className="w-4 h-4" />
        </button>
      </section>

      {/* Diaper Type via AntD Selector */}
      <section>
        <h4 className="text-sm font-bold text-[var(--color-text-primary)] mb-2.5">Tipo de fralda</h4>
        <Selector
          options={[
            {
              label: (
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <Droplets className={`w-4 h-4 shrink-0 ${diaperType === 'xixi' ? 'text-white' : 'text-cyan-400'}`} />
                  <span>Xixi</span>
                </span>
              ),
              value: 'xixi',
            },
            {
              label: (
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <Sparkles className={`w-4 h-4 shrink-0 ${diaperType === 'coco' ? 'text-white' : 'text-[var(--color-warning-fg)]'}`} />
                  <span>Cocô</span>
                </span>
              ),
              value: 'coco',
            },
            {
              label: (
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <Crown className={`w-4 h-4 shrink-0 ${diaperType === 'ambos' ? 'text-white' : 'text-[var(--color-accent-fg)]'}`} />
                  <span>Ambos</span>
                </span>
              ),
              value: 'ambos',
            },
          ]}
          value={[diaperType]}
          onChange={(v) => {
            if (v.length > 0) setDiaperType(v[0] as 'xixi' | 'coco' | 'ambos');
          }}
          style={{
            '--color': 'var(--color-secondary)',
            '--text-color': 'var(--color-card-text)',
            '--checked-color': 'var(--color-success)',
            '--checked-text-color': '#ffffff',
            '--border-radius': 'var(--app-button-radius)',
            '--border': '1px solid var(--color-border)',
            '--padding': '12px 14px',
          }}
        />
      </section>

      {/* Stool Color (if Cocô or Ambos) */}
      {diaperType !== 'xixi' && (
        <section className="space-y-2">
          <h4 className="text-sm font-bold text-[var(--color-text-primary)]">Cor das fezes (opcional)</h4>
          <div className="flex items-center space-x-3.5 overflow-x-auto py-1 no-scrollbar">
            {STOOL_COLORS.map((col) => (
              <button
                key={col.id}
                type="button"
                onClick={() => setStoolColor(col.id)}
                aria-label={col.name}
                className={`w-11 h-11 rounded-full flex items-center justify-center transition-transform active:scale-95 cursor-pointer relative ${
                  stoolColor === col.id ? 'ring-3 ring-[var(--color-accent)] ring-offset-2 ring-offset-[var(--color-dominant)]' : ''
                }`}
                style={{ backgroundColor: col.id }}
              >
                {stoolColor === col.id && (
                  <Check className="w-5 h-5 text-[var(--color-card-text)] stroke-[2.5]" />
                )}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Observations & Consistency via AntD Selector and TextArea */}
      <section className="space-y-2.5">
        <label htmlFor="fralda-obs" className="block text-sm font-bold text-[var(--color-text-primary)]">
          Observações (opcional)
        </label>
        <div className="bg-[var(--color-secondary)] rounded-[var(--app-card-radius)] p-3 border border-[var(--color-border)]">
          <TextArea
            id="fralda-obs"
            value={notes}
            onChange={(val) => setNotes(val)}
            placeholder="Algum detalhe importante?"
            rows={2}
            autoSize={{ minRows: 2, maxRows: 4 }}
            style={{
              '--color': 'var(--color-card-text)',
              '--placeholder-color': 'var(--color-text-secondary)',
              '--font-size': '14px',
              backgroundColor: 'transparent',
            }}
          />
        </div>

        {/* Consistency Options via AntD Selector */}
        {diaperType !== 'xixi' && (
          <section className="pt-1">
            <h4 className="text-xs font-semibold text-[var(--color-text-secondary)] mb-1.5">Consistência</h4>
            <Selector
              options={[
                { label: 'Normal', value: 'Normal' },
                { label: 'Ressecado', value: 'Ressecado' },
                { label: 'Líquido', value: 'Líquido' },
                { label: 'Com muco', value: 'Com muco' },
              ]}
              value={[consistency]}
              onChange={(v) => {
                if (v.length > 0) setConsistency(v[0] as any);
              }}
              style={{
                '--color': 'var(--color-secondary)',
                '--text-color': 'var(--color-card-text)',
                '--checked-color': 'var(--color-success)',
                '--checked-text-color': '#ffffff',
                '--border-radius': 'var(--app-button-radius)',
                '--border': '1px solid var(--color-border)',
                '--padding': '6px 10px',
              }}
            />
          </section>
        )}
      </section>
    </BaseModal>
  );
};
