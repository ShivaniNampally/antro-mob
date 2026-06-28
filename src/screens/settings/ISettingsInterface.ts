export interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  onConfirm: () => void;
  confirmLabel: string;
  cancelLabel: string;
}
