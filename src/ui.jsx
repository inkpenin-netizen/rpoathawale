import React, { useContext, useState, useEffect, useRef } from "react";
import { X, LoaderCircle } from "lucide-react";
export const AppCtx = React.createContext(null);
export const useApp = () => useContext(AppCtx);
export async function api(path, body) {
  const r = await fetch(
    path === "settings"
      ? "/api/settings"
      : "/api/member?action=" + encodeURIComponent(path),
    {
      ...(body === undefined
        ? {}
        : {
            method: "POST",
            headers: { "Content-Type": "application/json", "X-Portal": "1" },
            body: JSON.stringify(body),
          }),
      cache: "no-store",
    },
  );
  const data = await r.json().catch(() => ({
    error: [
      "Service unavailable. Please try again.",
      "சேவை கிடைக்கவில்லை. மீண்டும் முயற்சிக்கவும்.",
    ],
  }));
  if (!r.ok || data.error)
    throw Object.assign(new Error("Request failed"), { reason: data.error });
  return data;
}
export function useAction() {
  const [busy, set] = useState(false),
    [error, err] = useState(null),
    { t } = useApp();
  return {
    busy,
    error: error && (
      <div role="alert" className="error">
        {t(...error)}
      </div>
    ),
    reset: () => err(null),
    run: async (fn) => {
      if (busy) return;
      set(true);
      err(null);
      try {
        return await fn();
      } catch (e) {
        err(
          e.reason || [
            "Unable to complete this request. Please retry.",
            "மீண்டும் முயற்சிக்கவும்.",
          ],
        );
      } finally {
        set(false);
      }
    },
  };
}
export function Modal({ title, close, children, wide = false }) {
  const el = useRef();
  useEffect(() => {
    const d = el.current;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={el}
      className={wide ? "wide" : ""}
      onCancel={close}
      onClick={(e) => {
        if (e.target === el.current) close();
      }}
    >
      <div className="dialogContent">
        <div className="row between">
          <h2>{title}</h2>
          <button
            type="button"
            className="icon"
            aria-label="Close"
            onClick={close}
          >
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
export function Button({ busy, children, className = "", ...props }) {
  return (
    <button
      className={"btn " + className}
      {...props}
      disabled={busy || props.disabled}
    >
      {busy ? <LoaderCircle className="spin" /> : children}
    </button>
  );
}
export function Brand() {
  const { t } = useApp();
  return (
    <a className="brand" href="/">
      <span className="seal" />
      <span>
        {t("RPI (Athawale)", "ஆர்.பி.ஐ (அத்வாலே)")}
        <small>{t("Tamil Nadu State Unit", "தமிழ்நாடு மாநிலப் பிரிவு")}</small>
      </span>
    </a>
  );
}
export const Fallback = () => (
  <div className="loading">
    <LoaderCircle className="spin" />
  </div>
);
