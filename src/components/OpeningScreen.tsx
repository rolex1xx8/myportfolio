import React, { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { useReducedMotion } from "../utils/motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import AnimatedTextRotatorVF from "./ui/AnimatedTextRotatorVF";
import PushCharacter3D from "./ui/PushCharacter3D";

gsap.registerPlugin(ScrollTrigger);

interface OpeningScreenProps {
  onRevealChange: (revealed: boolean) => void;
  children: React.ReactNode;
}

function easePush(x: number): number {
  const clamped = Math.min(1, Math.max(0, x));
  return clamped < 0.5
    ? 4 * clamped * clamped * clamped
    : 1 - Math.pow(-2 * clamped + 2, 3) / 2;
}

export const OpeningScreen: React.FC<OpeningScreenProps> = ({
  onRevealChange,
  children,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const pinWrapperRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const edgeShadowRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const panelProgressRef = useRef(0);
  const revealedRef = useRef(false);

  useEffect(() => {
    const wrapper = pinWrapperRef.current;
    const panel = panelRef.current;
    if (!wrapper || !panel) return;

    const ctx = gsap.context(() => {
      const state = { progress: 0 };

      const applyProgress = (t: number) => {
        progressRef.current = t;

        if (shouldReduceMotion) {
          panel.style.opacity = String(Math.max(0, 1 - t * 1.15));
          panel.style.pointerEvents = t > 0.85 ? "none" : "auto";
        } else {
          let panelP = 0;
          let tiltDeg = 0;

          if (t < 0.35) {
            panelP = 0;
            tiltDeg = 0;
          } else if (t < 0.44) {
            const impactP = (t - 0.35) / 0.09;
            const pulse = Math.sin(impactP * Math.PI);
            panelP = pulse * 0.004;
            tiltDeg = -pulse * 1.2;
          } else if (t < 0.92) {
            const pushT = (t - 0.44) / 0.48;
            panelP = easePush(pushT);
            tiltDeg = -Math.sin(pushT * Math.PI) * 1.8;
          } else {
            panelP = 1;
            tiltDeg = 0;
          }

          panelProgressRef.current = panelP;
          panel.style.transform = `translate3d(${-panelP * 100}vw, 0, 0) perspective(1400px) rotateY(${tiltDeg}deg)`;
          panel.style.pointerEvents = panelP >= 0.98 ? "none" : "auto";

          if (edgeShadowRef.current) {
            edgeShadowRef.current.style.opacity =
              t >= 0.35 && t < 0.93 ? "1" : "0";
          }
        }

        const isRevealed = t >= 0.9;
        if (isRevealed !== revealedRef.current) {
          revealedRef.current = isRevealed;
          onRevealChange(isRevealed);
        }
      };

      // Initialize at 0% scroll
      applyProgress(0);

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: wrapper,
          start: "top top",
          end: () => `+=${Math.max(1800, window.innerHeight * 2.2)}`,
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      tl.to(state, {
        progress: 1,
        ease: "none",
        duration: 1,
        onUpdate: () => {
          applyProgress(state.progress);
        },
      });
    }, pinWrapperRef);

    return () => {
      ctx.revert();
    };
  }, [onRevealChange, shouldReduceMotion]);

  return (
    <>
      <div
        ref={pinWrapperRef}
        className="relative w-full min-h-screen overflow-x-clip"
      >
        {/* Main Hero section revealed underneath */}
        <div className="relative z-10 w-full">{children}</div>

        {/* Scroll-pinned Opening Screen Panel */}
        <section
          ref={panelRef}
          id="opening"
          aria-label="Virtual Introduction"
          className="absolute top-0 left-0 w-screen h-[100dvh] z-[110] flex flex-col items-center justify-center px-6 sm:px-10 overflow-hidden bg-[#F4F4F4] text-[#101010] select-none will-change-transform origin-right"
          style={{
            boxShadow: "24px 0 60px -12px rgba(16, 16, 16, 0.28)",
          }}
        >
          {/* Clean cinematic atmospheric background */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 50% 45%, rgba(185, 241, 47, 0.08) 0%, rgba(244, 244, 244, 0) 55%), radial-gradient(circle at 50% 50%, rgba(16, 16, 16, 0.03) 0%, rgba(16, 16, 16, 0.09) 100%)",
            }}
          />

          {/* Right-edge physical slab highlight & depth rim */}
          <div
            ref={edgeShadowRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-0 right-0 h-full w-3 opacity-0 transition-opacity duration-200"
            style={{
              background:
                "linear-gradient(to left, rgba(16,16,16,0.18), rgba(185,241,47,0.35) 35%, transparent)",
            }}
          />

          {/* Centered Animated Text Rotator + Welcome Text */}
          <div className="relative z-10 max-w-5xl w-full mx-auto flex flex-col items-center justify-center text-center">
            <motion.div
              initial={shouldReduceMotion ? {} : { opacity: 0, scale: 0.96 }}
              animate={shouldReduceMotion ? {} : { opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center w-full"
            >
              <div className="text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-black tracking-[-0.04em] text-[#101010] w-full">
                <AnimatedTextRotatorVF
                  words={["Hello,", "नमस्ते,", "Hola,", "Bonjour,", "你好,", "Ciao,"]}
                  effect="blur"
                  color="#101010"
                  align="center"
                  hold={1.8}
                  duration={0.5}
                  exitDuration={0.35}
                  blur={12}
                  className="font-black tracking-tight justify-center"
                  style={{
                    fontFamily: "inherit",
                    lineHeight: 1.1,
                  }}
                />
              </div>

              <motion.p
                initial={shouldReduceMotion ? {} : { opacity: 0, y: 14 }}
                animate={shouldReduceMotion ? {} : { opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="mt-8 sm:mt-10 text-xs sm:text-sm md:text-base font-mono font-semibold uppercase tracking-[0.34em] text-[#101010]/70"
              >
                WELCOME TO MY VIRTUAL INTRODUCTION
              </motion.p>
            </motion.div>
          </div>
        </section>
      </div>

      <PushCharacter3D
        active={!shouldReduceMotion}
        progressRef={progressRef}
        panelProgressRef={panelProgressRef}
      />
    </>
  );
};

export default OpeningScreen;

