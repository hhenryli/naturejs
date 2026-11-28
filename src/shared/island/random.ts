export function hashDate(date: string) {

  const OFFSET_BASIS = 2166136261;
  const FNV_PRIME = 16777619;
  let hash = OFFSET_BASIS;

  for (let i = 0; i < date.length; i++) {
    const charCode = date.charCodeAt(i);
    hash = Math.imul(hash ^ charCode, FNV_PRIME);
  }

  return hash >>> 0;
}

export function mulberry32(a: number) {

  return function() {
    let t = a += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  }

}

export function randInt(rng: () => number, min: number, max: number) {
  return Math.floor(rng() * (max - min + 1)) + min;
}

export function pick<T>(rng: () => number, array: T[]): T {
  if (array.length === 0) {
      throw new Error("Cannot pick from an empty array");
  }
  return array[Math.floor(rng() * array.length)]!;
}

export function shuffle<T>(rng: () => number, array: T[]): T[] {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const randomIndex = randInt(rng, 0, i);

    const temp = copy[randomIndex];
    copy[randomIndex] = copy[i]!;
    copy[i] = temp!;
  }

  return copy;
}