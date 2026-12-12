import * as FileSystem from 'expo-file-system/legacy';
import * as SecureStore from 'expo-secure-store';

/**
 * Adresele serverului, în ordinea preferinței: domeniul, apoi tunelul RunPod.
 * Orice eroare de rețea (DNS, TLS, timp expirat) trece automat la următoarea.
 */
export const API_URLS = ['https://peach-please.ro', 'https://p91v0q251aw77z-8000.proxy.runpod.net'];
export const EVENT = 'hackstage';

export function serverName(url: string) {
  return url.includes('peach-please.ro') ? 'peach-please.ro' : 'RunPod (rezervă)';
}

// ------------------------------------------------------------------ jurnal de diagnostic
// Ultimele rânduri ajung în Documents/diag.log (se poate citi cu `devicectl device copy from`).

const LOG_FILE = `${FileSystem.documentDirectory}diag.log`;
const logBuf: string[] = [];
let logTimer: ReturnType<typeof setTimeout> | undefined;
export function diag(line: string) {
  logBuf.push(`${new Date().toISOString()} ${line}`);
  if (logBuf.length > 300) logBuf.splice(0, logBuf.length - 300);
  clearTimeout(logTimer);
  logTimer = setTimeout(() => {
    FileSystem.writeAsStringAsync(LOG_FILE, logBuf.join('\n') + '\n').catch(() => {});
  }, 400);
}

/** Traduce eroarea de rețea din iOS (NSError) într-un motiv scurt, pe românește. */
export function netReason(raw?: string | null): string {
  const m = (raw ?? '').toLowerCase();
  if (m.includes('hostname could not be found') || m.includes('-1003') || m.includes('server could not be found'))
    return 'domeniul nu se găsește (DNS)';
  if (m.includes('timed out') || m.includes('timeout') || m.includes('-1001')) return 'serverul n-a răspuns la timp';
  if (m.includes('offline') || m.includes('not connected') || m.includes('-1009')) return 'telefonul nu are internet';
  if (m.includes('secure connection') || m.includes('ssl') || m.includes('certificate') || m.includes('tls') || m.includes('-120'))
    return 'conexiunea securizată a eșuat (TLS)';
  if (m.includes('connection was lost') || m.includes('-1005')) return 'conexiunea s-a întrerupt';
  if (m.includes('could not connect') || m.includes('refused') || m.includes('-1004')) return 'serverul refuză conexiunea';
  if (m.includes('app transport security') || m.includes('-1022')) return 'blocat de iOS (ATS)';
  return raw ? raw.slice(0, 90) : 'eroare de rețea';
}

export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message);
  }
}

/** Eroare de rețea (n-am primit niciun răspuns HTTP). */
class NetError extends Error {}

type Raw = { status: number; text: string };

/**
 * Cerere prin XMLHttpRequest: spre deosebire de fetch, păstrează motivul real al erorii
 * de rețea din iOS (fetch spune doar „Network request failed”) și are timp limită.
 */
function xhr(url: string, method: string, body: any, headers: Record<string, string>, timeoutMs: number): Promise<Raw> {
  return new Promise((resolve, reject) => {
    const x = new XMLHttpRequest();
    x.open(method, url);
    for (const k of Object.keys(headers)) x.setRequestHeader(k, headers[k]);
    x.timeout = timeoutMs;
    x.onload = () => resolve({ status: x.status, text: x.responseText });
    x.onerror = () => reject(new NetError(netReason((x as any)._response)));
    x.ontimeout = () => reject(new NetError(netReason('timed out')));
    x.onabort = () => reject(new NetError('anulat'));
    x.send(body ?? null);
  });
}

// ------------------------------------------------------------------ alegerea serverului

export type Health = { url: string; ok: boolean; ms: number; media?: number; people?: number; error?: string };

let base = API_URLS[0];
let picked: { at: number; p: Promise<string> } | null = null;
let lastHealth: Health[] = [];

export async function checkHealth(url: string, timeoutMs = 6000): Promise<Health> {
  const t0 = Date.now();
  try {
    const r = await xhr(`${url}/api/health`, 'GET', null, {}, timeoutMs);
    const ms = Date.now() - t0;
    if (r.status !== 200) return { url, ok: false, ms, error: `răspuns HTTP ${r.status}` };
    try {
      const j = JSON.parse(r.text);
      return { url, ok: true, ms, media: j.media, people: j.people };
    } catch {
      return { url, ok: false, ms, error: 'răspunsul nu e de la serverul nostru' };
    }
  } catch (e: any) {
    return { url, ok: false, ms: Date.now() - t0, error: e?.message ?? 'eroare de rețea' };
  }
}

/** Verifică toate adresele în paralel; alege prima care merge, în ordinea preferinței. */
export async function checkAll(): Promise<Health[]> {
  const res = await Promise.all(API_URLS.map((u) => checkHealth(u)));
  lastHealth = res;
  for (const h of res) diag(`health ${serverName(h.url)} ${h.ok ? 'ok' : 'FAIL'} ${h.ms}ms ${h.error ?? `media=${h.media}`}`);
  const good = res.find((h) => h.ok);
  if (good) base = good.url;
  return res;
}

export function lastHealthResults() {
  return lastHealth;
}

/** Serverul ales (verificat din nou după un minut sau după o eroare de rețea). */
export function apiBase(): Promise<string> {
  if (!picked || Date.now() - picked.at > 60_000) {
    picked = { at: Date.now(), p: checkAll().then(() => base) };
  }
  return picked.p;
}

export function currentBase() {
  return base;
}

/** Ordinea în care încercăm: întâi serverul care a răspuns, apoi celelalte. */
export async function candidates(): Promise<string[]> {
  const b = await apiBase();
  return [b, ...API_URLS.filter((u) => u !== b)];
}

/** După o cerere reușită, următoarele pleacă direct la serverul ăsta. */
export function markGood(url: string) {
  if (base !== url) diag(`server ales acum: ${serverName(url)}`);
  base = url;
  picked = { at: Date.now(), p: Promise.resolve(url) };
}
export function markBad() {
  picked = null;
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

function parseError(r: Raw): ApiError {
  try {
    const j = JSON.parse(r.text);
    return new ApiError(r.status, j.error ?? 'server_error', j.message ?? `Eroare ${r.status}`);
  } catch {
    if (r.status === 413) return new ApiError(413, 'too_large', 'Fișierul e prea mare pentru server.');
    return new ApiError(r.status, 'server_error', `Serverul a răspuns ${r.status}`);
  }
}

/**
 * Cerere JSON/multipart. Încearcă pe rând fiecare server; la eroare de rețea trece la următorul.
 * Dacă niciunul nu răspunde, eroarea spune motivul pentru fiecare.
 */
export async function api<T = any>(
  path: string,
  init: { method?: string; body?: any; headers?: Record<string, string>; timeoutMs?: number } = {},
  token?: string | null,
): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json', ...(init.headers ?? {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  const method = init.method ?? 'GET';
  const fails: string[] = [];
  for (const b of await candidates()) {
    let r: Raw;
    try {
      r = await xhr(`${b}${path}`, method, init.body, headers, init.timeoutMs ?? 30_000);
    } catch (e: any) {
      fails.push(`${serverName(b)}: ${e?.message}`);
      diag(`${method} ${path} @ ${serverName(b)} rețea: ${e?.message}`);
      markBad();
      continue;
    }
    markGood(b);
    if (r.status >= 300) {
      const err = parseError(r);
      diag(`${method} ${path} @ ${serverName(b)} HTTP ${r.status} ${err.code}`);
      throw err;
    }
    if (r.status === 204 || !r.text) return undefined as T;
    return JSON.parse(r.text) as T;
  }
  throw new ApiError(0, 'network', `Nu ajung la server. ${fails.join(' · ')}`);
}

/**
 * Urcă un fișier local (file://) prin multipart, cu progres. Folosește sesiunea nativă de upload
 * (citește fișierul de pe disc, nu-l ține în memorie, deci merge și cu clipuri mari).
 * La eroare de rețea încearcă celălalt server, apoi mai reîncearcă o dată pe toate.
 */
export async function uploadFile(
  path: string,
  fileUri: string,
  opts: { fieldName: string; mimeType: string; parameters?: Record<string, string> },
  token: string,
  onProgress?: (p: number) => void,
): Promise<any> {
  const fails: string[] = [];
  for (let attempt = 0; attempt < 2; attempt++) {
    for (const b of await candidates()) {
      onProgress?.(0);
      let res: FileSystem.FileSystemUploadResult | null | undefined;
      try {
        const task = FileSystem.createUploadTask(
          `${b}${path}`,
          fileUri,
          {
            httpMethod: 'POST',
            sessionType: FileSystem.FileSystemSessionType.FOREGROUND,
            uploadType: FileSystem.FileSystemUploadType.MULTIPART,
            fieldName: opts.fieldName,
            mimeType: opts.mimeType,
            parameters: opts.parameters,
            headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
          },
          (e) => onProgress?.(e.totalBytesExpectedToSend > 0 ? e.totalBytesSent / e.totalBytesExpectedToSend : 0),
        );
        res = await task.uploadAsync();
      } catch (e: any) {
        const why = netReason(e?.message);
        fails.push(`${serverName(b)}: ${why}`);
        diag(`upload ${path} @ ${serverName(b)} rețea: ${e?.message}`);
        markBad();
        continue;
      }
      if (!res) throw new ApiError(0, 'cancelled', 'Încărcare anulată.');
      markGood(b);
      if (res.status >= 300) {
        const err = parseError({ status: res.status, text: res.body });
        diag(`upload ${path} @ ${serverName(b)} HTTP ${res.status} ${err.code}`);
        // 5xx de la proxy (de ex. 502 cât repornește serverul): mai încercăm
        if (res.status >= 500 && attempt === 0) {
          fails.push(`${serverName(b)}: ${err.message}`);
          continue;
        }
        throw err;
      }
      onProgress?.(1);
      try {
        return JSON.parse(res.body);
      } catch {
        return {};
      }
    }
    if (attempt === 0) await new Promise((r) => setTimeout(r, 1500));
  }
  throw new ApiError(0, 'network', `Nu ajung la server. ${[...new Set(fails)].join(' · ')}`);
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
