import React from "react";
import { motion } from "framer-motion";
import { useReducedMotion } from "../utils/motion";
import { GlobeCard } from "./ui/aboutgrid/GlobeCard";
import FloatTiles, { SkillTileItem } from "./ui/FloatTiles";
import { IconTerminal2, IconWorld, IconUserCheck } from "@tabler/icons-react";

const ALL_SKILLS: SkillTileItem[] = [
  // Core Languages & Frontend
  { name: "JavaScript", featured: true },
  { name: "TypeScript", featured: true },
  { name: "React", featured: true },
  { name: "Next.js", featured: true },
  { name: "Node.js", featured: true },
  { name: "Express", featured: true },
  { name: "MongoDB", featured: true },
  { name: "React Native", featured: true },
  { name: "Redux" },
  { name: "Tailwind", featured: true },
  { name: "Firebase" },
  { name: "GCP" },
  // Core Engineering & Tools
  { name: "HTML5" },
  { name: "CSS3" },
  { name: "Java" },
  { name: "RESTful APIs", featured: true },
  { name: "Git" },
  { name: "GitHub" },
  { name: "VPS Hosting" },
  { name: "CI/CD" },
  { name: "Postman" },
  { name: "Webpack" },
  { name: "Razorpay" },
  { name: "MERN Stack", featured: true },
];

export const AboutGrid: React.FC = () => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section id="about" className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto bg-[#F4F4F4] text-[#101010]">
      {/* Top Editorial Grid: Profile Statement & Portrait */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch mb-16">
        {/* Candidate Profile Card */}
        <motion.div
          initial={shouldReduceMotion ? {} : { opacity: 0, y: 24 }}
          whileInView={shouldReduceMotion ? {} : { opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-7 rounded-[2.5rem] p-8 sm:p-12 bg-white border border-[#101010]/10 shadow-[0_15px_35px_rgba(0,0,0,0.04)] flex flex-col justify-between relative overflow-hidden"
        >
          <div className="flex items-center gap-2 text-[#101010] eyebrow-l mb-8">
            <IconUserCheck size={16} />
            <span>Engineering Profile</span>
          </div>

          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-8 z-10">
            {/* Candidate Cutout Image */}
            <div className="relative shrink-0 group">
              <div className="w-40 h-40 sm:w-48 sm:h-48 rounded-[2rem] overflow-hidden bg-[#101010] shadow-md flex items-end justify-center">
                <img
                  src="/myself.png"
                  alt="me"
                  className="w-full h-full object-cover object-top scale-105 group-hover:scale-110 transition-transform duration-500"
                  loading="lazy"
                />
              </div>
              <div className="absolute -bottom-2 -right-2 px-3 py-1 rounded-full bg-[#101010] text-[#F4F4F4] font-mono font-bold text-[11px] tracking-wide shadow-sm">
                Kolkata, IN
              </div>
            </div>

            {/* Biography Copy */}
            <div className="flex-1 text-center sm:text-left">
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#101010] headingStyle tracking-[-0.03em] mb-4 leading-tight">
                Architecting digital solutions from Kolkata to the world.
              </h2>
              <p className="text-sm sm:text-base text-[#101010]/75 leading-relaxed font-normal paraStyle">
                Senior Full-Stack Engineer &amp; Technical Lead based in Kolkata, India. I architect and ship scalable MERN stack systems, lead engineering teams, design low-latency RESTful APIs, and build cross-platform products for web and mobile.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Global Time Zone Flexibility Card */}
        <motion.div
          initial={shouldReduceMotion ? {} : { opacity: 0, y: 24 }}
          whileInView={shouldReduceMotion ? {} : { opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5 rounded-[2.5rem] p-6 sm:p-8 bg-white border border-[#101010]/10 shadow-[0_15px_35px_rgba(0,0,0,0.04)] flex flex-col justify-between relative overflow-hidden"
        >
          <div className="flex items-center gap-2 text-[#101010] eyebrow-l mb-4">
            <IconWorld size={16} />
            <span>Global Collaboration</span>
          </div>

          <div>
            <h3 className="text-xl sm:text-2xl font-bold text-[#101010] headingStyle tracking-tight mb-2">
              I am also very flexible about time region.
            </h3>
            <p className="text-xs sm:text-sm text-[#101010]/70 mb-4 paraStyle">
              Synchronous alignment with global teams across US, UK, APAC and IST timezones.
            </p>
          </div>

          {/* Interactive Globe Container */}
          <div className="h-[220px] sm:h-[260px] w-full flex items-center justify-center relative overflow-hidden rounded-2xl bg-[#101010]">
            <GlobeCard />
          </div>
        </motion.div>
      </div>

      {/* Tech Expertise Area with Floating Tiles */}
      <motion.div
        initial={shouldReduceMotion ? {} : { opacity: 0, y: 30 }}
        whileInView={shouldReduceMotion ? {} : { opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-[2.5rem] p-8 sm:p-12 bg-white border border-[#101010]/10 shadow-[0_15px_35px_rgba(0,0,0,0.04)] text-center relative overflow-hidden"
      >
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#101010]/5 border border-[#101010]/10 text-[#101010] eyebrow-l mb-4">
          <IconTerminal2 size={14} />
          <span>Interactive Skills Radar</span>
        </div>

        <h2 className="text-3xl sm:text-5xl md:text-6xl font-extrabold text-[#101010] headingStyle tracking-[-0.03em] mb-4">
          My tech expertise
        </h2>
        <p className="text-sm sm:text-base text-[#101010]/75 max-w-xl mx-auto mb-10 paraStyle">
          Hover or tap on any floating technology tile to explore the verified toolset I use to build production systems.
        </p>

        {/* Float Tile Interactive Component */}
        <FloatTiles skills={ALL_SKILLS} />
      </motion.div>
    </section>
  );
};

export default AboutGrid;
