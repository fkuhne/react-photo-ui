interface Props<T> {
    /** For screen readers, and the self-check. */
    name: string;
    value: T | null;
    options: T[];
    format: (value: T) => string;
    /** A typed value, or `null` if it isn't one. */
    parse: (text: string) => T | null;
    onChange: (value: T | null) => void;
    /** Shown in grey while the field is empty, where it would say "Any". It filters nothing. */
    hint?: string;
}
export declare function ComboField<T>({ name, value, options, format, parse, onChange, hint }: Props<T>): import("react").JSX.Element;
/** A circled ×, to clear a filter back to Any. */
export declare function ClearButton({ name, onClear }: {
    name: string;
    onClear: () => void;
}): import("react").JSX.Element;
export {};
