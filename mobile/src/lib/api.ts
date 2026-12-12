import * as SecureStore from 'expo-secure-store';

/** Adresa serverului. Prima încercată e domeniul, apoi tunelul RunPod. */
export const API_URLS = ['https://peach-please.ro', 'https://p91v0q251aw77z-8000.proxy.runpod.net'];
export const EVENT = 'hackstage';

let base = API_URLS[0];
let resolving: Promise<string> | null = null;

async function ping(url: string): Promise<boolean> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 4000);
  try {
    const r = await fetch(`${url}/api/lineup`, { signal: ctrl.signal });
    return r.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

/** Alege prima adresă care răspunde (o singură dată pe pornire). */
export function apiBase(): Promise<string> {
  if (!resolving) {
    resolving = (async () => {
      for (const u of API_URLS) {
        if (await ping(u)) {
          base = u;
          return u;
        }
      }
      resolving = null; // reîncearcă data viitoare
      return base;
    })();
  }
  return resolving;
}

export function currentBase() {
  return base;
}

/** URL absolut pentru căile relative primite de la server (/files/...). */
export function abs(path?: string | null) {
  if (!path) return '';
  return path.startsWith('http') ? path : `${base}${path}`;
}

// ------------------------------------------------------------------ sesiune

export type Session = { token: string; user_id: string; fan_number: number; name: string; can_search: boolean };
const KEY = 'pp_session';
const JOB_KEY = 'pp_job';

export async function getSession(): Promise<Session | null> {
  const raw = await SecureStore.getItemAsync(KEY);
  return raw ? (JSON.parse(raw) as Session) : null;
}
export async function setSession(s: Session) {
  await SecureStore.setItemAsync(KEY, JSON.stringify(s));
}
export async function clearSession() {
  await SecureStore.deleteItemAsync(KEY);
  await SecureStore.deleteItemAsync(JOB_KEY);
}
export async function getJobId() {
  return SecureStore.getItemAsync(JOB_KEY);
}
export async function setJobId(id: string | null) {
  if (id) await SecureStore.setItemAsync(JOB_KEY, id);
  else await SecureStore.deleteItemAsync(JOB_KEY);
}

// ------------------------------------------------------------------ cereri

export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message);
  }
}

async function parseError(r: Response): Promise<ApiError> {
  try {
    const j = await r.json();
    return new ApiError(r.status, j.error ?? 'server_error', j.message ?? `Eroare ${r.status}`);
  } catch {
    return new ApiError(r.status, 'server_error', `Serverul a răspuns ${r.status}`);
  }
}

export async function api<T = any>(path: string, init: RequestInit = {}, token?: string | null): Promise<T> {
  const b = await apiBase();
  const headers: Record<string, string> = { ...(init.headers as Record<string, string>) };
  if (token) headers.Authorization = `Bearer ${token}`;
  let r: Response;
  try {
    r = await fetch(`${b}${path}`, { ...init, headers });
  } catch {
    throw new ApiError(0, 'network', 'Nu ajung la server. Verifică internetul.');
  }
  if (!r.ok) throw await parseError(r);
  if (r.status === 204) return undefined as T;
  const text = await r.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

// ------------------------------------------------------------------ tipuri din contract

export type Slot = { slot: string; stage: string; start: string; end: string; song?: string };
export type Live = { energy: number; phones: number; peak: { t: string; slot: string } | null; push: { text: string; t: string } | null };
export type Moment = {
  media_id: string; taken_at: string; time_source?: string; slot?: string; stage?: string;
  by_me?: boolean; source?: string; thumb_url?: string;
};
export type Clip = {
  status: 'queued' | 'working' | 'done' | 'no_match' | 'error';
  progress?: number; pending_media?: number; song?: string;
  video_url?: string; poster_url?: string;
  end_card?: { label?: string; fan_number?: number; stats?: string[] };
  moments?: Moment[]; message?: string;
};

/** ISO 8601 cu fusul orar local, de ex. 2026-12-12T18:00:00+02:00 */
export function isoLocal(ms: number) {
  const d = new Date(ms);
  const pad = (n: number) => String(Math.floor(Math.abs(n))).padStart(2, '0');
  const off = -d.getTimezoneOffset();
  const sign = off >= 0 ? '+' : '-';
  return (
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}` +
    `${sign}${pad(off / 60)}:${pad(off % 60)}`
  );
}

export function hhmm(iso: string) {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}
