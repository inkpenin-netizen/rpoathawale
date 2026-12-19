import React, { useEffect, useRef, useState } from "react";
import { api, useApp } from "./ui";

let sdk;
function load() {
  return (sdk ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.onload = () => resolve(window.google.accounts.id);
    script.onerror = reject;
    document.head.appendChild(script);
  }));
}
export default function GoogleLogin({ onLogin }) {
  const { t, lang, googleClientId, ready, path } = useApp();
  const mount = useRef(null);
  const [status, set] = useState("loading");
  useEffect(() => {
    if (!googleClientId) return;
    let active = true;
    Promise.all([load(), api("challenge", {})])
      .then(([id, { nonce }]) => {
        if (!active) return;
        id.initialize({
          client_id: googleClientId,
          nonce,
          auto_select: false,
          callback: async ({ credential }) => {
            if (!active) return;
            set("busy");
            try {
              const user = await api("login", { credential });
              if (active) onLogin(user);
            } catch {
              if (active) set("error");
            }
          },
        });
        mount.current.replaceChildren();
        id.renderButton(mount.current, {
          type: "standard",
          size: "large",
          theme: "outline",
          text: "signin_with",
          locale: lang ? "ta" : "en",
          width: Math.min(350, mount.current.clientWidth),
        });
        set("ready");
      })
      .catch(() => {
        if (active) set("error");
      });
    return () => {
      active = false;
    };
  }, [googleClientId, lang]);
  if (!ready) return <p>{t("Loading sign-in…", "ஏற்றப்படுகிறது…")}</p>;
  return (
    <>
      {googleClientId && (
        <>
          <p>
            {t(
              "Google will share your name and email. Review your details and add a photo before submitting.",
              "Google பகிரும் பெயர் மற்றும் மின்னஞ்சலைச் சரிபார்த்து, புகைப்படத்தைச் சேர்த்து விண்ணப்பத்தைச் சமர்ப்பிக்கவும்.",
            )}
          </p>
          <div
            ref={mount}
            style={{ width: "100%", display: "flex", justifyContent: "center" }}
          />
          {status === "busy" && (
            <p role="status">{t("Signing in…", "உள்நுழைகிறது…")}</p>
          )}
          {status === "error" && (
            <a href={path}>
              {t(
                "Google sign-in failed. Try again.",
                "Google உள்நுழைவு தோல்வியடைந்தது. மீண்டும் முயற்சிக்கவும்.",
              )}
            </a>
          )}
        </>
      )}
      {!googleClientId && (
        <p>
          {t(
            "To register now, select Sign in with ChatGPT, then Continue with Google if prompted.",
            "பதிவு செய்ய ChatGPT மூலம் உள்நுழைந்து, கேட்கப்பட்டால் Continue with Google என்பதைத் தேர்ந்தெடுக்கவும்.",
          )}
        </p>
      )}
      <a
        className={googleClientId ? "textbtn" : "btn"}
        href={"https://rpi-athawale-tamil-nadu.inkpen-in.chatgpt.site/signin-with-chatgpt?return_to=" + encodeURIComponent(path)}
      >
        {t(
          "Sign in with ChatGPT",
          "ChatGPT மூலம் உள்நுழையவும்",
        )}
      </a>
    </>
  );
}
