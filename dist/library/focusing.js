// From PhotoMatch's app/src/focusing.ts at its commit 342e5af, unchanged but for its imports (plan step 5.1,
// record 0014). The plan steps named below are PhotoMatch's.
// Where the keys go after a dropdown of the design system's closes (plan step 2.88). React Aria's
// overlays always give focus back to the button that opened them (its Overlay's `restoreFocus`,
// 1.22.1), a frame or more after the list closes, once its exit animation is known. So PhotoMatch
// acts when that focus comes back: the keys go back to the photos, or to a field, rather than
// staying on the button.
/** Runs `then` when focus comes back to the dropdown that just closed, once, within two seconds, as
 * a window behind others gets its frames late; and a couple of frames on, in case it never left. */
export function afterClosing(then) {
    const stop = () => document.removeEventListener("focusin", back);
    const back = (event) => {
        if (event.target instanceof Element && event.target.closest(".pu-select")) {
            stop();
            then();
        }
    };
    document.addEventListener("focusin", back);
    setTimeout(stop, 2000);
    requestAnimationFrame(() => requestAnimationFrame(() => {
        if (document.activeElement?.closest(".pu-select"))
            then();
    }));
}
/** Takes focus off whatever has it, so that the keys go to the photos. */
export function blurFocus() {
    const focused = document.activeElement;
    if (focused instanceof HTMLElement)
        focused.blur();
}
