import React, { useEffect, useState, useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "../../utils/motion";
import { cn } from "../../utils/cn";

export interface AnimatedTextRotatorProps {
  words: string[];
  interval?: number; // duration in ms between word changes (default 3200ms)
  className?: string;
  wordClassName?: string;
}

export const AnimatedTextRotator: React.FC<AnimatedTextRotatorProps> = ({
  words,
  interval = 3200,
  className,
  wordClassName,
}) => {
  const [index, setIndex] = useState(0);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!words || words.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % words.length);
    }, interval);
    return () => clearInterval(timer);
  }, [words, interval]);

  const currentWord = words[index % words.length] || "";
  const characters = useMemo(() => Array.from(currentWord), [currentWord]);

  // Find maximum length among words to ensure the container reserves enough space
  const longestWord = useMemo(
    () => words.reduce((a, b) => (a.length > b.length ? a : b), ""),
    [words]
  );

  return (
    <span
      className={cn(
        "relative inline-flex items-center justify-center overflow-hidden font-bold align-baseline",
        className
      )}
      aria-label={currentWord}
    >
      {/* Invisible placeholder for longest word to guarantee ZERO Cumulative Layout Shift */}
      <span className="invisible opacity-0 select-none pointer-events-none whitespace-nowrap" aria-hidden="true">
        {longestWord}
      </span>

      <AnimatePresence mode="wait">
        <motion.span
          key={currentWord + index}
          className={cn("absolute inset-0 flex items-center justify-center whitespace-nowrap", wordClassName)}
          initial={
            shouldReduceMotion
              ? { opacity: 0 }
              : { opacity: 0, y: 16, rotateX: -45, filter: "blur(4px)" }
          }
          animate={
            shouldReduceMotion
              ? { opacity: 1 }
              : { opacity: 1, y: 0, rotateX: 0, filter: "blur(0px)" }
          }
          exit={
            shouldReduceMotion
              ? { opacity: 0 }
              : { opacity: 0, y: -16, rotateX: 45, filter: "blur(4px)" }
          }
          transition={{
            duration: 0.5,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          {characters.map((char, i) => (
            <motion.span
              key={`${char}-${i}`}
              initial={shouldReduceMotion ? {} : { opacity: 0, y: 8 }}
              animate={shouldReduceMotion ? {} : { opacity: 1, y: 0 }}
              transition={{
                delay: shouldReduceMotion ? 0 : i * 0.02,
                duration: 0.3,
                ease: "easeOut",
              }}
              className="inline-block"
            >
              {char === " " ? "\u00A0" : char}
            </motion.span>
          ))}
        </motion.span>
      </AnimatePresence>
    </span>
  );
};

export default AnimatedTextRotator;
