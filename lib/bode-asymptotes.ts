import type { Transfer } from "./bode";

export type Complex = { re: number; im: number };
const zero: Complex = { re: 0, im: 0 };
const magnitude = ({ re, im }: Complex) => Math.hypot(re, im);
const add = (a: Complex, b: Complex) => ({ re: a.re + b.re, im: a.im + b.im });
const subtract = (a: Complex, b: Complex) => ({ re: a.re - b.re, im: a.im - b.im });
const scale = (a: Complex, n: number) => ({ re: a.re * n, im: a.im * n });
const multiply = (a: Complex, b: Complex) => ({ re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re });
const divide = (a: Complex, b: Complex) => {
  const size = magnitude(b);
  const { re, im } = scale(b, 1 / size);
  return { re: (a.re * re + a.im * im) / size, im: (a.im * re - a.re * im) / size };
};

function squareRoot(value: Complex): Complex {
  const radius = magnitude(value);
  if (radius === 0) return zero;
  const main = Math.sqrt((radius + Math.abs(value.re)) / 2);
  return value.re >= 0
    ? { re: main, im: value.im / (2 * main) }
    : { re: Math.abs(value.im) / (2 * main), im: value.im < 0 ? -main : main };
}

function laguerre(poly: Complex[], initial: Complex): Complex {
  const order = poly.length - 1;
  let x = initial;
  for (let i = 1; i <= 160; i++) {
    let value = poly[order];
    let slope = zero;
    let curvature = zero;
    let bound = magnitude(value);
    for (let k = order - 1; k >= 0; k--) {
      curvature = add(multiply(x, curvature), slope);
      slope = add(multiply(x, slope), value);
      value = add(multiply(x, value), poly[k]);
      bound = magnitude(value) + magnitude(x) * bound;
    }
    if (!Number.isFinite(bound)) break;
    if (magnitude(value) <= 2e-15 * bound) return x;
    const g = divide(slope, value);
    const gSquared = multiply(g, g);
    const h = subtract(gSquared, scale(divide(curvature, value), 2));
    const radical = squareRoot(scale(subtract(scale(h, order), gSquared), order - 1));
    const plus = add(g, radical);
    const minus = subtract(g, radical);
    const divisor = magnitude(plus) > magnitude(minus) ? plus : minus;
    const delta = magnitude(divisor) > 0
      ? divide({ re: order, im: 0 }, divisor)
      : scale({ re: Math.cos(i), im: Math.sin(i) }, 1 + magnitude(x));
    const next = subtract(x, scale(delta, i % 12 === 0 ? 0.5 : 1));
    if (next.re === x.re && next.im === x.im) return x;
    x = next;
  }
  throw new Error("Could not reliably separate the poles and zeros. Try a lower-order model or rescale its coefficients.");
}

export function roots(coefficients: number[]): Complex[] {
  if (coefficients.length <= 1) return [];
  const size = Math.max(...coefficients.map(Math.abs));
  const original = coefficients.map(re => ({ re: re / size, im: 0 }));
  let poly = original;
  const found = [];
  while (poly.length > 1) {
    const root = laguerre(poly, zero);
    const reduced = Array<Complex>(poly.length - 1);
    reduced[reduced.length - 1] = poly[poly.length - 1];
    for (let i = reduced.length - 2; i >= 0; i--) reduced[i] = add(poly[i + 1], multiply(root, reduced[i + 1]));
    found.push(root);
    poly = reduced;
  }
  return found.map(root => laguerre(original, root));
}

type Factor = {
  kind: "gain" | "origin" | "real" | "pair";
  order: number;
  corner: number;
  sense: number;
  gainDb?: number;
  damping?: number;
};

function finiteFactors(coefficients: number[], sign: number): Factor[] {
  const pending = roots(coefficients).sort((a, b) => magnitude(a) - magnitude(b));
  const factors: Factor[] = [];
  while (pending.length) {
    const root = pending.shift()!;
    let corner = magnitude(root);
    const real = Math.abs(root.im) <= corner * 1e-5;
    if (!real) {
      const conjugate = { re: root.re, im: -root.im };
      const match = pending.findIndex(candidate => magnitude(subtract(candidate, conjugate)) <= corner * 1e-4);
      if (match < 0) throw new Error("Could not reliably pair the complex roots.");
      const partner = pending.splice(match, 1)[0];
      corner = (corner + magnitude(partner)) / 2;
    }
    if (!(corner > 0 && Number.isFinite(corner))) throw new Error("A pole or zero is outside the supported numeric range.");
    const sense = root.re > 0 ? -1 : 1;
    const kind = real ? "real" : "pair";
    const damping = -root.re / corner;
    const prior = factors.find(factor => factor.kind === kind && factor.sense === sense
      && Math.abs(factor.corner / corner - 1) <= 1e-5
      && Math.abs((factor.damping ?? 0) - damping) <= 1e-5);
    if (prior) {
      prior.corner = (prior.corner * prior.order + corner) / (prior.order + 1);
      prior.order += 1;
    } else {
      factors.push({ kind, order: 1, corner, sense, damping });
    }
  }
  return factors.map(factor => ({ ...factor, order: factor.order * sign }));
}

export function bodeFactors({ numerator, denominator }: Transfer): Factor[] {
  const nOrigin = numerator.findIndex(value => value !== 0);
  const dOrigin = denominator.findIndex(value => value !== 0);
  if (nOrigin < 0) throw new Error("H(s) is zero. Its magnitude is −∞ dB and its phase is undefined.");
  if (dOrigin < 0) throw new Error("The denominator must be nonzero.");
  const gainDb = 20 * (Math.log10(Math.abs(numerator[nOrigin])) - Math.log10(Math.abs(denominator[dOrigin])));
  const sign = Math.sign(numerator[nOrigin]) * Math.sign(denominator[dOrigin]);
  const factors: Factor[] = [{ kind: "gain", order: 0, corner: 1, sense: sign, gainDb }];
  if (nOrigin !== dOrigin) factors.push({ kind: "origin", order: nOrigin - dOrigin, corner: 1, sense: 1 });
  const zeros = finiteFactors(numerator.slice(nOrigin), 1);
  const poles = finiteFactors(denominator.slice(dOrigin), -1);
  return [...factors, ...zeros, ...poles];
}

export type BodeFactor = ReturnType<typeof bodeFactors>[number];
export type BodeField = "magnitude" | "phase";

export function contribution(factor: BodeFactor, field: BodeField, omega: number): number {
  if (factor.kind === "gain") return field === "magnitude" ? factor.gainDb! : factor.sense < 0 ? 180 : 0;
  if (factor.kind === "origin") return field === "magnitude" ? 20 * factor.order * Math.log10(omega) : 90 * factor.order;
  const order = factor.order * (factor.kind === "pair" ? 2 : 1);
  const logRatio = Math.log10(omega) - Math.log10(factor.corner);
  if (field === "magnitude") return 20 * order * Math.max(0, logRatio);
  return order * factor.sense * 45 * Math.min(2, Math.max(0, logRatio + 1));
}

export function corners(factor: BodeFactor, field: BodeField): number[] {
  if (factor.kind === "gain" || factor.kind === "origin") return [];
  if (field === "magnitude") return [factor.corner];
  return [factor.corner / 10, factor.corner * 10];
}
