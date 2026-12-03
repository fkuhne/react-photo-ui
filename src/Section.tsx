// A panel's section that folds (plan step 4.1, record 0013): React Aria's `Disclosure`, its header a
// heading holding the trigger, a chevron that turns and the section's name, with room at its right
// for an app's own buttons; a summary under the header, shown folded or not; its panel the content.
// Drawn by `controls.css`: `.pu-section` and its parts. Open or folded, as the app holds it
// (`isExpanded`, `onExpandedChange`) or as it starts (`defaultExpanded`).
import type { ReactNode } from "react";
import { Button, Disclosure, DisclosurePanel, Heading, type DisclosureProps } from "react-aria-components";
import { Icon } from "./Icon";

export interface SectionProps extends Omit<DisclosureProps, "children" | "className" | "style"> {
  /** The section's name, in its header. */
  title: ReactNode;
  /** At the header's right, outside the trigger: an app's buttons, such as Clear. */
  extra?: ReactNode;
  /** Under the header, folded or not: a line saying what the section holds. */
  summary?: ReactNode;
  /** The heading's level, 3 by default. */
  level?: number;
  className?: string;
  children: ReactNode;
}

export function Section({ title, extra, summary, level = 3, className, children, ...props }: SectionProps) {
  return (
    <Disclosure {...props} className={["pu-section", className].filter(Boolean).join(" ")}>
      <div className="pu-section-header">
        <Heading level={level} className="pu-section-heading">
          <Button slot="trigger" className="pu-section-trigger">
            <Icon name="chevron-down" className="pu-section-chevron" />
            <span className="pu-section-title">{title}</span>
          </Button>
        </Heading>
        {extra && <div className="pu-section-extra">{extra}</div>}
      </div>
      {summary && <div className="pu-section-summary">{summary}</div>}
      <DisclosurePanel className="pu-section-panel">{children}</DisclosurePanel>
    </Disclosure>
  );
}
