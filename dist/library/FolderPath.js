import { jsx as _jsx } from "react/jsx-runtime";
// Copied from PhotoMatch's app/src/FolderPath.tsx at its commit 31ff2ae, unchanged (plan step 5.6,
// record 0014).
// The open folder at the foot of the window (plan step 2.39): as much of its path's end as fits,
// cut at a folder's edge with "…" where it starts, since the end says which folder it is. The
// whole path shows on hover.
import { useLayoutEffect, useRef, useState } from "react";
export function FolderPath({ path }) {
    const separator = path.includes("\\") && !path.includes("/") ? "\\" : "/";
    const parts = path.split(separator);
    /** The first part shown; 0 shows the whole path. */
    const [from, setFrom] = useState(0);
    /** Counts the footer's changes of width, each a reason to measure again. */
    const [resized, setResized] = useState(0);
    const ref = useRef(null);
    const shown = from === 0 ? path : `…${separator}${parts.slice(from).join(separator)}`;
    // Each render that overflows drops one more folder from the start, before the screen is drawn,
    // down to the folder's own name; a name too long for even that ends in "…", as CSS cuts it.
    useLayoutEffect(() => {
        const element = ref.current;
        if (element && element.scrollWidth > element.clientWidth && from < parts.length - 1)
            setFrom(from + 1);
    });
    // A wider or narrower footer starts again from the whole path, and measures it again.
    useLayoutEffect(() => {
        const element = ref.current;
        if (!element)
            return;
        let width = element.clientWidth;
        const observer = new ResizeObserver(() => {
            if (element.clientWidth !== width) {
                width = element.clientWidth;
                setFrom(0);
                setResized((n) => n + 1);
            }
        });
        observer.observe(element);
        return () => observer.disconnect();
    }, []);
    useLayoutEffect(() => setFrom(0), [path]);
    return (_jsx("span", { ref: ref, className: "folder-path", title: path, "data-check": "folder-path", "data-resized": resized, children: shown }));
}
