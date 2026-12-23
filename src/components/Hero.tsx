import { motion } from "framer-motion";
import { useReducedMotion } from "../utils/motion";
import { IconArrowUpRight, IconSparkles } from "@tabler/icons-react";
import AnimatedTextRotator from "./ui/AnimatedTextRotator";

const MARQUEE_TECH = [
  "React",
  "Next.js",
  "TypeScript",
  "Node.js",
  "Express",
  "MongoDB",
  "Tailwind CSS",
  "Three.js",
  "Firebase",
  "GCP",
  "REST APIs",
  "MERN Stack",
];

export function Hero() {
  const shouldReduceMotion = useReducedMotion();

  const rotatingTitles = [
    "Full-Stack Tech Lead",
    "Senior Full-Stack Engineer",
    "Technical Head",
  ];

  const duplicatedTech = [...MARQUEE_TECH, ...MARQUEE_TECH, ...MARQUEE_TECH];

  return (
    <header
      id="home"
      className="relative min-h-screen w-full flex flex-col justify-between items-center px-4 sm:px-6 lg:px-8 pt-32 pb-12 overflow-hidden bg-[#F4F4F4] text-[#101010]"
    >
      <div className="relative z-10 max-w-6xl mx-auto flex flex-col items-center text-center my-auto">
        {/* Extrafazant Eyebrow */}
        <motion.div
          initial={shouldReduceMotion ? {} : { opacity: 0, y: 16 }}
          animate={shouldReduceMotion ? {} : { opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#101010]/5 border border-[#101010]/10 text-[#101010] eyebrow-l mb-8"
        >
          <IconSparkles size={13} className="text-[#101010]" />
          <span>welcome to my portfolio</span>
        </motion.div>

        {/* Extrafazant Massive Display Heading (heading-xxl) */}
        <motion.h1
          initial={shouldReduceMotion ? {} : { opacity: 0, y: 28 }}
          animate={shouldReduceMotion ? {} : { opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="heading-xxl max-w-5xl text-[#101010] select-none"
        >
          <span className="block font-light text-[#101010]/80">
            Hi, Myself
          </span>
          <span className="block font-black tracking-[-0.05em] text-[#101010]">
            Aniket Saha
          </span>
        </motion.h1>

        {/* Sub-Headline with Animated Text Rotator */}
        <motion.div
          initial={shouldReduceMotion ? {} : { opacity: 0, y: 20 }}
          animate={shouldReduceMotion ? {} : { opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="mt-6 sm:mt-8 text-2xl sm:text-3xl md:text-4xl font-semibold text-[#101010] flex flex-wrap items-center justify-center gap-2"
        >
          <span className="text-[#101010]/70 font-light">I am a</span>
          <AnimatedTextRotator
            words={rotatingTitles}
            interval={3200}
            className="text-[#101010] border-b-2 border-[#101010] pb-0.5 font-bold tracking-tight"
            wordClassName="text-[#101010]"
          />
        </motion.div>

        {/* Supporting Copy */}
        <motion.p
          initial={shouldReduceMotion ? {} : { opacity: 0, y: 20 }}
          animate={shouldReduceMotion ? {} : { opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="mt-6 sm:mt-8 max-w-2xl text-base sm:text-lg md:text-xl text-[#101010]/70 leading-relaxed font-normal paraStyle"
        >
          Senior Full-Stack Engineer &amp; Technical Lead with 3+ years of experience building scalable MERN stack architectures and leading engineering teams.
        </motion.p>

        {/* Extrafazant-style CTA Button (btn-link with circular arrow) */}
        <motion.div
          initial={shouldReduceMotion ? {} : { opacity: 0, y: 20 }}
          animate={shouldReduceMotion ? {} : { opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="mt-10 sm:mt-12"
        >
          <a
            href="#project"
            className="group inline-flex items-center gap-4 pl-8 pr-3 py-3 rounded-full bg-[#101010] text-[#F4F4F4] font-bold text-base sm:text-lg tracking-tight shadow-[0_12px_30px_rgba(0,0,0,0.18)] hover:bg-[#202020] hover:scale-105 active:scale-95 transition-all duration-300"
          >
            <span className="draw-line-hover">See my works</span>
            <span className="w-10 h-10 rounded-full bg-[#B9F12F] text-[#101010] flex items-center justify-center transition-transform duration-300 group-hover:rotate-45">
              <IconArrowUpRight size={20} stroke={2.5} />
            </span>
          </a>
        </motion.div>
      </div>

      {/* Extrafazant Marquee Banner (hero_clients) */}
      <div className="w-full mt-16 pt-8 border-t border-[#101010]/10 overflow-hidden select-none">
        <motion.div
          animate={
            shouldReduceMotion
              ? {}
              : {
                  x: ["0%", "-50%"],
                }
          }
          transition={
            shouldReduceMotion
              ? {}
              : {
                  x: {
                    repeat: Infinity,
                    repeatType: "loop",
                    duration: 35,
                    ease: "linear",
                  },
                }
          }
          className="flex items-center gap-10 whitespace-nowrap w-max"
        >
          {duplicatedTech.map((tech, i) => (
            <div key={`${tech}-${i}`} className="flex items-center gap-10">
              <span className="text-xs sm:text-sm font-mono font-bold tracking-[0.25em] text-[#101010]/40 uppercase hover:text-[#101010] transition-colors">
                {tech}
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#101010]/20" />
            </div>
          ))}
        </motion.div>
      </div>

      {/* Extrafazant Scroll Indicator */}
      <div className="mt-8 flex flex-col items-center gap-1.5 pointer-events-none opacity-40">
        <span className="text-[10px] uppercase tracking-[0.3em] font-mono font-bold text-[#101010]">
          Scroll
        </span>
        <div className="w-0.5 h-6 bg-[#101010]/20 rounded-full overflow-hidden">
          <motion.div
            animate={shouldReduceMotion ? {} : { y: [-24, 24] }}
            transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
            className="w-full h-3 bg-[#101010]"
          />
        </div>
      </div>
    </header>
  );
}

export default Hero;
