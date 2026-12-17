// Copied from PhotoMatch's app/src/KeysPanel.tsx at its commit 31ff2ae (plan step 5.8, record
// 0014): its layout, with each app's own keys given as `sections` and its title as `title`, in
// place of PhotoMatch's list, which stays PhotoMatch's.
// Every key the app answers to, from Help → Keyboard Shortcuts, or the ? key: in sections listed
// down the left, as Settings' are, one shown at a time; each line a short name, and a dimmer note under
// it only where the key does something more somewhere (PhotoMatch's plan step 2.83, record 0066). ↑ and ↓ move
// between the sections, as the WAI-ARIA pattern for tabs down the side has them.
import { useEffect, useState } from "react";
import { Button } from "../Button";
import { Dialog } from "../Dialog";

/** A key, or keys, as written on the keyboard; what it does; and what more it does somewhere. */
export type Key = { keys: string; what: string; note?: string };
/** A section of the keys: its id, its name in the list, a line above its keys, and its keys. */
export type KeySection = { id: string; name: string; intro?: string; keys: Key[] };

// The section last looked at, shown again the next time the keys are, while the app runs.
let lastSection: string | null = null;

export function KeysPanel({ sections, title = "Keyboard shortcuts", onClose }: { sections: KeySection[]; title?: string; onClose: () => void }) {
  const first = sections.find((s) => s.id === lastSection) ?? sections[0];
  const [section, setSection] = useState(first.id);
  const show = (id: string) => {
    lastSection = id;
    setSection(id);
  };
  // The focus on the section shown while the panel is open, so that ↑ and ↓ don't move in the
  // Folders panel too, and back where it was after.
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    document.getElementById(`keys-tab-${first.id}`)?.focus();
    return () => before?.focus?.();
    // Once, as the panel opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // ↑ and ↓ move between the sections; the app's own keys wait while the panel is open.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
      const at = Math.max(0, sections.findIndex((s) => s.id === (lastSection ?? first.id)));
      const next = sections[(at + (event.key === "ArrowDown" ? 1 : sections.length - 1)) % sections.length];
      show(next.id);
      document.getElementById(`keys-tab-${next.id}`)?.focus();
      event.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sections, first.id]);
  const shown = sections.find((s) => s.id === section) ?? sections[0];
  return (
    <Dialog className="keys-panel settings-panel shortcuts-panel pu-library" aria-label={title} onClose={() => onClose()} isKeyboardDismissDisabled>
      <div className="settings-nav" role="tablist" aria-orientation="vertical" aria-label={title}>
        <h2>{title}</h2>
        {sections.map(({ id, name }) => (
          <button
            key={id}
            id={`keys-tab-${id}`}
            className="settings-tab"
            role="tab"
            data-check={`keys-${id}`}
            aria-selected={id === shown.id}
            aria-controls="keys-section"
            tabIndex={id === shown.id ? 0 : -1}
            onClick={() => show(id)}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="settings-body" id="keys-section" role="tabpanel" aria-labelledby={`keys-tab-${shown.id}`}>
        <h3>{shown.name}</h3>
        <div className="settings-page">
          {shown.intro && <p className="keys-intro">{shown.intro}</p>}
          <dl className="keys">
            {shown.keys.map(({ keys, what, note }) => (
              <div className="keys-row" key={keys + what}>
                <dt>
                  <kbd>{keys}</kbd>
                </dt>
                <dd>
                  {what}
                  {note && <span className="keys-note">{note}</span>}
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <footer>
          <Button variant="accent" size="large" onPress={() => onClose()}>
            Close
          </Button>
        </footer>
      </div>
    </Dialog>
  );
}
