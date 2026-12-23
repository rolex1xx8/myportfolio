import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";
import { useReducedMotion } from "../../utils/motion";

const ARABIC_SCRIPT = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
const RTL_SCRIPT = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/;
const DEVANAGARI = /[\u0900-\u097F]/;

const POOLS = {
  lower: "abcdefghijklmnopqrstuvwxyz",
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  digits: "0123456789",
  arabic: "ابتثجحخدذرزسشصضطظعغفقكلمنهوي",
  devanagari: "अआइईउऊएओकखगघचछजझटठडढणतथदधनपफबभमयरलवशषसह",
};

const DIR = {
  up: [0, 1] as const,
  down: [0, -1] as const,
  left: [1, 0] as const,
  right: [-1, 0] as const,
};

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

interface IntlSegmenter {
  new (locale?: string, options?: { granularity?: string }): {
    segment(text: string): Iterable<{ segment: string }>;
  };
}

function splitText(text: string, by: "auto" | "character" | "word") {
  const mode = by === "auto" ? (ARABIC_SCRIPT.test(text) ? "word" : "character") : by;
  if (mode === "word") return text.split(/(\s+)/).filter(Boolean);
  const IntlAny = Intl as unknown as { Segmenter?: IntlSegmenter };
  if (typeof IntlAny.Segmenter !== "undefined") {
    const segmenter = new IntlAny.Segmenter(undefined, { granularity: "grapheme" });
    return Array.from(segmenter.segment(text), (s) => s.segment);
  }
  return Array.from(text);
}

function getRanks(n: number, order: "start" | "end" | "center" | "random", seed: number) {
  const idx = Array.from({ length: n }, (_, i) => i);
  if (order === "start") return idx;
  if (order === "end") return idx.map((i) => n - 1 - i);
  if (order === "center") {
    const c = (n - 1) / 2;
    return idx.map((i) => Math.abs(i - c));
  }
  let s = seed + 7;
  const rnd = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  const shuffled = [...idx];
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  const rank = new Array<number>(n);
  shuffled.forEach((original, position) => {
    rank[original] = position;
  });
  return rank;
}

const pick = (s: string | string[]) =>
  Array.isArray(s) ? s[Math.floor(Math.random() * s.length)] : s.charAt(Math.floor(Math.random() * s.length));

function randomLike(ch: string, extra: string[]) {
  if (!ch || !ch.trim()) return ch;
  if (/[,.!?;:،؛؟\-–—'"“”]/.test(ch)) return ch;
  if (/[A-Z]/.test(ch)) return pick(POOLS.upper);
  if (/[a-z]/.test(ch)) return pick(POOLS.lower);
  if (/[0-9]/.test(ch)) return pick(POOLS.digits);
  if (ARABIC_SCRIPT.test(ch)) return pick(POOLS.arabic);
  if (DEVANAGARI.test(ch)) return pick(POOLS.devanagari);
  return extra.length ? pick(extra) : ch;
}

export interface AnimatedTextRotatorVFProps {
  words?: string[];
  size?: number;
  fitToFrame?: boolean;
  color?: string;
  align?: "left" | "center" | "right";
  effect?:
    | "blur"
    | "fade"
    | "mask"
    | "slide"
    | "zoom"
    | "flip"
    | "drop"
    | "wave"
    | "typewriter"
    | "scramble";
  direction?: "up" | "down" | "left" | "right";
  distance?: number;
  scaleFrom?: number;
  flipAxis?: "x" | "y";
  addBlur?: boolean;
  blur?: number;
  exitStyle?: "continue" | "reverse";
  ease?: "easeOut" | "easeInOut" | "easeIn" | "linear" | "backOut" | "spring";
  bounce?: number;
  duration?: number;
  exitDuration?: number;
  stagger?: number;
  order?: "start" | "end" | "center" | "random";
  hold?: number;
  caret?: boolean;
  splitBy?: "auto" | "character" | "word";
  loop?: boolean;
  pauseOnHover?: boolean;
  startInView?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

export default function AnimatedTextRotatorVF({
  words = ["你好,", "नमस्ते,", "Hola,", "Hello,"],
  size = 48,
  fitToFrame = false,
  color = "#ffffff",
  align = "center",
  effect = "blur",
  direction = "up",
  distance = 0.6,
  scaleFrom = 0.6,
  flipAxis = "x",
  addBlur = false,
  blur = 8,
  exitStyle = "continue",
  ease = "easeOut",
  bounce = 0.45,
  duration = 0.45,
  exitDuration = 0.35,
  stagger = 0.06,
  order = "start",
  hold = 1.6,
  caret = true,
  splitBy = "auto",
  loop = true,
  pauseOnHover = false,
  startInView = false,
  className,
  style,
}: AnimatedTextRotatorVFProps) {
  const list = useMemo(() => (words.length ? words : [""]), [words]);
  const listKey = list.join("|");
  const rootRef = useRef<HTMLDivElement>(null);
  const measureRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [fit, setFit] = useState({ rootW: 0, maxW: 0 });
  const [shown, setShown] = useState("");
  const reduceMotion = useReducedMotion();
  const inView = useInView(rootRef, { amount: 0.2 });

  const eff = reduceMotion ? "fade" : effect;
  const isText = eff === "typewriter" || eff === "scramble";
  const word = list[index % list.length];
  const pieces = useMemo(() => splitText(word, splitBy), [word, splitBy]);
  const ranks = useMemo(() => getRanks(pieces.length, order, index), [pieces.length, order, index]);
  const maxRank = Math.max(0, ...ranks);
  const dir = RTL_SCRIPT.test(word) ? "rtl" : "ltr";
  const measured = fit.maxW > 0 && fit.rootW > 0;
  const fontSize = fitToFrame && measured ? Math.round(size * (fit.rootW / fit.maxW) * 10) / 10 : size;

  const measure = useCallback(() => {
    const root = rootRef.current;
    if (!root) return;
    let max = 0;
    measureRefs.current.forEach((el) => {
      if (el) max = Math.max(max, el.offsetWidth);
    });
    setFit((prev) =>
      prev.rootW === root.clientWidth && prev.maxW === max
        ? prev
        : { rootW: root.clientWidth, maxW: max }
    );
  }, []);

  useIsoLayoutEffect(() => {
    if (!fitToFrame) return;
    measure();
    const root = rootRef.current;
    if (!root || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    document.fonts?.ready?.then(measure);
    return () => ro.disconnect();
  }, [fitToFrame, measure, listKey]);

  const canRun = !paused && (!startInView || inView);
  const gateRef = useRef(true);
  gateRef.current = canRun;
  const springOK = (ease === "spring" || eff === "drop") && eff !== "wave";
  const enterTotal = maxRank * stagger + duration + (springOK ? 0.3 : 0);
  const running = !isText && list.length > 1 && canRun && (loop || index < list.length - 1);

  useEffect(() => {
    if (!running) return;
    const id = window.setTimeout(
      () => setIndex((i) => (i + 1) % list.length),
      (enterTotal + hold) * 1000
    );
    return () => window.clearTimeout(id);
  }, [running, index, enterTotal, hold, list.length]);

  useEffect(() => {
    if (!isText) return;
    let dead = false;
    const timers = new Set<number>();
    const sleep = (s: number) =>
      new Promise<void>((res) => {
        const id = window.setTimeout(() => {
          timers.delete(id);
          res();
        }, Math.max(0, s) * 1000);
        timers.add(id);
      });
    const gate = async () => {
      while (!dead && !gateRef.current) await sleep(0.1);
    };
    const extra = Array.from(new Set(splitText(list.join(""), "character"))).filter((c) => c.trim());

    const run = async () => {
      let i = 0;
      let prev = "";
      setShown("");
      while (!dead) {
        const w = list[i % list.length];
        const isLast = i % list.length === list.length - 1;
        setIndex(i % list.length);
        await gate();
        if (dead) return;
        const target = splitText(w, "character");

        if (eff === "typewriter") {
          for (let k = 1; k <= target.length; k++) {
            await gate();
            if (dead) return;
            setShown(target.slice(0, k).join(""));
            await sleep(Math.max(0.015, stagger));
          }
          if (!loop && isLast) return;
          await sleep(hold);
          for (let k = target.length - 1; k >= 0; k--) {
            await gate();
            if (dead) return;
            setShown(target.slice(0, k).join(""));
            await sleep(Math.max(0.01, stagger * 0.5));
          }
          await sleep(0.15);
        } else {
          // scramble
          const old = splitText(prev, "character");
          const total = Math.max(target.length, old.length);
          const rk = getRanks(total, order, i);
          const t0 = performance.now();
          while (!dead) {
            const el = (performance.now() - t0) / 1000;
            let out = "";
            let done = true;
            for (let j = 0; j < total; j++) {
              const start = rk[j] * stagger * 0.4;
              const settle = duration * 0.5 + rk[j] * stagger;
              if (el >= settle) {
                out += target[j] ?? "";
              } else {
                done = false;
                out += el < start ? old[j] ?? "" : randomLike(target[j] ?? old[j] ?? "a", extra);
              }
            }
            setShown(out);
            if (done) break;
            await sleep(0.04);
          }
          prev = w;
          if (!loop && isLast) return;
          await sleep(hold);
        }
        i++;
      }
    };

    run();
    return () => {
      dead = true;
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [isText, eff, listKey, stagger, hold, loop, duration, order, list]);

  const blurPx = eff === "blur" || (addBlur && eff !== "fade") ? blur : 0;
  const fadesOpacity = eff !== "mask";
  const cont = exitStyle === "continue";

  const hiddenBase: Record<string, string | number> = {};
  if (fadesOpacity) hiddenBase.opacity = 0;
  if (blurPx > 0) hiddenBase.filter = `blur(${blurPx}px)`;

  const shownBase: Record<string, string | number> = {};
  if (fadesOpacity) shownBase.opacity = 1;
  if (blurPx > 0) shownBase.filter = "blur(0px)";

  let enterFrom: Record<string, string | number | (string | number)[]> = {};
  let exitTo: Record<string, string | number | (string | number)[]> = {};
  let rest: Record<string, string | number | (string | number)[]> = {};

  switch (eff) {
    case "slide":
    case "mask": {
      const [sx, sy] = DIR[direction];
      const unit = eff === "mask" ? "%" : "em";
      const mag = eff === "mask" ? 110 : distance;
      const at = (k: number) => ({
        ...(sx ? { x: `${sx * mag * k}${unit}` } : {}),
        ...(sy ? { y: `${sy * mag * k}${unit}` } : {}),
      });
      enterFrom = at(1);
      exitTo = at(cont ? -1 : 1);
      rest = { ...(sx ? { x: `0${unit}` } : {}), ...(sy ? { y: `0${unit}` } : {}) };
      break;
    }
    case "zoom":
      enterFrom = { scale: scaleFrom };
      exitTo = { scale: cont ? 1 + (1 - scaleFrom) : scaleFrom };
      rest = { scale: 1 };
      break;
    case "flip": {
      const key = flipAxis === "x" ? "rotateX" : "rotateY";
      enterFrom = { [key]: 90 };
      exitTo = { [key]: cont ? -90 : 90 };
      rest = { [key]: 0 };
      break;
    }
    case "drop":
      enterFrom = { y: `${-distance}em` };
      exitTo = { y: `${cont ? distance : -distance}em` };
      rest = { y: "0em" };
      break;
    case "wave":
      enterFrom = { y: `${distance}em`, rotate: 8 };
      exitTo = {
        y: ["0em", `${-distance * 0.5}em`, `${distance}em`],
        rotate: [0, -4, 8],
      };
      rest = {
        y: [`${distance}em`, `${-distance * 0.5}em`, "0em"],
        rotate: [8, -4, 0],
      };
      break;
    default:
      break;
  }

  const easeName = eff === "drop" ? "spring" : ease;
  const exitEase =
    easeName === "easeOut" || easeName === "backOut" || easeName === "spring"
      ? "easeIn"
      : easeName === "easeIn"
      ? "easeOut"
      : easeName;

  const enterTransition = (i: number) => {
    const delay = ranks[i] * stagger;
    const tween = { duration, delay, ease: springOK ? "easeOut" : easeName };
    const main = springOK
      ? { type: "spring" as const, duration, bounce, delay }
      : eff === "wave"
      ? { ...tween, times: [0, 0.55, 1] }
      : tween;
    return { default: main, opacity: tween, filter: tween };
  };

  const exitTransition = (i: number) => {
    const tween = { duration: exitDuration, delay: ranks[i] * stagger * 0.6, ease: exitEase };
    if (eff !== "wave") return tween;
    return { default: { ...tween, times: [0, 0.45, 1] }, opacity: tween, filter: tween };
  };

  const justify = align === "left" ? "flex-start" : align === "right" ? "flex-end" : "center";

  const rootStyle: React.CSSProperties = {
    position: "relative",
    display: "flex",
    alignItems: "center",
    justifyContent: justify,
    width: "100%",
    ...style,
  };

  const textStyle: React.CSSProperties = {
    color,
    fontSize,
    whiteSpace: "pre",
    minHeight: "1.2em",
    display: "inline-flex",
    alignItems: "center",
    opacity: fitToFrame && !measured ? 0 : 1,
  };

  const srOnly: React.CSSProperties = {
    position: "absolute",
    width: 1,
    height: 1,
    overflow: "hidden",
    clip: "rect(0 0 0 0)",
  };

  const maskStyle: React.CSSProperties = {
    display: "inline-block",
    overflow: "hidden",
    whiteSpace: "pre",
    verticalAlign: "top",
    padding: "0.12em 0.04em",
    margin: "-0.12em -0.04em",
  };

  const renderPiece = (piece: string, i: number) => {
    const inner = (
      <motion.span
        key={eff === "mask" ? undefined : i}
        initial={{ ...hiddenBase, ...enterFrom }}
        animate={{ ...shownBase, ...rest, transition: enterTransition(i) }}
        exit={{ ...hiddenBase, ...exitTo, transition: exitTransition(i) }}
        style={{ display: "inline-block", whiteSpace: "pre" }}
      >
        {piece}
      </motion.span>
    );

    return eff === "mask" ? (
      <span key={i} style={maskStyle}>
        {inner}
      </span>
    ) : (
      inner
    );
  };

  return (
    <div
      ref={rootRef}
      className={className}
      style={rootStyle}
      onMouseEnter={() => pauseOnHover && setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {fitToFrame && (
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            visibility: "hidden",
            pointerEvents: "none",
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            whiteSpace: "pre",
            fontSize: size,
          }}
        >
          {list.map((w, i) => (
            <span
              key={i}
              ref={(el) => {
                measureRefs.current[i] = el;
              }}
              dir={RTL_SCRIPT.test(w) ? "rtl" : "ltr"}
              style={{ display: "inline-block" }}
            >
              {w}
            </span>
          ))}
        </div>
      )}

      <div style={textStyle}>
        <span aria-live="polite" style={srOnly}>
          {word}
        </span>

        {isText ? (
          <>
            <span aria-hidden="true" dir={dir} style={{ whiteSpace: "pre" }}>
              {shown}
            </span>
            {eff === "typewriter" && caret && (
              <motion.span
                aria-hidden="true"
                animate={{ opacity: [1, 1, 0, 0] }}
                transition={{ duration: 1, repeat: Infinity, times: [0, 0.5, 0.5, 1] }}
                style={{
                  display: "inline-block",
                  width: "0.06em",
                  height: "0.9em",
                  background: "currentColor",
                  marginInlineStart: "0.08em",
                }}
              />
            )}
          </>
        ) : (
          <AnimatePresence mode="wait">
            <motion.span
              key={`${index}-${word}`}
              aria-hidden="true"
              dir={dir}
              style={{ display: "inline-flex", whiteSpace: "pre", perspective: 800 }}
            >
              {pieces.map(renderPiece)}
            </motion.span>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
