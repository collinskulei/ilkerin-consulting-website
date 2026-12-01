"use client";

import { useEffect, useRef, useState } from "react";

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"] as const;
const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

type Turnstile = {
  render: (el: HTMLElement, opts: { sitekey: string; theme?: string; size?: string }) => string;
  reset: (id?: string) => void;
  remove: (id: string) => void;
};
declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

/**
 * Hidden fields every lead form needs: attribution (page, referrer, UTM),
 * spam traps (honeypot + start time) and the optional Cloudflare Turnstile widget.
 * Pass a changing `resetKey` to reset Turnstile after a failed submit.
 */
export function FormExtras({ resetKey }: { resetKey?: unknown }) {
  const [tracking, setTracking] = useState<Record<string, string>>({});
  const [startedAt, setStartedAt] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const t: Record<string, string> = {
      source_page: window.location.pathname,
      referrer: document.referrer.slice(0, 500),
    };
    for (const k of UTM_KEYS) {
      const v = params.get(k);
      if (v) t[k] = v.slice(0, 120);
    }
    // Reading browser-only values after mount; nothing to render on the server.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTracking(t);
    setStartedAt(String(Date.now()));
  }, []);

  return (
    <>
      {Object.entries(tracking).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      <input type="hidden" name="form_started_at" value={startedAt} />
      {/* Honeypot: hidden from people and assistive tech; bots tend to fill it. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>
      {SITE_KEY && <TurnstileWidget siteKey={SITE_KEY} resetKey={resetKey} />}
    </>
  );
}

function TurnstileWidget({ siteKey, resetKey }: { siteKey: string; resetKey?: unknown }) {
  const ref = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const render = () => {
      if (cancelled || !ref.current || !window.turnstile || widgetId.current) return;
      widgetId.current = window.turnstile.render(ref.current, { sitekey: siteKey, theme: "light", size: "flexible" });
    };
    if (window.turnstile) {
      render();
    } else {
      const id = "cf-turnstile-script";
      let script = document.getElementById(id) as HTMLScriptElement | null;
      if (!script) {
        script = document.createElement("script");
        script.id = id;
        script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
        script.async = true;
        document.head.appendChild(script);
      }
      script.addEventListener("load", render);
    }
    return () => {
      cancelled = true;
      if (widgetId.current && window.turnstile) window.turnstile.remove(widgetId.current);
      widgetId.current = null;
    };
  }, [siteKey]);

  useEffect(() => {
    if (resetKey !== undefined && widgetId.current && window.turnstile) window.turnstile.reset(widgetId.current);
  }, [resetKey]);

  return <div ref={ref} className="min-h-[65px]" />;
}
