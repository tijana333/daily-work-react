import { useLayoutEffect, useRef } from "react";
import { X } from "lucide-react";

export default function Dialog({
  title,
  children,
  onClose,
  busy = false,
  drawer = false,
}) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    // Close before React removes the node so the browser restores focus.
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className={drawer ? "drawer" : "dialog"}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
      onClick={(event) => {
        if (event.target === ref.current && !busy) onClose();
      }}
    >
      <div className="dialog-body">
        <button
          type="button"
          className="icon-button dialog-close"
          aria-label="Close"
          onClick={onClose}
          disabled={busy}
        >
          <X />
        </button>
        {children}
      </div>
    </dialog>
  );
}
