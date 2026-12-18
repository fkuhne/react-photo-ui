// A colour's swatch (plan step 3.2, record 0015): a dot, or a small square, of any CSS colour, a
// token's variable too. Beside a name that says the colour, as the colour mixer's "Red", it's hidden
// from screen readers; alone, `name` names it. Not React Aria's ColorSwatch, which parses its colour
// from a string, so takes no variable, and names the colour itself.
import type { CSSProperties } from "react";

export interface SwatchProps {
  /** Any CSS colour, such as "#e5484d" or "var(--pu-color-label-red)". */
  colour: string;
  /** Its name, when nothing beside it says the colour. */
  name?: string;
  /** A dot, by default, or a small square, as PhotoMatch's focus colours. */
  shape?: "dot" | "square";
  className?: string;
}

export function Swatch({ colour, name, shape = "dot", className }: SwatchProps) {
  const classes = ["pu-swatch", shape === "square" && "pu-swatch--square", className].filter(Boolean).join(" ");
  const style = { "--pu-swatch": colour } as CSSProperties;
  return name ? <span className={classes} style={style} role="img" aria-label={name} /> : <span className={classes} style={style} aria-hidden />;
}
