// The frame of PhotoMatch's welcome, from its app/src/WelcomePanel.tsx at its commit 31ff2ae (plan
// step 5.8, record 0014): its dialog, its title, and its foot with where to open it again and the
// Close button. What it says is each app's own, as `children`: a few sections, each an h3 and a p.
// PhotoMatch shows it at the first launch, until it's closed once, and from Help → Getting Started.
import type { ReactNode } from "react";
import { Button } from "../Button";
import { Dialog } from "../Dialog";

export function WelcomePanel({ title, foot, onClose, children }: { title: string; foot: ReactNode; onClose: () => void; children: ReactNode }) {
  return (
    <Dialog className="keys-panel welcome-panel pu-library" aria-label={title} onClose={() => onClose()} isKeyboardDismissDisabled>
      <h2>{title}</h2>
      {children}
      <div className="welcome-foot">
        <span>{foot}</span>
        <Button variant="accent" size="large" data-check="welcome-start" onPress={() => onClose()}>
          Close
        </Button>
      </div>
    </Dialog>
  );
}
