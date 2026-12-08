import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { BaseModal } from './BaseModal';

export interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Confirmação reutilizável para ações que não podem ser desfeitas. */
export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  title,
  message,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  destructive = false,
  onConfirm,
  onCancel,
}) => (
  <BaseModal
    isOpen={isOpen}
    onClose={onCancel}
    title={title}
    headerIcon={destructive ? <AlertTriangle className="w-5 h-5" style={{ color: 'var(--color-danger)' }} /> : undefined}
    maxWidthClassName="max-w-[360px]"
    footer={
      <div className="flex gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 min-h-[48px] rounded-xl border font-semibold text-sm active:scale-95 transition cursor-pointer"
          style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="flex-1 min-h-[48px] rounded-xl font-bold text-sm active:scale-95 transition cursor-pointer"
          style={
            destructive
              ? { backgroundColor: 'var(--color-danger)', color: '#ffffff' }
              : { backgroundColor: 'var(--color-accent)', color: 'var(--color-accent-text)' }
          }
        >
          {confirmLabel}
        </button>
      </div>
    }
  >
    <div className="text-sm leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
      {message}
    </div>
  </BaseModal>
);

/** Pedido de confirmação guardado em estado pelo componente que exibe o diálogo. */
export interface ConfirmRequest {
  title: string;
  message: React.ReactNode;
  confirmLabel: string;
  onConfirm: () => void;
}

/** Renderiza o ConfirmDialog a partir de um ConfirmRequest (ou nada). */
export const ConfirmFromRequest: React.FC<{
  request: ConfirmRequest | null;
  onClose: () => void;
}> = ({ request, onClose }) => (
  <ConfirmDialog
    isOpen={!!request}
    title={request?.title ?? ''}
    message={request?.message ?? ''}
    confirmLabel={request?.confirmLabel}
    destructive
    onCancel={onClose}
    onConfirm={() => {
      request?.onConfirm();
      onClose();
    }}
  />
);
