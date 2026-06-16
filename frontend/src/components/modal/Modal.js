import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  footer,
  maxWidth = 'max-w-lg',
}) {
  const dialogRef = useRef(null);
  const previouslyFocusedElementRef = useRef(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    previouslyFocusedElementRef.current = document.activeElement;

    const focusDialog = () => {
      const focusableSelector = [
        'button:not([disabled])',
        '[href]',
        'input:not([disabled])',
        'select:not([disabled])',
        'textarea:not([disabled])',
        '[tabindex]:not([tabindex="-1"])',
      ].join(',');
      const focusableElements = dialogRef.current
        ? Array.from(dialogRef.current.querySelectorAll(focusableSelector)).filter((element) =>
            typeof element.focus === 'function'
          )
        : [];

      if (focusableElements.length > 0) {
        focusableElements[0].focus();
        return;
      }

      dialogRef.current?.focus();
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onCloseRef.current?.();
      }

      if (event.key !== 'Tab' || !dialogRef.current) {
        return;
      }

      const focusableSelector = [
        'button:not([disabled])',
        '[href]',
        'input:not([disabled])',
        'select:not([disabled])',
        'textarea:not([disabled])',
        '[tabindex]:not([tabindex="-1"])',
      ].join(',');
      const focusableElements = Array.from(dialogRef.current.querySelectorAll(focusableSelector)).filter(
        (element) => typeof element.focus === 'function'
      );

      if (focusableElements.length === 0) {
        event.preventDefault();
        dialogRef.current.focus();
        return;
      }

      const firstFocusable = focusableElements[0];
      const lastFocusable = focusableElements[focusableElements.length - 1];

      if (event.shiftKey && document.activeElement === firstFocusable) {
        event.preventDefault();
        lastFocusable.focus();
        return;
      }

      if (!event.shiftKey && document.activeElement === lastFocusable) {
        event.preventDefault();
        firstFocusable.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(focusDialog, 0);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';

      const previouslyFocusedElement = previouslyFocusedElementRef.current;
      if (previouslyFocusedElement && typeof previouslyFocusedElement.focus === 'function') {
        previouslyFocusedElement.focus();
      }
    };
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 px-3 py-4 sm:px-4 sm:py-6 sm:items-center transition-all duration-200"
      onClick={onClose}
      role="presentation"
    >
      <div
        className={`surface-card w-full ${maxWidth} max-h-[calc(100dvh-3rem)] sm:max-h-[calc(100dvh-4rem)] animate-fadeUp flex flex-col rounded-2xl sm:rounded-3xl shadow-2xl sm:p-8 p-6 gap-6 overflow-hidden`}
        ref={dialogRef}
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? 'modal-title' : undefined}
        aria-describedby={description ? 'modal-description' : undefined}
      >
        <div className="overflow-y-auto overscroll-contain flex-1 flex flex-col gap-4">
          {title ? (
            <h2 id="modal-title" className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
              {title}
            </h2>
          ) : null}
          {description ? (
            <p id="modal-description" className="text-base sm:text-lg leading-relaxed text-gray-600">
              {description}
            </p>
          ) : null}
          {children && (
            <div className="flex flex-col gap-3 sm:gap-4">
              {children}
            </div>
          )}
        </div>
        {footer && (
          <div className="flex-shrink-0 border-t border-gray-200 pt-4 sm:pt-6">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}

export default Modal;
