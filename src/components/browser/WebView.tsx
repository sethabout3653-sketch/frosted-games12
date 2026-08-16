import { AlertCircle, RefreshCw, Server } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { FROSTED_ICON_SVG } from "@/lib/favicons";
import { initProxy, WISP_SERVERS } from "@/lib/proxy";
import { useSettings } from "@/lib/settings";

type Props = {
  url: string;
  wisp: string;
  active: boolean;
  onMeta: (meta: { title?: string; url?: string; icon?: string }) => void;
  registerNav: (nav: { back: () => void; forward: () => void; reload: () => void } | null) => void;
};

type AnyRecord = Record<string, unknown>;

export function WebView({ url, wisp, active, onMeta, registerNav }: Props) {
  const { update } = useSettings();
  const hostRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<AnyRecord | null>(null);
  const lastUrl = useRef<string>("");
  const metaRef = useRef(onMeta);
  metaRef.current = onMeta;

  const [error, setError] = useState<string | null>(null);
  const [retrying, setRetrying] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let poll: ReturnType<typeof setInterval> | undefined;
    setError(null);
    setRetrying(false);

    (async () => {
      try {
        const controller = await initProxy(wisp);
        if (cancelled || !hostRef.current) return;

        const createFrame = controller["createFrame"] as () => AnyRecord;
        const sjFrame = createFrame.call(controller);
        frameRef.current = sjFrame;

        const iframe = sjFrame["frame"] as HTMLIFrameElement;
        iframe.className = "h-full w-full border-0 bg-background";
        iframe.style.width = "100%";
        iframe.style.height = "100%";
        iframe.style.border = "0";
        iframe.style.display = "block";
        iframe.setAttribute(
          "allow",
          "fullscreen; autoplay; gamepad; clipboard-read; clipboard-write; encrypted-media; picture-in-picture; camera; microphone; geolocation; midi; accelerometer; gyroscope; xr-spatial-tracking",
        );
        iframe.setAttribute("allowfullscreen", "true");
        hostRef.current.replaceChildren(iframe);

        registerNav({
          back: () => (sjFrame["back"] as () => void).call(sjFrame),
          forward: () => (sjFrame["forward"] as () => void).call(sjFrame),
          reload: () => (sjFrame["reload"] as () => void).call(sjFrame),
        });

        const addEvent = sjFrame["addEventListener"] as (
          type: string,
          cb: (e: { url: string }) => void,
        ) => void;
        addEvent.call(sjFrame, "urlchange", (event) => {
          if (!event.url) return;
          metaRef.current({ url: event.url, icon: faviconFor(event.url) });
        });

        poll = setInterval(() => {
          try {
            const doc = iframe.contentDocument;
            if (doc?.title) metaRef.current({ title: doc.title });
          } catch {
            /* cross-origin document, ignore */
          }
        }, 1200);

        if (lastUrl.current) {
          (sjFrame["go"] as (u: string) => void).call(sjFrame, lastUrl.current);
        }
      } catch (err) {
        console.error("Proxy failed to start", err);
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Connection failed to initialize");
          metaRef.current({ title: "Connection failed" });
        }
      }
    })();

    return () => {
      cancelled = true;
      if (poll) clearInterval(poll);
      registerNav(null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wisp, retryCount]);

  useEffect(() => {
    if (!url || url === lastUrl.current) return;
    lastUrl.current = url;
    const frame = frameRef.current;
    if (frame) (frame["go"] as (u: string) => void).call(frame, url);
    metaRef.current({ url, icon: faviconFor(url) });
  }, [url]);

  const handleRetry = () => {
    setRetrying(true);
    setError(null);
    setRetryCount((c) => c + 1);
  };

  return (
    <div className="relative h-full w-full" data-active={active}>
      <div ref={hostRef} className={`h-full w-full ${error ? "hidden" : "block"}`} />

      {error && (
        <div className="frosted-grid flex h-full w-full flex-col items-center justify-center p-6 text-center">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <AlertCircle className="h-6 w-6" />
            </div>

            <h2 className="mt-4 text-lg font-medium text-foreground">Proxy Connection Notice</h2>
            <p className="mt-2 text-xs text-muted-foreground">
              Unable to establish a secure tunnel to{" "}
              <span className="text-foreground font-mono">{url || "requested page"}</span> via the
              current relay.
            </p>

            <div className="mt-5 space-y-3">
              <button
                onClick={handleRetry}
                disabled={retrying}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-2.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${retrying ? "animate-spin" : ""}`} />
                {retrying ? "Reconnecting..." : "Retry Connection"}
              </button>

              <div className="pt-2">
                <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <Server className="h-3.5 w-3.5" />
                    Switch Proxy Relay:
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {WISP_SERVERS.map((srv) => (
                    <button
                      key={srv.url}
                      onClick={() => {
                        update({ wispUrl: srv.url });
                        handleRetry();
                      }}
                      className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                        wisp === srv.url
                          ? "border-foreground bg-accent text-foreground"
                          : "border-border text-muted-foreground hover:bg-accent/50 hover:text-foreground"
                      }`}
                    >
                      {srv.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function faviconFor(url: string) {
  try {
    const host = new URL(url).hostname;
    if (!host) return FROSTED_ICON_SVG;
    return `https://www.google.com/s2/favicons?domain=${host}&sz=64`;
  } catch {
    return FROSTED_ICON_SVG;
  }
}
