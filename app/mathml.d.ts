import type { ClassAttributes, HTMLAttributes } from "react";

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      math: HTMLAttributes<MathMLElement> & { display?: "block" | "inline" };
      mfrac: HTMLAttributes<MathMLElement>;
      mi: HTMLAttributes<MathMLElement>;
      mn: HTMLAttributes<MathMLElement>;
      mo: HTMLAttributes<MathMLElement>;
      mrow: HTMLAttributes<MathMLElement> & ClassAttributes<MathMLElement>;
      msub: HTMLAttributes<MathMLElement>;
      msup: HTMLAttributes<MathMLElement>;
    }
  }
}
