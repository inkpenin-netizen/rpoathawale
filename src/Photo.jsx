import React, { useState, useEffect, useRef } from "react";
import {
  ImageUp,
  Camera,
  SwitchCamera,
  RotateCw,
  RefreshCw,
  ZoomIn,
  ZoomOut,
  Check,
} from "lucide-react";
import { Modal, Button, useApp } from "./ui";
import { getImage } from "./Card";
export async function photoFile(file, size = 1600, png = false) {
  if (
    !file ||
    !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
    file.size > 15000000
  )
    throw new Error();
  const url = URL.createObjectURL(file);
  try {
    const i = await getImage(url),
      scale = Math.min(size / Math.max(i.width, i.height), 1);
    const c = document.createElement("canvas");
    c.width = Math.round(i.width * scale);
    c.height = Math.round(i.height * scale);
    if (!png) {
      c.getContext("2d").fillStyle = "white";
      c.getContext("2d").fillRect(0, 0, c.width, c.height);
    }
    c.getContext("2d").drawImage(i, 0, 0, c.width, c.height);
    const src = c.toDataURL(png ? "image/png" : "image/jpeg", 0.88);
    if (src.length > 3000000) throw new Error();
    return src;
  } finally {
    URL.revokeObjectURL(url);
  }
}
export function Photo({ photo, onChange }) {
  const { t } = useApp(),
    input = useRef(),
    video = useRef(),
    crop = useRef(),
    drag = useRef(),
    [live, camera] = useState(false),
    [front, swap] = useState(true),
    [count, setCount] = useState(null),
    [raw, setRaw] = useState(null),
    [angle, rotate] = useState(0),
    [zoom, magnify] = useState(1),
    [pos, move] = useState([0, 0]),
    [warn, setWarn] = useState(false),
    [error, err] = useState(0),
    [ready, started] = useState(false);
  async function load(src) {
    const img = await getImage(src);
    setRaw(img);
    rotate(0);
    magnify(1);
    move([0, 0]);
    err(0);
    camera(false);
  }
  async function pick(file) {
    if (!file) return;
    try {
      await load(await photoFile(file, 1900));
    } catch {
      err(1);
    }
  }
  useEffect(() => {
    if (!live) return;
    let stream,
      dead = false;
    started(false);
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: front ? "user" : "environment" },
            width: { ideal: 1920 },
            height: { ideal: 1080 },
          },
          audio: false,
        });
        if (dead) return stream.getTracks().forEach((x) => x.stop());
        video.current.srcObject = stream;
        await video.current.play();
        if (!dead) started(true);
      } catch {
        if (!dead) {
          err(2);
          camera(false);
        }
      }
    })();
    return () => {
      dead = true;
      stream?.getTracks().forEach((x) => x.stop());
      setCount(null);
    };
  }, [live, front]);
  useEffect(() => {
    if (count == null || !live) return;
    if (count > 0) {
      let timer = setTimeout(() => setCount(count - 1), 1000);
      return () => clearTimeout(timer);
    }
    const v = video.current,
      c = document.createElement("canvas");
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    c.getContext("2d").drawImage(v, 0, 0);
    load(c.toDataURL("image/jpeg", 0.97));
  }, [count]);
  const w = angle % 180 ? raw?.height : raw?.width,
    h = angle % 180 ? raw?.width : raw?.height,
    scale = zoom * Math.max(720 / w, 920 / h);
  const clamp = (v, max) => Math.max(-max, Math.min(v, max)),
    cx = clamp(pos[0], (w * scale - 720) / 2),
    cy = clamp(pos[1], (h * scale - 920) / 2);
  useEffect(() => {
    if (!raw || !crop.current) return;
    const ctx = crop.current.getContext("2d", { willReadFrequently: true });
    ctx.save();
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, 720, 920);
    ctx.translate(360 + cx, 460 + cy);
    ctx.rotate((angle * Math.PI) / 180);
    ctx.scale(scale, scale);
    ctx.drawImage(raw, -raw.width / 2, -raw.height / 2);
    ctx.restore();
    let pixels = ctx.getImageData(130, 130, 460, 640).data,
      s = 0;
    for (let i = 0; i < pixels.length - 8; i += 68)
      s += Math.abs(pixels[i] - pixels[i + 8]);
    setWarn(scale > 1.65 || (s * 68) / pixels.length < 2.3);
  }, [raw, angle, zoom, cx, cy]);
  const capture = () => {
    err(0);
    setRaw(null);
    camera(true);
  };
  return (
    <div
      className="photoField"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        pick(e.dataTransfer.files[0]);
      }}
    >
      <input
        ref={input}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        hidden
        onChange={(e) => {
          pick(e.target.files[0]);
          e.target.value = "";
        }}
      />
      {photo && (
        <div className="row photoDone">
          <img src={photo} alt="" />
          <div>
            <strong>{t("Photograph confirmed", "படம் உறுதிசெய்யப்பட்டது")}</strong>
            <button
              className="textbtn"
              type="button"
              onClick={() => load(photo)}
            >
              {t("Adjust crop", "படத்தைச் சரிசெய்ய")}
            </button>
          </div>
        </div>
      )}
      <div className="grid2 photoOptions">
        <button type="button" onClick={() => input.current.click()}>
          <ImageUp />
          {photo
            ? t("Replace photo", "படத்தை மாற்றவும்")
            : t("Upload photo", "புகைப்படத்தைப் பதிவேற்றவும்")}
          <small>{t("Drop an image or browse", "படத்தைத் தேர்ந்தெடுக்கவும்")}</small>
        </button>
        <button type="button" onClick={capture}>
          <Camera />
          {t("Live camera capture", "நேரடியாகப் படம் எடுக்கவும்")}
          <small>{t("Take a selfie", "செல்ஃபி எடுக்கவும்")}</small>
        </button>
      </div>
      <small>
        {t(
          "Face the light and use a plain background. JPG, PNG or WebP up to 15 MB.",
          "வெளிச்சத்தை நோக்கி நிற்கவும். எளிய பின்னணி பயன்படுத்தவும். JPG, PNG அல்லது WebP, 15 MB வரை.",
        )}
      </small>
      {!!error && (
        <div className="error" role="alert">
          {error === 2
            ? t(
                "Camera unavailable. Check permissions or upload a photo from your gallery.",
                "கேமரா கிடைக்கவில்லை. அனுமதியைச் சரிபார்க்கவும் அல்லது படத்தைப் பதிவேற்றவும்.",
              )
            : t(
                "Unable to read this image. Choose a smaller JPG, PNG or WebP.",
                "சிறிய JPG, PNG அல்லது WebP படத்தைத் தேர்ந்தெடுக்கவும்.",
              )}
        </div>
      )}
      {live && (
        <Modal
          title={t("Take a photograph", "புகைப்படம் எடுக்கவும்")}
          close={() => camera(false)}
        >
          <div className="camera">
            <video
              autoPlay
              playsInline
              muted
              style={{ transform: front ? "scaleX(-1)" : "" }}
              ref={video}
            />
            <div />
            {count > 0 && <strong>{count}</strong>}
          </div>
          <div className="actions">
            <Button
              type="button"
              onClick={() => swap(!front)}
              disabled={count !== null}
              className="light"
            >
              <SwitchCamera />
              {t("Switch", "மாற்றுக")}
            </Button>
            <Button
              type="button"
              onClick={() => setCount(3)}
              disabled={!ready || count !== null}
            >
              <Camera />
              {t("Capture in 3s", "3 நொடிகளில் எடு")}
            </Button>
          </div>
        </Modal>
      )}
      {raw && (
        <Modal
          title={t("Adjust your photograph", "புகைப்படத்தைச் சரிசெய்க")}
          close={() => setRaw(null)}
        >
          <p className="small">
            {t(
              "Drag to centre your face. Leave space above your head.",
              "முகத்தை மையத்தில் வைக்க படத்தை நகர்த்தவும்.",
            )}
          </p>
          <canvas
            width="720"
            height="920"
            ref={crop}
            className="crop"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              drag.current = [e.clientX, e.clientY, cx, cy];
            }}
            onPointerMove={(e) => {
              if (!drag.current) return;
              const [x, y, a, b] = drag.current,
                r = 720 / e.currentTarget.clientWidth;
              move([a + (e.clientX - x) * r, b + (e.clientY - y) * r]);
            }}
            onLostPointerCapture={() => (drag.current = null)}
          />
          <div className="row zoom">
            <ZoomOut />
            <input
              aria-label="Zoom"
              type="range"
              min="1"
              max="3.5"
              step=".01"
              value={zoom}
              onChange={(e) => magnify(+e.target.value)}
            />
            <ZoomIn />
            <button
              className="icon"
              type="button"
              onClick={() => {
                rotate((angle + 90) % 360);
                move([0, 0]);
              }}
              aria-label="Rotate"
            >
              <RotateCw />
            </button>
          </div>
          {warn && (
            <p className="error">
              {t(
                "This photo may look blurry in print. Try a sharper image.",
                "அச்சில் படம் மங்கலாக இருக்கலாம். தெளிவான படத்தை முயலவும்.",
              )}
            </p>
          )}
          <div className="row between">
            <Button type="button" className="light" onClick={capture}>
              <RefreshCw />
              {t("Retake", "மீண்டும் எடு")}
            </Button>
            <Button
              type="button"
              onClick={() => {
                onChange(crop.current.toDataURL("image/jpeg", 0.94));
                setRaw(null);
              }}
            >
              <Check />
              {t("Use photo", "பயன்படுத்து")}
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
