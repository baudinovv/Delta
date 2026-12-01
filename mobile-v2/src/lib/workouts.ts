import type { LoggedSet } from './api';
import { storage } from './storage';

/**
 * Workout sessions live on the phone: a session is a start time plus the sets logged after it.
 * Finished sessions are saved as small separate records (the secure store limits value size).
 */
export type ExStat = { n: string; s: number; r: number; v: number; t: number; pr?: boolean };
export type Workout = { id: string; start: number; end: number; sets: number; reps: number; vol: number; kcal: number; ex: ExStat[] };
export type Active = { start: number; base: string | null };

const MAX_WORKOUTS = 60;
const MET_STRENGTH = 5;
const DEFAULT_WEIGHT_KG = 70;

const tag = (token: string) => token.replace(/[^A-Za-z0-9._-]/g, '').slice(0, 12) || 'user';
const keys = (token: string) => ({
  active: `delta.ws.${tag(token)}.active`,
  index: `delta.ws.${tag(token)}.index`,
  item: (id: string) => `delta.ws.${tag(token)}.w.${id}`,
});

async function readJson<T>(key: string): Promise<T | null> {
  try {
    const raw = await storage.get(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

/** ISO instant to milliseconds; handles any number of fraction digits (the server sends micro/nanoseconds). */
export function isoMs(iso: string): number {
  const base = Date.parse(`${iso.slice(0, 19)}Z`);
  const frac = /\.(\d+)/.exec(iso);
  return base + (frac ? Math.floor(parseFloat(`0.${frac[1]}`) * 1000) : 0);
}

export const getActive = (token: string) => readJson<Active>(keys(token).active);

export async function startWorkout(token: string, todaySets: LoggedSet[]): Promise<Active> {
  // Remember the newest set already logged today (server time), so clock differences phone/server don't matter.
  let base: string | null = null;
  for (const s of todaySets) if (base === null || isoMs(s.performedAt) > isoMs(base)) base = s.performedAt;
  const a: Active = { start: Date.now(), base };
  await storage.set(keys(token).active, JSON.stringify(a));
  return a;
}

export const discardWorkout = (token: string) => storage.remove(keys(token).active);

export const sessionSets = (a: Active, todaySets: LoggedSet[]) =>
  todaySets.filter((s) => a.base === null || isoMs(s.performedAt) > isoMs(a.base));

export async function listWorkouts(token: string): Promise<Workout[]> {
  const ids = (await readJson<string[]>(keys(token).index)) ?? [];
  const items = await Promise.all(ids.map((id) => readJson<Workout>(keys(token).item(id))));
  return items.filter((w): w is Workout => w !== null).sort((a, b) => b.end - a.end);
}

export const getWorkout = (token: string, id: string) => readJson<Workout>(keys(token).item(id));

export async function finishWorkout(
  token: string,
  a: Active,
  sets: LoggedSet[],
  weightKg?: number | null,
): Promise<Workout> {
  const end = Date.now();
  const history = await listWorkouts(token);
  const best = new Map<string, number>();
  for (const w of history) for (const e of w.ex) best.set(e.n.toLowerCase(), Math.max(best.get(e.n.toLowerCase()) ?? 0, e.t));

  const byEx = new Map<string, ExStat>();
  for (const s of sets) {
    const key = s.exercise.toLowerCase();
    const e = byEx.get(key) ?? { n: s.exercise.slice(0, 40), s: 0, r: 0, v: 0, t: 0 };
    e.s += 1;
    e.r += s.reps;
    e.v += s.weightKg * s.reps;
    e.t = Math.max(e.t, s.weightKg);
    byEx.set(key, e);
  }
  const ex = [...byEx.entries()]
    .map(([key, e]) => ({ ...e, v: Math.round(e.v), pr: best.has(key) && e.t > (best.get(key) ?? 0) ? true : undefined }))
    .sort((x, y) => y.v - x.v)
    .slice(0, 10);

  const hours = Math.max(0, end - a.start) / 3_600_000;
  const workout: Workout = {
    id: end.toString(36),
    start: a.start,
    end,
    sets: sets.length,
    reps: sets.reduce((n, s) => n + s.reps, 0),
    vol: Math.round(sets.reduce((n, s) => n + s.weightKg * s.reps, 0)),
    kcal: Math.round(MET_STRENGTH * (weightKg || DEFAULT_WEIGHT_KG) * hours),
    ex,
  };

  const k = keys(token);
  const ids = [workout.id, ...history.map((w) => w.id)];
  await storage.set(k.item(workout.id), JSON.stringify(workout));
  await storage.set(k.index, JSON.stringify(ids.slice(0, MAX_WORKOUTS)));
  for (const old of ids.slice(MAX_WORKOUTS)) await storage.remove(k.item(old));
  await storage.remove(k.active);
  return workout;
}

export function workoutStats(ws: Workout[]) {
  const monday = new Date();
  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  const totalSec = ws.reduce((n, w) => n + (w.end - w.start) / 1000, 0);
  return {
    total: ws.length,
    week: ws.filter((w) => w.end >= monday.getTime()).length,
    totalSec,
    avgSec: ws.length ? totalSec / ws.length : 0,
    totalVol: ws.reduce((n, w) => n + w.vol, 0),
  };
}

/** 83 -> "01:23", 3725 -> "1:02:05" */
export function clock(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const p = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${p(m)}:${p(s)}` : `${p(m)}:${p(s)}`;
}

/** Seconds -> "1 h 05 min" / "42 min" using the translated unit labels. */
export function hm(sec: number, h: string, min: string): string {
  const mins = Math.max(1, Math.round(sec / 60));
  const hh = Math.floor(mins / 60);
  return hh > 0 ? `${hh} ${h} ${String(mins % 60).padStart(2, '0')} ${min}` : `${mins} ${min}`;
}
