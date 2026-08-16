/**
 * Scramjet proxy bootstrap. Browser-only: every function here must be called
 * from an effect or an event handler, never during render/SSR.
 */

export const SCRAMJET_PREFIX = "/~/scramjet/";

/** Alternates to fall back on when one relay refuses a site (TLS handshake eof). */
export const WISP_SERVERS = [
  { name: "Mercury", url: "wss://wisp.mercurywork.shop/" },
  { name: "TitaniumNetwork", url: "wss://wisp.terbiumon.top/wisp/" },
  { name: "Nebula", url: "wss://anura.pro/" },
];

export function getAvailableWispServers(): { name: string; url: string }[] {
  const isBrowser = typeof window !== "undefined";
  const localWisp = isBrowser
    ? `${location.protocol === "https:" ? "wss:" : "ws:"}//${location.host}/wisp/`
    : "";

  return [...(localWisp ? [{ name: "Self-Hosted", url: localWisp }] : []), ...WISP_SERVERS];
}

export function getOptimalWisp(url: string): string {
  const servers = getAvailableWispServers();
  try {
    const parsed = new URL(url);
    const host = parsed.hostname;
    let sum = 0;
    for (let i = 0; i < host.length; i++) sum += host.charCodeAt(i);
    return servers[sum % servers.length].url;
  } catch {
    return servers[0].url;
  }
}

type AnyRecord = Record<string, unknown>;

let scriptPromise: Promise<void> | null = null;
let controllerPromise: Promise<AnyRecord> | null = null;
let currentWisp = "";
let connection: AnyRecord | null = null;

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[data-src="${src}"]`);
    if (existing) {
      resolve();
      return;
    }
    const el = document.createElement("script");
    el.src = src;
    el.dataset["src"] = src;
    el.onload = () => resolve();
    el.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.head.appendChild(el);
  });
}

async function ensureScripts() {
  if (!scriptPromise) scriptPromise = loadScript("/proxy/scramjet.all.js");
  await scriptPromise;
}

async function ensureTransport(wisp: string) {
  if (currentWisp === wisp && connection) return;
  const dynamicImport = new Function("p", "return import(p)") as (p: string) => Promise<AnyRecord>;
  const mod = await dynamicImport(`${location.origin}/proxy/baremux.mjs`);
  const BareMuxConnection = mod["BareMuxConnection"] as new (worker: string) => AnyRecord;
  if (!connection) {
    connection = new BareMuxConnection(`${location.origin}/proxy/baremux-worker.js`);
  }
  const setTransport = connection["setTransport"] as (
    path: string,
    options: unknown[],
  ) => Promise<void>;

  const allServers = getAvailableWispServers().map((s) => s.url);
  const candidates = [wisp, ...allServers.filter((u) => u !== wisp)];
  let lastError: unknown = null;

  for (const targetWisp of candidates) {
    try {
      await setTransport.call(connection, `${location.origin}/proxy/epoxy.mjs`, [
        { wisp: targetWisp },
      ]);
      currentWisp = targetWisp;
      return;
    } catch (err) {
      console.warn(`[Frosted Proxy] Failed setting transport with wisp ${targetWisp}:`, err);
      lastError = err;
    }
  }

  if (lastError) throw lastError;
}

/** Boots Scramjet + the service worker + the wisp transport. Idempotent. */
export async function initProxy(wisp: string): Promise<AnyRecord> {
  await ensureScripts();

  if (!controllerPromise) {
    controllerPromise = (async () => {
      try {
        const loader = (window as unknown as AnyRecord)["$scramjetLoadController"] as () => {
          ScramjetController: new (config: AnyRecord) => AnyRecord;
        };
        const { ScramjetController } = loader();
        const controller = new ScramjetController({
          prefix: SCRAMJET_PREFIX,
          files: {
            wasm: "/proxy/scramjet.wasm.wasm",
            all: "/proxy/scramjet.all.js",
            sync: "/proxy/scramjet.sync.js",
          },
        });
        await (controller["init"] as () => Promise<void>).call(controller);
        if ("serviceWorker" in navigator) {
          await navigator.serviceWorker.register("/sw.js", { scope: "/" });
          await navigator.serviceWorker.ready;
        }
        return controller;
      } catch (err) {
        controllerPromise = null;
        throw err;
      }
    })();
  }

  const controller = await controllerPromise;
  await ensureTransport(wisp);
  return controller;
}

/** Turns whatever the user typed into a real URL. */
export function toUrl(input: string): string {
  const value = input.trim();
  if (!value) return "";
  if (/^https?:\/\//i.test(value)) return value;
  const looksLikeHost =
    /^[^\s./]+(\.[^\s./]+)+(\/.*)?$/.test(value) || value.startsWith("localhost");
  if (looksLikeHost) return `https://${value}`;
  return "https://duckduckgo.com/?q=" + encodeURIComponent(value);
}
