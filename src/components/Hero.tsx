import { motion, useReducedMotion } from "framer-motion";
import { IconArrowUpRight } from "@tabler/icons-react";
import AnimatedTextRotator from "./ui/AnimatedTextRotator";
import EyeFollowButton from "./ui/EyeFollowButton";

export function Hero() {
  const reduce = useReducedMotion();
  const rise = (delay: number) => ({
    initial: reduce ? {} : { opacity: 0, y: 24 },
    animate: reduce ? {} : { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] as const },
  });

  return (
    <header
      id="home"
      className="relative min-h-screen w-full flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 pt-28 pb-16 overflow-hidden bg-midnight text-pearl"
    >
      <div className="absolute inset-0 bg-grid-pearl/[0.04] pointer-events-none" aria-hidden="true" />
      <div className="relative z-10 max-w-6xl mx-auto flex flex-col items-center text-center">
        <motion.p {...rise(0)} className="eyebrow-l text-pearl/70 mb-8">
          welcome to my portfolio
        </motion.p>

        <motion.h1 {...rise(0.1)} className="heading-xxl max-w-5xl">
          <span className="block font-light text-pearl/80">Hi, Myself</span>
          <span className="block text-neon">Aniket Saha</span>
        </motion.h1>

        <motion.div
          {...rise(0.25)}
          className="mt-8 text-xl sm:text-3xl md:text-4xl font-semibold flex flex-wrap items-center justify-center gap-x-3 gap-y-1"
        >
          <span className="text-pearl/70 font-light">I am a</span>
          <AnimatedTextRotator
            words={["Full-Stack Tech Lead"]}
            className="text-neon border-b-2 border-neon pb-0.5 tracking-tight"
          />
        </motion.div>

        <motion.p
          {...rise(0.35)}
          className="mt-8 max-w-2xl text-base sm:text-lg md:text-xl text-pearl/80 leading-relaxed paraStyle"
        >
          Senior Full-Stack Engineer & Technical Lead with 3+ years of experience building scalable MERN stack architectures and leading engineering teams.
        </motion.p>

        <motion.div {...rise(0.45)} className="mt-10">
          <EyeFollowButton text="See my works" href="#project" />
        </motion.div>
      </div>

      <a
        href="#about"
        aria-label="Scroll to About"
        className="absolute bottom-6 left-1/2 -translate-x-1/2 text-pearl/50 hover:text-neon transition-colors"
      >
        <IconArrowUpRight className="rotate-[135deg]" size={22} />
      </a>
    </header>
  );
}
