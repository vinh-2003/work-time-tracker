import { X, AlertTriangle } from 'lucide-react';
import { Button } from './Button';

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  isDanger?: boolean;
}

export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmText = 'Xác nhận',
  cancelText = 'Hủy',
  isDanger = false,
}: ConfirmModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm fade-in">
      <div className="w-full max-w-sm bg-card rounded-2xl shadow-xl border border-border overflow-hidden">
        <div className="p-6">
          <div className="flex items-start gap-4">
            <div className={`p-3 rounded-full shrink-0 ${isDanger ? 'bg-destructive/10 text-destructive' : 'bg-primary/10 text-primary'}`}>
              <AlertTriangle size={24} />
            </div>
            <div className="flex-1 mt-1">
              <h3 className="text-lg font-semibold text-foreground leading-none mb-2">{title}</h3>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{description}</p>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-2 p-4 bg-muted/50 border-t border-border">
          <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>
            {cancelText}
          </Button>
          <Button 
            type="button" 
            className="flex-1"
            variant={isDanger ? 'destructive' : 'default'}
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {confirmText}
          </Button>
        </div>
      </div>
    </div>
  );
}
