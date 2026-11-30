import { COLS, ROWS, CELL } from '../island/generate';

const PAD = CELL;
export const full = { x: -PAD, y: -PAD, w: COLS * CELL + PAD * 2, h: ROWS * CELL + PAD * 2 };

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);

export function getCameraTransform(here: { x: number; y: number }, zoomed: boolean): string {
  const s = zoomed ? 2 : 1;
  const cx = full.x + full.w / 2;
  const cy = full.y + full.h / 2;
  const halfW = full.w / (2 * s);
  const halfH = full.h / (2 * s);
  const camX = zoomed ? clamp(here.x, full.x + halfW, full.x + full.w - halfW) : cx;
  const camY = zoomed ? clamp(here.y, full.y + halfH, full.y + full.h - halfH) : cy;
  return `translate(${cx}px, ${cy}px) scale(${s}) translate(${-camX}px, ${-camY}px)`;
}