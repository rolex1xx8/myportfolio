import React from "react";
import { motion } from "framer-motion";
import { useReducedMotion } from "../utils/motion";
import { IconBriefcase, IconCalendar, IconChevronRight } from "@tabler/icons-react";

interface ExperienceItem {
  company: string;
  role: string;
  period: string;
  image: string;
  description: string;
  featured?: boolean;
}

const EXPERIENCES: ExperienceItem[] = [
  {
    company: "Yukin AI",
    role: "Full-Stack Developer (Freelance)",
    period: "Sep 2024 – Present",
    image: "/webapps-development.png",
    description:
      "Designing and documenting low-latency RESTful APIs and optimizing MongoDB database queries. Architecting and deploying responsive full-stack features with pixel-perfect UI.",
    featured: true,
  },
  {
    company: "Reboot AI",
    role: "Full-Stack Developer & Technical Head",
    period: "Aug 2024 – Jul 2026",
    image: "/website-development.png",
    description:
      "Led technical roadmaps, core system architectures, and legacy infrastructure modernizations. Established clean-code guidelines, automated testing, and engineering team leadership.",
  },
  {
    company: "Rabin's Photography",
    role: "Full Stack Web Developer",
    period: "Jun 2023 – Jul 2024",
    image: "/mobile-apps-development.png",
    description:
      "Engineered and maintained secure, high-performance web applications. Developed and optimized complex RESTful API layers to establish flawless data synchronization.",
  },
];

export const ExperienceCard: React.FC = () => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section id="experience" className="py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto bg-[#F4F4F4] text-[#101010]">
      {/* Section Header */}
      <div className="text-center max-w-3xl mx-auto mb-20">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#101010]/5 border border-[#101010]/10 text-[#101010] eyebrow-l mb-6">
          <IconBriefcase size={14} />
          <span>Career Timeline</span>
        </div>
        <h2 className="heading-xl text-[#101010]">
          <span className="font-light">My</span>
          <span className="font-black text-[#101010]"> work experience</span>
        </h2>
        <p className="mt-5 text-base sm:text-lg text-[#101010]/70 paraStyle leading-relaxed">
          Track record of technical leadership, full-stack architecture design, and production delivery.
        </p>
      </div>

      {/* Experience Cards: Extrafazant Editorial Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {EXPERIENCES.map((exp, index) => (
          <motion.div
            key={exp.company}
            initial={shouldReduceMotion ? {} : { opacity: 0, y: 30 }}
            whileInView={shouldReduceMotion ? {} : { opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.6, delay: index * 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="group rounded-[2.5rem] p-8 sm:p-10 bg-white border border-[#101010]/10 hover:border-[#101010]/30 shadow-[0_15px_35px_rgba(0,0,0,0.04)] hover:shadow-[0_20px_45px_rgba(0,0,0,0.08)] flex flex-col justify-between transition-all duration-500 relative overflow-hidden"
          >
            <div>
              <div className="flex items-center justify-between mb-6">
                <div className="w-14 h-14 rounded-2xl bg-[#101010] p-2.5 flex items-center justify-center overflow-hidden">
                  <img
                    src={exp.image}
                    alt={exp.company}
                    className="w-full h-full object-contain"
                    loading="lazy"
                  />
                </div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#101010]/5 border border-[#101010]/10 text-[#101010] text-xs font-mono font-medium">
                  <IconCalendar size={13} />
                  <span>{exp.period}</span>
                </div>
              </div>

              <h3 className="text-2xl font-bold text-[#101010] headingStyle mb-2">
                <span className="draw-line-hover">{exp.company}</span>
              </h3>

              <p className="text-sm font-semibold text-[#101010]/90 mb-4 paraStyle">
                {exp.role}
              </p>

              <p className="text-sm text-[#101010]/70 leading-relaxed font-normal paraStyle">
                {exp.description}
              </p>
            </div>

            {/* Bottom accent indicator */}
            <div className="pt-6 mt-8 border-t border-[#101010]/10 flex items-center justify-between text-xs text-[#101010] font-mono font-bold tracking-wider uppercase">
              <span>Verified Position</span>
              <IconChevronRight size={16} className="transition-transform duration-300 group-hover:translate-x-1.5" />
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

export default ExperienceCard;
