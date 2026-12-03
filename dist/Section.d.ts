import type { ReactNode } from "react";
import { type DisclosureProps } from "react-aria-components";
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
export declare function Section({ title, extra, summary, level, className, children, ...props }: SectionProps): import("react").JSX.Element;
