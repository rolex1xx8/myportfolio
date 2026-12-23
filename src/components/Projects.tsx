import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useReducedMotion } from "../utils/motion";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../utils/firebase";
import { fallbackProjects, ProjectItem } from "../data/projectsData";
import { projectStories } from "../data/projectStories";
import { TECH_ICON_MAP } from "../data/techIcons";
import { IconArrowUpRight, IconBriefcase } from "@tabler/icons-react";


export const Projects: React.FC = () => {
  const [projects, setProjects] = useState<ProjectItem[]>(fallbackProjects);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    let isMounted = true;
    const fetchFirestoreProjects = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "MyProjects"));
        if (!isMounted || querySnapshot.empty) return;
        const liveList = querySnapshot.docs.map((doc) => {
          const d = doc.data();
          return {
            id: doc.id,
            title: d.title || "",
            description: d.description || "",
            uri: d.uri || "",
            cover: d.cover || "",
            tech: Array.isArray(d.tech) ? d.tech : [],
          };
        });
        if (liveList.length > 0) {
          setProjects(liveList);
        }
      } catch (err) {
        console.warn("Using offline fallback project catalog:", err);
      }
    };

    fetchFirestoreProjects();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section id="project" className="py-32 px-4 sm:px-6 lg:px-8 bg-[#101010] text-[#F4F4F4]">
      <div className="max-w-7xl mx-auto">
        {/* Extrafazant Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-24">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-[#F4F4F4] eyebrow-l mb-6">
            <IconBriefcase size={14} className="text-[#B9F12F]" />
            <span>Selected Works</span>
          </div>
          <h2 className="heading-xl text-[#F4F4F4]">
            <span className="font-light">Some of my </span>
            <span className="font-black text-[#F4F4F4]">recent projects</span>
          </h2>
          <p className="mt-6 text-base sm:text-lg text-[#F4F4F4]/70 paraStyle leading-relaxed">
            A curated collection of web applications, platforms, and digital products engineered with scalability, performance, and user-centric design.
          </p>
        </div>

        {/* Projects Grid: Extrafazant Cinematic Dark Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
          {projects.map((project, index) => {
            const formattedIndex = String(index + 1).padStart(2, "0");
            const totalCount = String(projects.length).padStart(2, "0");
            const story = projectStories[project.title];

            return (
              <motion.article
                key={project.id || project.title + index}
                initial={shouldReduceMotion ? {} : { opacity: 0, y: 30 }}
                whileInView={shouldReduceMotion ? {} : { opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.6, delay: (index % 2) * 0.12, ease: [0.16, 1, 0.3, 1] }}
                className="group rounded-[2.5rem] bg-[#181818] border border-white/10 hover:border-white/25 shadow-2xl transition-all duration-500 flex flex-col justify-between overflow-hidden"
              >
                <div>
                  {/* Media Frame */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0c0c0c] border-b border-white/10">
                    <img
                      // Google Drive returns 429 for cover requests that send a referrer
                      referrerPolicy="no-referrer"
                      src={project.cover}
                      alt={project.title}
                      loading="lazy"
                      className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
                      onError={(e) => {
                        const target = e.currentTarget;
                        target.src = "/project-cover.png";
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#181818] via-transparent to-transparent opacity-80" />

                    {/* Extrafazant Index Badge */}
                    <div className="absolute top-5 left-5">
                      <span className="px-3 py-1 rounded-full bg-[#101010]/90 backdrop-blur-md border border-white/10 text-xs font-mono font-bold text-[#F4F4F4] tracking-widest uppercase">
                        [{formattedIndex} / {totalCount}]
                      </span>
                    </div>

                    {/* Circular Live Arrow Button */}
                    <a
                      href={project.uri}
                      target="_blank"
                      rel="noreferrer"
                      className="absolute top-5 right-5 w-11 h-11 rounded-full bg-[#101010]/90 text-[#F4F4F4] group-hover:bg-[#B9F12F] group-hover:text-[#101010] backdrop-blur-md border border-white/15 flex items-center justify-center transition-all duration-300 shadow-lg group-hover:scale-110"
                      aria-label={`Visit ${project.title}`}
                    >
                      <IconArrowUpRight size={20} stroke={2.5} />
                    </a>
                  </div>

                  {/* Details */}
                  <div className="p-8 sm:p-10">
                    <h3 className="text-2xl sm:text-3xl font-extrabold text-[#F4F4F4] headingStyle mb-3">
                      <span className="draw-line-hover">{project.title}</span>
                    </h3>
                    <p className="text-sm sm:text-base text-[#F4F4F4]/70 leading-relaxed line-clamp-3 font-normal paraStyle">
                      {project.description}
                    </p>
                    {story && (
                      <details className="mt-5">
                        <summary className="cursor-pointer text-sm font-bold text-[#B9F12F]">
                          Read the story
                        </summary>
                        <dl className="mt-4 space-y-3 text-sm leading-relaxed paraStyle">
                          {[
                            ["The problem", story.problem],
                            ["What I built", story.built],
                            ["The result", story.result],
                          ].map(([label, text]) => (
                            <div key={label}>
                              <dt className="font-bold text-[#F4F4F4]">{label}</dt>
                              <dd className="text-[#F4F4F4]/70">{text}</dd>
                            </div>
                          ))}
                        </dl>
                      </details>
                    )}
                  </div>
                </div>

                {/* Bottom Metadata */}
                <div className="px-8 pb-8 sm:px-10 sm:pb-10 pt-4 border-t border-white/5 flex items-center justify-between flex-wrap gap-4">
                  <div className="flex items-center gap-2 flex-wrap">
                    {project.tech.map((t) => {
                      const info = TECH_ICON_MAP[t.toLowerCase()] || { label: t, icon: "" };
                      return (
                        <span
                          key={t}
                          title={info.label}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-[#F4F4F4]/90"
                        >
                          {info.icon && (
                            <img
                              src={info.icon}
                              alt=""
                              className="w-3.5 h-3.5 object-contain"
                            />
                          )}
                          <span>{info.label}</span>
                        </span>
                      );
                    })}
                  </div>

                  <a
                    href={project.uri}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-[#B9F12F] uppercase tracking-wider group-hover:underline"
                  >
                    <span>Launch</span>
                    <IconArrowUpRight size={14} />
                  </a>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Projects;
