import React, { useRef, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "../utils/cn";

const STAGES = [
  { title: "Diploma, Electrical Engineering", place: "Elite College of Engineering & Management", when: "2016 – 2018" },
  { title: "B.Tech, Electrical Engineering", place: "Elite College of Engineering", when: "2018 – 2021" },
  { title: "Java Full Stack Certification", place: "QSpiders, Online", when: "Certification" },
  { title: "Frontend Developer Internship", place: "Webapps Software Solution, Kolkata", when: "Internship" },
  { title: "Full Stack Developer", place: "Rabin's Photography, Reboot AI, Yukin AI", when: "2023 – today" },
];

export const CareerCircuit: React.FC = () => {
  const boardRef = useRef<HTMLOListElement>(null);
  const [closed, setClosed] = useState(() => STAGES.map(() => false));

  // Series circuit: current stops at the first open switch.
  const firstOpen = closed.indexOf(false);
  const live = firstOpen === -1 ? STAGES.length : firstOpen;
  const complete = live === STAGES.length;

  const tilt = (x: number, y: number) => {
    if (boardRef.current) boardRef.current.style.transform = `rotateX(${y}deg) rotateY(${x}deg)`;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse" || window.innerWidth < 1024) return;
    const box = e.currentTarget.getBoundingClientRect();
    tilt(
      ((e.clientX - box.left) / box.width - 0.5) * 14,
      8 - ((e.clientY - box.top) / box.height - 0.5) * 10
    );
  };

  return (
    <section id="education" className="bg-[#101010] text-[#F4F4F4] py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl sm:text-5xl md:text-6xl font-extrabold headingStyle mb-4">
          From circuits to code
        </h2>
        <p className="max-w-xl text-sm sm:text-base text-[#F4F4F4]/70 paraStyle mb-12">
          I trained as an electrical engineer before I wrote software. Flip each switch in order to send
          power down the line.
        </p>

        <div onPointerMove={handlePointerMove} onPointerLeave={() => tilt(0, 0)} className="lg:[perspective:1400px] lg:py-10">
          <ol
            ref={boardRef}
            className="flex flex-col lg:flex-row lg:items-stretch lg:[transform-style:preserve-3d] transition-transform duration-200"
          >
            {STAGES.map((stage, i) => {
              const powered = i < live;
              return (
                <motion.li
                  key={stage.title}
                  initial={{ opacity: 0, rotateY: -70, y: 40 }}
                  whileInView={{ opacity: 1, rotateY: 0, y: 0 }}
                  viewport={{ once: true, margin: "-80px" }}
                  transition={{ duration: 0.7, delay: i * 0.15, ease: [0.16, 1, 0.3, 1] }}
                  className="flex flex-col lg:flex-row lg:flex-1 lg:[transform-style:preserve-3d]"
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "mx-auto h-8 w-1 lg:my-auto lg:h-1 lg:w-5 shrink-0 transition-colors duration-300",
                      i <= live
                        ? "animate-current bg-[length:12px_12px] bg-[linear-gradient(135deg,#B9F12F_25%,#4d6614_25%,#4d6614_50%,#B9F12F_50%,#B9F12F_75%,#4d6614_75%)]"
                        : "bg-white/15"
                    )}
                  />
                  <motion.div
                    animate={{ y: [0, -10, 0] }}
                    transition={{ duration: 4, delay: i * 0.4, repeat: Infinity, ease: "easeInOut" }}
                    className="flex flex-1 lg:[transform-style:preserve-3d]"
                  >
                  <button
                    type="button"
                    role="switch"
                    aria-checked={closed[i]}
                    onClick={() => setClosed((prev) => prev.map((value, j) => (j === i ? !value : value)))}
                    className={cn(
                      "flex-1 flex flex-col items-start text-left rounded-2xl border-2 p-5 transition-all duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white",
                      powered
                        ? "border-[#B9F12F] bg-[#1c2210] shadow-[0_0_35px_-8px_rgba(185,241,47,0.6)] lg:[transform:translateZ(40px)]"
                        : "border-white/15 bg-[#181818] hover:border-white/40"
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn("mb-4 flex h-7 w-12 rounded-full p-1 transition-colors", closed[i] ? "justify-end bg-[#B9F12F]" : "justify-start bg-white/20", i === live && "animate-pulse ring-2 ring-[#B9F12F]")}
                    >
                      <span className="h-5 w-5 rounded-full bg-[#101010]" />
                    </span>
                    <span className="text-xs font-bold text-[#B9F12F] mb-1">{stage.when}</span>
                    <span className="text-base font-bold leading-snug mb-2">{stage.title}</span>
                    <span className="text-xs text-[#F4F4F4]/70 leading-relaxed">{stage.place}</span>
                  </button>
                  </motion.div>
                </motion.li>
              );
            })}
          </ol>
        </div>

        <p aria-live="polite" className={cn("mt-8 text-center text-sm font-bold", complete ? "text-[#B9F12F]" : "text-[#F4F4F4]/70")}>
          {complete
            ? "Circuit complete. I'm available for full-time and remote work."
            : `${live} of ${STAGES.length} stages powered.`}
        </p>
      </div>
    </section>
  );
};

export default CareerCircuit;
