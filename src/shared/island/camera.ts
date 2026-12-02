import { COLS, ROWS, CELL } from '../island/generate';

const PAD = 40;
export const full = { x: -PAD, y: -PAD, w: COLS * CELL + PAD * 2, h: ROWS * CELL + PAD * 2 };

export function getCameraTransform(here: { x: number; y: number }, zoomed: boolean): string {
  const s = zoomed ? 2.5 : 1;
  const cx = full.x + full.w / 2;
  const cy = full.y + full.h / 2;
  const camX = zoomed ? here.x : full.x + full.w / 2;
  const camY = zoomed ? here.y : full.y + full.h / 2;
  return `translate(${cx}px, ${cy}px) scale(${s}) translate(${-camX}px, ${-camY}px)`;
}