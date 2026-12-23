import React, { useRef, useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useReducedMotion } from "../../utils/motion";
import { cn } from "../../utils/cn";

export interface SkillTileItem {
  name: string;
  category?: string;
  featured?: boolean;
}

export interface FloatTilesProps {
  skills: SkillTileItem[];
  className?: string;
}

export const FloatTiles: React.FC<FloatTilesProps> = ({ skills, className }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (shouldReduceMotion) return;
    const handlePointerMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const x = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      const y = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
      setMouseOffset({
        x: Math.max(-1, Math.min(1, x)),
        y: Math.max(-1, Math.min(1, y)),
      });
    };

    const container = containerRef.current;
    if (container) {
      container.addEventListener("mousemove", handlePointerMove, { passive: true });
    }
    return () => {
      if (container) {
        container.removeEventListener("mousemove", handlePointerMove);
      }
    };
  }, [shouldReduceMotion]);

  return (
    <div
      ref={containerRef}
      className={cn("w-full relative py-6 px-2 sm:px-4", className)}
      style={{ perspective: 1000 }}
    >
      {/* Responsive layout: Flexible tactile wrap on desktop, clean grid on mobile */}
      <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 max-w-5xl mx-auto">
        {skills.map((skill, index) => {
          // Varied floating parameters for organic physical drift
          const floatDuration = 4 + (index % 5) * 0.8;
          const floatDelay = (index % 7) * 0.3;
          const driftY = (index % 2 === 0 ? 1 : -1) * (5 + (index % 4) * 2);

          // Subtle tilt offset based on tile position
          const tiltX = shouldReduceMotion ? 0 : mouseOffset.y * -8;
          const tiltY = shouldReduceMotion ? 0 : mouseOffset.x * 8;

          const isAccent = index % 5 === 0;

          return (
            <motion.div
              key={skill.name}
              initial={shouldReduceMotion ? {} : { opacity: 0, y: 15 }}
              whileInView={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              animate={
                shouldReduceMotion
                  ? {}
                  : {
                      y: [0, driftY, 0],
                      rotateX: tiltX,
                      rotateY: tiltY,
                    }
              }
              transition={
                shouldReduceMotion
                  ? { duration: 0.2 }
                  : {
                      y: {
                        duration: floatDuration,
                        repeat: Infinity,
                        repeatType: "reverse",
                        ease: "easeInOut",
                        delay: floatDelay,
                      },
                      rotateX: { duration: 0.3, ease: "easeOut" },
                      rotateY: { duration: 0.3, ease: "easeOut" },
                    }
              }
              whileHover={
                shouldReduceMotion
                  ? {}
                  : {
                      scale: 1.08,
                      y: -6,
                      transition: { duration: 0.2 },
                    }
              }
              className={cn(
                "group relative select-none rounded-full px-5 py-2.5 sm:px-6 sm:py-3 cursor-default transition-all duration-300",
                "border shadow-sm flex items-center gap-2.5",
                isAccent
                  ? "bg-[#101010] border-[#101010] text-[#F4F4F4] hover:scale-105"
                  : "bg-white border-[#101010]/10 text-[#101010] hover:border-[#101010]/30 hover:bg-[#F4F4F4]"
              )}
            >
              {/* Subtle indicator dot */}
              <span
                className={cn(
                  "w-1.5 h-1.5 rounded-full transition-transform duration-300 group-hover:scale-150",
                  isAccent ? "bg-[#B9F12F]" : "bg-[#101010]/40 group-hover:bg-[#101010]"
                )}
                aria-hidden="true"
              />
              <span className="text-xs sm:text-sm font-semibold tracking-wide">
                {skill.name}
              </span>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default FloatTiles;
