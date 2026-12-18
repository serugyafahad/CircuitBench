import type { Transfer } from "./bode";
import { bodeFactors, contribution, roots, type BodeFactor, type Complex } from "./bode-asymptotes";

export const MIN_OMEGA = 0.01;
export const MAX_OMEGA = 10000;
export const numberText = (n: number) => Number(n.toPrecision(5)).toString();
export type Analysis = Transfer & { factors: BodeFactor[]; method: string };
export type ResponsePoint = { omega: number; magnitude: number | null; phase: number | null };

export function polynomialText(poly: number[]): string {
  return poly.map((value, power) => ({ value, power })).filter(term => term.value !== 0).reverse()
    .map(({ value, power }, i) => `${value < 0 ? "−" : i ? "+" : ""}${Math.abs(value) === 1 && power ? "" : Math.abs(value).toString()}${power ? power === 1 ? "s" : `s^${power}` : ""}`).join(" ") || "0";
}

export function expressionText(transfer: Transfer): string {
  return `(${polynomialText(transfer.numerator)})/(${polynomialText(transfer.denominator)})`;
}

function evaluate(poly: number[], omega: number) {
  let re = 0, im = 0;
  for (let i = poly.length - 1; i >= 0; i--) [re, im] = [poly[i] - im * omega, re * omega];
  return Math.hypot(re, im);
}

export function exactAt(result: Analysis, omega: number): ResponsePoint {
  const numerator = evaluate(result.numerator, omega);
  const denominator = evaluate(result.denominator, omega);
  if (!numerator || !denominator || !Number.isFinite(numerator / denominator)) return { omega, magnitude: null, phase: null };
  const phase = result.factors.reduce((total, factor) => {
    if (factor.kind === "gain") return total + (factor.sense < 0 ? 180 : 0);
    if (factor.kind === "origin") return total + 90 * factor.order;
    const ratio = omega / factor.corner;
    const angle = factor.kind === "real"
      ? Math.atan(factor.sense * ratio)
      : Math.atan2(2 * (factor.damping ?? factor.sense) * ratio, 1 - ratio * ratio);
    return total + factor.order * angle * 180 / Math.PI;
  }, 0);
  return { omega, magnitude: 20 * (Math.log10(numerator) - Math.log10(denominator)), phase };
}

export function exactSamples(result: Analysis): ResponsePoint[] {
  const frequencies = Array.from({ length: 901 }, (_, i) => MIN_OMEGA * (MAX_OMEGA / MIN_OMEGA) ** (i / 900));
  for (const factor of result.factors) {
    if (factor.kind === "gain" || factor.kind === "origin") continue;
    frequencies.push(factor.corner);
    if (factor.kind === "pair" && factor.damping && Math.abs(factor.damping) < Math.SQRT1_2) {
      frequencies.push(factor.corner * Math.sqrt(1 - 2 * factor.damping ** 2));
    }
  }
  return [...new Set(frequencies.filter(w => w >= MIN_OMEGA && w <= MAX_OMEGA))].sort((a,b) => a-b).map(w => exactAt(result,w));
}

export function totalAt(result: Analysis, field: "magnitude" | "phase", omega: number) {
  return result.factors.reduce((sum, factor) => sum + contribution(factor, field, omega), 0);
}

export function factorName(factor: BodeFactor) {
  if (factor.kind === "gain") return `Constant gain (${numberText(factor.gainDb!)} dB)`;
  if (factor.kind === "origin") return `${Math.abs(factor.order)} ${factor.order > 0 ? "zero" : "pole"} at origin`;
  return `${Math.abs(factor.order)} ${factor.kind === "pair" ? "conjugate pair" : factor.order > 0 ? "zero" : "pole"}${factor.kind === "pair" ? factor.order > 0 ? " of zeros" : " of poles" : ""} at ${numberText(factor.corner)} rad/s`;
}

export function slopeTable(result: Analysis) {
  const events = new Map<number, number>();
  let initial = 0;
  for (const factor of result.factors) {
    if (factor.kind === "gain") continue;
    const change = 20 * factor.order * (factor.kind === "pair" ? 2 : 1);
    if (factor.kind === "origin") initial += change;
    else {
      const corner = Number(factor.corner.toPrecision(8));
      events.set(corner, (events.get(corner) ?? 0) + change);
    }
  }
  const ordered = [...events].sort((a,b) => a[0]-b[0]);
  let slope = initial;
  const rows = [{ from: 0, to: ordered[0]?.[0] ?? Infinity, slope, change: 0 }];
  ordered.forEach(([corner, change], index) => {
    slope += change;
    rows.push({ from: corner, to: ordered[index+1]?.[0] ?? Infinity, slope, change });
  });
  return rows;
}

export function polynomialRoots(poly: number[]): Complex[] {
  const originCount = poly.findIndex(value => value !== 0);
  if (originCount < 0) return [];
  return [...Array.from({length:originCount},()=>({re:0,im:0})), ...roots(poly.slice(originCount))];
}

export function poleZeroData(result: Transfer) {
  const zeros = polynomialRoots(result.numerator);
  const poles = polynomialRoots(result.denominator);
  const remainingZeros = [...zeros];
  const uncancelled = poles.filter(pole => {
    const index = remainingZeros.findIndex(zero => Math.hypot(zero.re-pole.re,zero.im-pole.im) <= 1e-7 * Math.max(1,Math.hypot(pole.re,pole.im)));
    if (index < 0) return true;
    remainingZeros.splice(index,1);
    return false;
  });
  let status = "BIBO stable · all uncancelled poles are in the left half-plane.";
  if (result.numerator.length > result.denominator.length) status = "Improper transfer function · ideal differentiation can produce unbounded high-frequency gain.";
  else if (uncancelled.some(pole => pole.re > 1e-8 * Math.max(1,Math.hypot(pole.re,pole.im)))) status = "Unstable · an uncancelled pole lies in the right half-plane.";
  else if (uncancelled.some(pole => Math.abs(pole.re) <= 1e-8 * Math.max(1,Math.hypot(pole.re,pole.im)))) status = "Not BIBO stable · an uncancelled pole lies on the imaginary axis.";
  return { zeros, poles, status, cancellations: poles.length - uncancelled.length };
}

export function analyze(transfer: Transfer, method = "Direct entry"): Analysis {
  return { ...transfer, method, factors: bodeFactors(transfer) };
}
