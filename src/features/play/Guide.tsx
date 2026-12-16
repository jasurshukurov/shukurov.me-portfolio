import { useLayoutEffect, useRef } from "react";
import { FiArrowUpRight, FiX } from "react-icons/fi";
import { tricks } from "./shortcuts";
import "./guide.css";

export default function Guide({ onClose }: { onClose: () => void }) {
  const modal = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const el = modal.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      className="guide"
      ref={modal}
      aria-labelledby="guide-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div>
        <button type="button" className="icon" onClick={onClose} aria-label="Close shortcuts">
          <FiX />
        </button>
        <h2 id="guide-title">Shortcuts</h2>
        <dl>
          <div>
            <dt>
              <kbd>/</kbd>
            </dt>
            <dd>Focus search on Home or Projects</dd>
          </div>
          <div>
            <dt>
              <kbd>←</kbd> <kbd>→</kbd>
            </dt>
            <dd>Browse a project or its screenshots</dd>
          </div>
          <div>
            <dt>
              <kbd>Esc</kbd>
            </dt>
            <dd>Close the current view</dd>
          </div>
          <div>
            <dt>
              <kbd>?</kbd>
            </dt>
            <dd>Open these shortcuts</dd>
          </div>
        </dl>
        <h3>Secret searches</h3>
        <p>Try a phrase on the homepage, or pick one here.</p>
        <ul>
          {tricks.map((trick) => (
            <li key={trick.key}>
              <a href={"/?egg=" + trick.key}>
                <b>{trick.label}</b>
                <span>{trick.hint}</span>
                <FiArrowUpRight aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  );
}
