export type PanelSide = "left" | "right" | "bottom";
export interface PanelButtonProps {
    /** The panel's name, as the tooltip says it: "Show Library Panel". */
    name: string;
    side: PanelSide;
    shown: boolean;
    /** The key that does the same, named in the tooltip. */
    keyName?: string;
    onToggle: () => void;
    className?: string;
    /** For an app's self-check. */
    check?: string;
}
export declare function PanelButton({ name, side, shown, keyName, onToggle, className, check }: PanelButtonProps): import("react").JSX.Element;
