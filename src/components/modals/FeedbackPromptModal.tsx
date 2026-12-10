import React, { useState } from 'react';
import {
  Star,
  MessageSquareHeart,
  X,
  Sparkles,
  Send,
  ThumbsUp,
  Lightbulb,
  Megaphone,
  Bug,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { FeedbackTargetFeature, UserFeedbackItem } from '../../types';
import { feedbackService, FeedbackPromptTrigger } from '../../services/feedback';

interface FeedbackPromptModalProps {
  isOpen: boolean;
  onClose: () => void;
  triggerContext?: FeedbackPromptTrigger | null;
  userName?: string;
  userEmail?: string;
  onFeedbackSubmitted?: (item: UserFeedbackItem) => void;
}

const FEATURE_LABELS: Record<FeedbackTargetFeature, string> = {
  geral: 'Experiência Geral do App',
  amamentacao: 'Amamentação & Mamadeiras',
  sono: 'Cronômetro & Janelas de Sono',
  fralda: 'Registro de Fraldas',
  rotinas: 'Agendamentos da Rotina',
  calendario: 'Sincronização de Calendário (.ics / Google)',
  ia_insights: 'Insights de Desenvolvimento',
  lembretes: 'Lembretes e Notificações',
};

export const FeedbackPromptModal: React.FC<FeedbackPromptModalProps> = ({
  isOpen,
  onClose,
  triggerContext,
  userName = 'Papai/Mamãe',
  userEmail = '',
  onFeedbackSubmitted,
}) => {
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [category, setCategory] = useState<'elogio' | 'melhoria' | 'sugestao' | 'bug'>('melhoria');
  const [targetFeature, setTargetFeature] = useState<FeedbackTargetFeature>(
    triggerContext?.suggestedFeature || 'geral'
  );
  const [comment, setComment] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim() && rating === 0) return;

    const newItem = feedbackService.saveFeedback({
      rating,
      category,
      targetFeature,
      comment: comment.trim() || (rating >= 4 ? 'Excelente experiência!' : 'Sugestão registrada.'),
      userName,
      userEmail,
    });

    if (onFeedbackSubmitted) {
      onFeedbackSubmitted(newItem);
    }

    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      setComment('');
      onClose();
    }, 1700);
  };

  const handleSnooze = () => {
    feedbackService.snoozePrompt();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-dominant)]/80 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto">
      <div className="absolute inset-0" onClick={handleSnooze} />

      <section
        aria-modal="true"
        role="dialog"
        className="relative z-10 w-full max-w-[440px] landscape:max-w-lg rounded-3xl flex flex-col justify-between overflow-hidden shadow-2xl border animate-in zoom-in-95 duration-200 transition-colors max-h-[92vh]"
        style={{
          backgroundColor: 'var(--color-dominant)',
          borderColor: 'var(--color-border)',
        }}
      >
        {/* Header */}
        <header
          className="px-5 pt-4 pb-3 flex items-center justify-between border-b border-[var(--color-border)] shrink-0"
          style={{ backgroundColor: 'var(--color-dominant)' }}
        >
          <div className="flex items-center space-x-2.5">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shadow-xs"
              style={{
                backgroundColor: 'var(--color-accent)',
                color: 'var(--color-accent-text)',
              }}
            >
              <MessageSquareHeart className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[var(--color-text-primary)] tracking-tight leading-tight flex items-center gap-1.5">
                <span>Avaliar Experiência</span>
                <span className="text-[var(--color-accent-fg)] text-xs font-bold">
                  · Melhorias Contínuas
                </span>
              </h2>
              <p className="text-xs text-[var(--color-text-secondary)]">
                Sua opinião orienta os próximos passos do Baby John
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSnooze}
            className="w-8 h-8 rounded-full bg-[var(--color-secondary)] hover:bg-[var(--color-secondary-elevated)] flex items-center justify-center text-[var(--color-card-text)]/70 hover:text-[var(--color-card-text)] transition cursor-pointer"
            aria-label="Dispensar"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        {/* Content */}
        {isSuccess ? (
          <div className="p-8 text-center flex flex-col items-center justify-center space-y-3">
            <div className="w-14 h-14 rounded-full bg-[var(--color-success)]/20 text-[var(--color-success-fg)] border border-[var(--color-success)]/30 flex items-center justify-center animate-bounce">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-base font-extrabold text-[var(--color-text-primary)]">Obrigado pelo seu feedback!</h3>
            <p className="text-xs text-[var(--color-text-secondary)] max-w-xs leading-relaxed">
              Registramos sua contribuição com sucesso. Nossa equipe usa esses dados para priorizar as
              melhorias no app.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4 max-h-[66vh] no-scrollbar">
            {/* Dynamic context trigger banner */}
            {triggerContext?.headline && (
              <div
                className="p-3.5 rounded-[var(--app-card-radius)] border text-xs space-y-1 bg-[var(--color-secondary)]"
                style={{ borderColor: 'var(--color-border)' }}
              >
                <div className="flex items-center space-x-1.5 text-[var(--color-card-text)] font-bold">
                  <Sparkles className="w-3.5 h-3.5 text-[var(--color-warning-fg)]" />
                  <span>{triggerContext.headline}</span>
                </div>
                <p className="text-xs text-[var(--color-card-text)]/75 leading-snug">
                  {triggerContext.subheadline}
                </p>
              </div>
            )}

            {/* Rating Stars */}
            <div className="space-y-1.5 text-center py-1">
              <label className="text-xs font-bold text-[var(--color-text-primary)] block">
                Como você avalia o app até aqui?
              </label>
              <div className="flex items-center justify-center space-x-2">
                {[1, 2, 3, 4, 5].map((star) => {
                  const isFilled = (hoverRating !== null ? hoverRating : rating) >= star;
                  return (
                    <button
                      key={star}
                      type="button"
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(null)}
                      onClick={() => setRating(star)}
                      className="p-1.5 transition active:scale-125 cursor-pointer"
                      aria-label={`${star} estrelas`}
                    >
                      <Star
                        className={`w-7 h-7 transition-colors ${
                          isFilled
                            ? 'text-[var(--color-warning-fg)] fill-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.4)]'
                            : 'text-[var(--color-text-secondary)]/40'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-[var(--color-text-secondary)]">
                {rating === 5 && 'Adorando! Prático e intuitivo ❤️'}
                {rating === 4 && 'Muito bom, com pequenos ajustes 👍'}
                {rating === 3 && 'Razoável, precisa de melhorias ⚖️'}
                {rating === 2 && 'Com dificuldades de uso ⚠️'}
                {rating === 1 && 'Insatisfeito com a experiência ❌'}
              </p>
            </div>

            {/* Feedback Category */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[var(--color-text-primary)] block">Tipo de Opinião</label>
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { id: 'elogio', label: 'Elogio', icon: ThumbsUp, color: 'text-[var(--color-success-fg)]' },
                  { id: 'melhoria', label: 'Melhoria', icon: Lightbulb, color: 'text-[var(--color-warning-fg)]' },
                  { id: 'sugestao', label: 'Sugestão', icon: Megaphone, color: 'text-[var(--color-accent-fg)]' },
                  { id: 'bug', label: 'Problema', icon: Bug, color: 'text-[var(--color-danger-fg)]' },
                ].map((item) => {
                  const isSelected = category === item.id;
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setCategory(item.id as any)}
                      className={`p-2 rounded-xl border text-xs font-bold flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
                        isSelected
                          ? 'bg-[var(--color-accent)]/20 border-[var(--color-accent)] text-[var(--color-text-primary)] shadow-xs'
                          : 'bg-[var(--color-secondary)] border-[var(--color-border)] text-[var(--color-card-text)]/75 hover:text-[var(--color-card-text)]'
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${item.color}`} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Target Feature Selection */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[var(--color-text-primary)] block">Funcionalidade Relacionada</label>
              <select
                value={targetFeature}
                onChange={(e) => setTargetFeature(e.target.value as FeedbackTargetFeature)}
                className="w-full px-3 py-2 rounded-xl bg-[var(--color-secondary)] border border-[var(--color-border)] text-xs text-[var(--color-card-text)] focus:outline-none focus:border-[var(--color-accent)] transition cursor-pointer"
              >
                {Object.entries(FEATURE_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            {/* Textarea comment */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[var(--color-text-primary)] block">
                O que você gostaria de nos dizer?
              </label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Conte com detalhes o que funcionou bem ou o que poderíamos aprimorar para facilitar seu dia a dia..."
                rows={3}
                className="w-full p-3 rounded-2xl bg-[var(--color-secondary)] border border-[var(--color-border)] text-xs text-[var(--color-card-text)] placeholder-[var(--color-card-text)]/50 focus:outline-none focus:border-[var(--color-accent)] transition resize-none"
              />
            </div>

            {/* Footer Buttons */}
            <div className="pt-2 flex items-center space-x-2">
              <button
                type="button"
                onClick={handleSnooze}
                className="flex-1 py-3 rounded-2xl bg-[var(--color-secondary)] hover:bg-[var(--color-secondary-elevated)] text-[var(--color-card-text)] font-bold text-xs border border-[var(--color-border)] transition cursor-pointer"
              >
                Lembrar Mais Tarde
              </button>
              <button
                type="submit"
                style={{
                  backgroundColor: 'var(--color-accent)',
                  color: 'var(--color-accent-text)',
                }}
                className="flex-1 py-3 rounded-2xl font-extrabold text-xs shadow-lg flex items-center justify-center space-x-1.5 transition cursor-pointer active:scale-95"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Enviar Opinião</span>
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
};
