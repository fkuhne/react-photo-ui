/** Runs `then` when focus comes back to the dropdown that just closed, once, within two seconds, as
 * a window behind others gets its frames late; and a couple of frames on, in case it never left. */
export declare function afterClosing(then: () => void): void;
/** Takes focus off whatever has it, so that the keys go to the photos. */
export declare function blurFocus(): void;
