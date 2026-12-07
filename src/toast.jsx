import { useEffect, useRef, useState } from "react";

const TOAST_EVENT = "studyque-toast";
const CONFIRM_EVENT = "studyque-confirm";

export function showToast(message, type = "info") {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent(TOAST_EVENT, {
      detail: { id: Date.now() + Math.random(), message: String(message), type },
    })
  );
}

export function showConfirm(message, options = {}) {
  if (typeof window === "undefined") return Promise.resolve(false);
  return new Promise((resolve) => {
    window.dispatchEvent(
      new CustomEvent(CONFIRM_EVENT, {
        detail: {
          message: String(message),
          confirmLabel: options.confirmLabel || "Confirm",
          cancelLabel: options.cancelLabel || "Cancel",
          danger: Boolean(options.danger),
          resolve,
        },
      })
    );
  });
}

export function ToastHost() {
  const [toast, setToast] = useState(null);
  const [confirmState, setConfirmState] = useState(null);
  const timerRef = useRef(null);

  // ROUND 138: "Upgrade your Plan" inside a limit toast is a link to
  // the Plans page. The toast lives outside App (main.jsx), so the
  // click asks App to navigate via a window event instead of calling
  // setAppView directly. The toast is dismissed so it does not linger
  // over the Plans page.
  const openPlansFromToast = () => {
    setToast(null);
    window.dispatchEvent(new CustomEvent("studyque:view-plans"));
  };

  const renderToastMessage = (message) => {
    const linkText = "Upgrade your Plan";
    const index = String(message).indexOf(linkText);
    if (index === -1) return message;
    return (
      <>
        {String(message).slice(0, index)}
        <button
          type="button"
          className="sq-toast-plans-link"
          onClick={openPlansFromToast}
        >
          {linkText}
        </button>
        {String(message).slice(index + linkText.length)}
      </>
    );
  };

  useEffect(() => {
    const onToast = (event) => {
      window.clearTimeout(timerRef.current);
      setToast(event.detail);
      timerRef.current = window.setTimeout(
        () => setToast(null),
        event.detail.type === "success" ? 3200 : 5200
      );
    };
    const onConfirm = (event) => setConfirmState(event.detail);
    window.addEventListener(TOAST_EVENT, onToast);
    window.addEventListener(CONFIRM_EVENT, onConfirm);
    return () => {
      window.clearTimeout(timerRef.current);
      window.removeEventListener(TOAST_EVENT, onToast);
      window.removeEventListener(CONFIRM_EVENT, onConfirm);
    };
  }, []);

  const answerConfirm = (value) => {
    confirmState?.resolve(value);
    setConfirmState(null);
  };

  return (
    <>
      {toast && (
        <div className="sq-toast-wrap" role="status" aria-live="polite">
          <div className={`sq-toast sq-toast-${toast.type}`}>
            <span className="sq-toast-icon" aria-hidden="true">
              {toast.type === "success" ? "✓" : "!"}
            </span>
            <span className="sq-toast-message">{renderToastMessage(toast.message)}</span>
            <button
              type="button"
              className="sq-toast-close"
              aria-label="Dismiss notification"
              onClick={() => setToast(null)}
            >
              ×
            </button>
          </div>
        </div>
      )}

      {confirmState && (
        <div className="sq-confirm-overlay" role="presentation">
          <div
            className="sq-confirm-card"
            role="alertdialog"
            aria-modal="true"
            aria-label="Confirm action"
          >
            <p>{confirmState.message}</p>
            <div className="sq-confirm-actions">
              <button
                type="button"
                className="sq-confirm-cancel"
                onClick={() => answerConfirm(false)}
              >
                {confirmState.cancelLabel}
              </button>
              <button
                type="button"
                className={
                  confirmState.danger
                    ? "sq-confirm-button sq-confirm-danger"
                    : "sq-confirm-button"
                }
                onClick={() => answerConfirm(true)}
              >
                {confirmState.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
