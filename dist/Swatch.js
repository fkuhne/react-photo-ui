import { jsx as _jsx } from "react/jsx-runtime";
export function Swatch({ colour, name, shape = "dot", className }) {
    const classes = ["pu-swatch", shape === "square" && "pu-swatch--square", className].filter(Boolean).join(" ");
    const style = { "--pu-swatch": colour };
    return name ? _jsx("span", { className: classes, style: style, role: "img", "aria-label": name }) : _jsx("span", { className: classes, style: style, "aria-hidden": true });
}
