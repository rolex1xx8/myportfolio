import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { IconMessageHeart, IconQuote } from "@tabler/icons-react";
import { testimonials } from "../data/testimonialsData";

export const ClientReview: React.FC = () => {
  const shouldReduceMotion = useReducedMotion();
  const [isPaused, setIsPaused] = useState(false);

  const duplicatedTestimonials = [...testimonials, ...testimonials];

  return (
    <section id="reviews" className="py-28 px-4 sm:px-6 lg:px-8 bg-[#101010] text-[#F4F4F4] overflow-hidden border-t border-white/5">
      {/* Section Header */}
      <div className="text-center max-w-3xl mx-auto mb-20">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-[#F4F4F4] eyebrow-l mb-6">
          <IconMessageHeart size={14} className="text-[#B9F12F]" />
          <span>Client Testimonials</span>
        </div>
        <h2 className="heading-xl text-[#F4F4F4]">
          <span className="font-light">Reviews</span>
          <span className="font-black text-[#F4F4F4]"> from satisfied clients</span>
        </h2>
        <p className="mt-5 text-base sm:text-lg text-[#F4F4F4]/70 paraStyle leading-relaxed">
          Direct feedback and verified recommendations from founding teams, technical partners, and enterprise clients.
        </p>
      </div>

      {/* Infinite Horizontal Carousel */}
      <div
        className="relative w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,white_8%,white_92%,transparent)]"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <motion.div
          className="flex gap-8 w-max py-4"
          animate={
            shouldReduceMotion || isPaused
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
                    duration: 45,
                    ease: "linear",
                  },
                }
          }
        >
          {duplicatedTestimonials.map((item, idx) => (
            <div
              key={`${item.name}-${idx}`}
              className="w-[360px] sm:w-[460px] shrink-0 rounded-[2.5rem] p-8 sm:p-10 bg-[#181818] border border-white/10 shadow-2xl flex flex-col justify-between transition-all duration-300 group hover:border-white/20"
            >
              <div>
                <IconQuote className="text-[#B9F12F] w-10 h-10 mb-6 opacity-80 group-hover:scale-110 transition-transform duration-300" />
                <p className="text-sm sm:text-base text-[#F4F4F4]/85 leading-relaxed italic font-normal paraStyle mb-8">
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>

              <div className="pt-6 border-t border-white/10 flex items-center justify-between">
                <div>
                  <h4 className="text-base sm:text-lg font-bold text-[#F4F4F4] headingStyle">
                    {item.name}
                  </h4>
                  <p className="text-xs sm:text-sm text-[#F4F4F4]/60 font-mono font-medium">
                    {item.title}
                  </p>
                </div>
                <span className="w-8 h-8 rounded-full bg-[#101010] border border-white/15 flex items-center justify-center text-xs font-bold text-[#B9F12F]">
                  ★
                </span>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default ClientReview;
