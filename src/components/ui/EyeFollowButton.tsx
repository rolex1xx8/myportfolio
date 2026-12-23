import React, { useEffect, useRef, useState, useMemo } from "react";
import { motion } from "framer-motion";
import { useReducedMotion } from "../../utils/motion";
import { cn } from "../../utils/cn";

export interface EyeFollowButtonProps {
  text: string;
  onClick?: () => void;
  href?: string;
  className?: string;
  variant?: "primary" | "outline";
  eyeSize?: number;
  pupilSize?: number;
  type?: "button" | "submit" | "reset";
}

export const EyeFollowButton: React.FC<EyeFollowButtonProps> = ({
  text,
  onClick,
  href,
  className,
  variant = "primary",
  eyeSize = 26,
  pupilSize = 9,
  type = "button",
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [leftPupil, setLeftPupil] = useState({ x: 0, y: 0 });
  const [rightPupil, setRightPupil] = useState({ x: 0, y: 0 });
  const [isBlinking, setIsBlinking] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  // Max distance pupil can move inside eye
  const maxDistance = useMemo(
    () => ((eyeSize - pupilSize) / 2) * 0.85,
    [eyeSize, pupilSize]
  );

  // Periodic blinking
  useEffect(() => {
    if (shouldReduceMotion) return;
    const interval = setInterval(() => {
      setIsBlinking(true);
      setTimeout(() => setIsBlinking(false), 180);
    }, 3400);
    return () => clearInterval(interval);
  }, [shouldReduceMotion]);

  // Mouse tracking
  useEffect(() => {
    if (shouldReduceMotion) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const mouseX = e.clientX - centerX;
      const mouseY = e.clientY - centerY;

      const calcPupil = (offsetX: number) => {
        const relX = mouseX - offsetX;
        const relY = mouseY;
        const dist = Math.sqrt(relX * relX + relY * relY);
        if (dist === 0) return { x: 0, y: 0 };
        const clampedDist = Math.min(dist, maxDistance);
        const angle = Math.atan2(relY, relX);
        return {
          x: Math.cos(angle) * clampedDist,
          y: Math.sin(angle) * clampedDist,
        };
      };

      setLeftPupil(calcPupil(-6));
      setRightPupil(calcPupil(6));
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [maxDistance, shouldReduceMotion]);

  const eyeElements = (
    <div
      ref={containerRef}
      className="inline-flex items-center gap-[4px] px-1 py-0.5 select-none"
      aria-hidden="true"
    >
      {/* Left Eye */}
      <div
        className="rounded-full overflow-hidden flex items-center justify-center bg-[#0B3048]"
        style={{ width: eyeSize, height: eyeSize }}
      >
        <motion.div
          className="rounded-full w-full h-full bg-[#0B3048] flex items-center justify-center relative"
          animate={{ scaleY: isBlinking ? 0.15 : 1 }}
          transition={{ duration: 0.1, ease: "easeInOut" }}
        >
          {/* Sclera dot */}
          <div className="absolute inset-[2px] rounded-full bg-[#F2F0E9] flex items-center justify-center">
            {/* Pupil */}
            <motion.div
              className="rounded-full bg-[#0B3048]"
              style={{ width: pupilSize, height: pupilSize }}
              animate={shouldReduceMotion ? { x: 0, y: 0 } : { x: leftPupil.x, y: leftPupil.y }}
              transition={{ type: "spring", stiffness: 220, damping: 18 }}
            />
          </div>
        </motion.div>
      </div>

      {/* Right Eye */}
      <div
        className="rounded-full overflow-hidden flex items-center justify-center bg-[#0B3048]"
        style={{ width: eyeSize, height: eyeSize }}
      >
        <motion.div
          className="rounded-full w-full h-full bg-[#0B3048] flex items-center justify-center relative"
          animate={{ scaleY: isBlinking ? 0.15 : 1 }}
          transition={{ duration: 0.1, ease: "easeInOut" }}
        >
          {/* Sclera dot */}
          <div className="absolute inset-[2px] rounded-full bg-[#F2F0E9] flex items-center justify-center">
            {/* Pupil */}
            <motion.div
              className="rounded-full bg-[#0B3048]"
              style={{ width: pupilSize, height: pupilSize }}
              animate={shouldReduceMotion ? { x: 0, y: 0 } : { x: rightPupil.x, y: rightPupil.y }}
              transition={{ type: "spring", stiffness: 220, damping: 18 }}
            />
          </div>
        </motion.div>
      </div>
    </div>
  );

  const baseClasses = cn(
    "group relative inline-flex items-center justify-center gap-3 rounded-full font-medium transition-all duration-200 cursor-pointer text-sm sm:text-base tracking-wide focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B9F12F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B3048]",
    variant === "primary"
      ? "bg-[#B9F12F] text-[#0B3048] hover:bg-[#a6db24] hover:shadow-[0_0_24px_rgba(185,241,47,0.45)] px-6 py-3 font-bold"
      : "bg-transparent text-[#F2F0E9] border border-[rgba(242,240,233,0.3)] hover:border-[#B9F12F] hover:text-[#B9F12F] px-5 py-2.5",
    className
  );

  if (href) {
    return (
      <a href={href} className={baseClasses} onClick={onClick}>
        <span>{text}</span>
        {eyeElements}
      </a>
    );
  }

  return (
    <button type={type} className={baseClasses} onClick={onClick}>
      <span>{text}</span>
      {eyeElements}
    </button>
  );
};

export default EyeFollowButton;
