import React from "react";
import { motion } from "framer-motion";
import { useReducedMotion } from "../utils/motion";
import { IconLayersLinked, IconChecklist, IconCode, IconRocket } from "@tabler/icons-react";

interface PhaseCardItem {
  phase: string;
  title: string;
  description: string;
  icon: React.ReactNode;
}

const PHASES: PhaseCardItem[] = [
  {
    phase: "Phase 1",
    title: "Planning & Strategy",
    description:
      "We define clear goals, user personas, and system architecture upfront. I map out API contracts, data models, and tech stack decisions — aligning every technical choice with your business objective before a single line of code is written.",
    icon: <IconChecklist size={26} className="text-[#101010]" />,
  },
  {
    phase: "Phase 2",
    title: "Design & Develop",
    description:
      "From pixel-perfect UI components to scalable backend services, I build iteratively with clean code standards and real-time feedback cycles. Features ship fast without sacrificing performance, accessibility, or long-term maintainability.",
    icon: <IconCode size={26} className="text-[#101010]" />,
  },
  {
    phase: "Phase 3",
    title: "Testing & Deploy",
    description:
      "Every release goes through rigorous API testing, cross-device QA, and automated checks before hitting production. I deploy via CI/CD pipelines to VPS or cloud infrastructure — ensuring zero-downtime rollouts and full observability post-launch.",
    icon: <IconRocket size={26} className="text-[#101010]" />,
  },
];

export const ApprochCard: React.FC = () => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section id="approach" className="py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto bg-[#F4F4F4] text-[#101010]">
      {/* Section Header */}
      <div className="text-center max-w-3xl mx-auto mb-20">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#101010]/5 border border-[#101010]/10 text-[#101010] eyebrow-l mb-6">
          <IconLayersLinked size={14} />
          <span>Engineering Methodology</span>
        </div>
        <h2 className="heading-xl text-[#101010]">
          <span className="font-light">My</span>
          <span className="font-black text-[#101010]"> project approch</span>
        </h2>
        <p className="mt-5 text-base sm:text-lg text-[#101010]/70 paraStyle leading-relaxed">
          A disciplined three-stage delivery framework engineered for zero-downtime launches and long-term maintainability.
        </p>
      </div>

      {/* Phase Cards: Extrafazant Step Cards with Watermark Numerals */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {PHASES.map((item, index) => {
          const watermark = `0${index + 1}`;
          return (
            <motion.div
              key={item.phase}
              initial={shouldReduceMotion ? {} : { opacity: 0, y: 30 }}
              whileInView={shouldReduceMotion ? {} : { opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, delay: index * 0.15, ease: [0.16, 1, 0.3, 1] }}
              className="group rounded-[2.5rem] p-8 sm:p-10 bg-white border border-[#101010]/10 hover:border-[#101010]/30 shadow-[0_15px_35px_rgba(0,0,0,0.04)] hover:shadow-[0_20px_45px_rgba(0,0,0,0.08)] flex flex-col justify-between transition-all duration-500 relative overflow-hidden"
            >
              {/* Watermark Numeral */}
              <div
                className="absolute -top-6 -right-3 font-mono font-black text-8xl text-[#101010]/[0.04] pointer-events-none select-none"
                aria-hidden="true"
              >
                {watermark}
              </div>

              <div>
                <div className="flex items-center justify-between mb-8">
                  <span className="px-3.5 py-1.5 rounded-full bg-[#101010]/5 border border-[#101010]/10 text-[#101010] text-xs font-mono font-bold tracking-wider uppercase">
                    {item.phase}
                  </span>
                  <div className="p-3 rounded-2xl bg-[#101010]/5 border border-[#101010]/10">
                    {item.icon}
                  </div>
                </div>

                <h3 className="text-2xl font-bold text-[#101010] headingStyle mb-4">
                  <span className="draw-line-hover">{item.title}</span>
                </h3>

                <p className="text-sm sm:text-base text-[#101010]/75 leading-relaxed font-normal paraStyle">
                  {item.description}
                </p>
              </div>

              {/* Progress Line */}
              <div className="mt-8 pt-6 border-t border-[#101010]/10 flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-[#101010]" />
                <div className="h-1 flex-1 rounded-full bg-[#101010]/10 overflow-hidden">
                  <div
                    className="h-full bg-[#101010] transition-all duration-700"
                    style={{ width: `${((index + 1) / 3) * 100}%` }}
                  />
                </div>
                <span className="text-[11px] font-mono text-[#101010]/60">0{index + 1}/03</span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
};

export default ApprochCard;
