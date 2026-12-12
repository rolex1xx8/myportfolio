import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  IconBrandGithub,
  IconBrandLinkedin,
  IconMail,
  IconSparkles,
  IconX,
} from "@tabler/icons-react";
import { AnimatePresence, motion } from "framer-motion";
import EyeFollowButton from "./ui/EyeFollowButton";
import { EmailForm } from "./EmailForm";

export const Footer: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <footer
        id="contact"
        className="relative pt-32 pb-16 px-4 sm:px-6 lg:px-8 bg-[#101010] text-[#F4F4F4] border-t border-white/10 overflow-hidden"
      >
        <div className="relative z-10 flex flex-col items-center text-center max-w-4xl mx-auto mb-24">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-[#F4F4F4] eyebrow-l mb-8">
            <IconSparkles size={14} className="text-[#B9F12F]" />
            <span>Get in Touch</span>
          </div>

          <h2 className="heading-xl text-[#F4F4F4] leading-[1.02] mb-8">
            <span className="font-light">Let&apos;s build something </span>
            <span className="font-black text-[#F4F4F4]">amazing</span>
            <span> together. Connect with me.</span>
          </h2>

          <p className="text-base sm:text-xl text-[#F4F4F4]/70 paraStyle mb-12 max-w-2xl leading-relaxed">
            Reach out to me today and let&apos;s discuss how I can help you achieve your goals
          </p>

          {/* EyeFollowButton CTA */}
          <div className="hover:scale-105 transition-transform duration-300">
            <EyeFollowButton
              text="Contact me now"
              onClick={() => setIsModalOpen(true)}
              variant="primary"
              className="text-base sm:text-lg px-9 py-4 shadow-2xl"
            />
          </div>
        </div>

        {/* Bottom Bar: Copyright & Social Links with Extrafazant draw-lines */}
        <div className="relative z-10 pt-10 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-6 max-w-7xl mx-auto">
          <p className="text-sm text-[#F4F4F4]/50 font-mono">
            Copyright &copy;{new Date().getFullYear()} Aniket Saha
          </p>

          <div className="flex items-center gap-4">
            <Link
              to="mailto:sahaaniket720@gmail.com"
              className="p-3 rounded-full bg-white/5 border border-white/10 text-[#F4F4F4] hover:text-[#101010] hover:bg-[#B9F12F] hover:border-[#B9F12F] transition-all duration-300 hover:scale-110"
              aria-label="Email Aniket Saha"
            >
              <IconMail stroke={2} className="w-5 h-5" />
            </Link>
            <Link
              to="https://github.com/rolex1xx8"
              target="_blank"
              referrerPolicy="no-referrer"
              className="p-3 rounded-full bg-white/5 border border-white/10 text-[#F4F4F4] hover:text-[#101010] hover:bg-[#B9F12F] hover:border-[#B9F12F] transition-all duration-300 hover:scale-110"
              aria-label="GitHub Profile"
            >
              <IconBrandGithub stroke={2} className="w-5 h-5" />
            </Link>
            <Link
              to="https://www.linkedin.com/in/aniket-saha-536048210/"
              target="_blank"
              referrerPolicy="no-referrer"
              className="p-3 rounded-full bg-white/5 border border-white/10 text-[#F4F4F4] hover:text-[#101010] hover:bg-[#B9F12F] hover:border-[#B9F12F] transition-all duration-300 hover:scale-110"
              aria-label="LinkedIn Profile"
            >
              <IconBrandLinkedin stroke={2} className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </footer>

      {/* Accessible Contact Modal Dialog */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="fixed inset-0 bg-black/80 backdrop-blur-xl"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 20 }}
              transition={{ type: "spring", damping: 28, stiffness: 350 }}
              className="relative w-full max-w-lg bg-[#181818] rounded-[2.5rem] p-6 sm:p-10 border border-white/15 shadow-2xl z-10 max-h-[90vh] overflow-y-auto"
            >
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="absolute top-6 right-6 p-2 rounded-full bg-white/5 text-[#F4F4F4]/80 hover:text-[#B9F12F] hover:bg-white/10 transition-colors focus:outline-none focus:ring-2 focus:ring-[#B9F12F]"
                aria-label="Close contact dialog"
              >
                <IconX size={20} />
              </button>

              <EmailForm onClose={() => setIsModalOpen(false)} />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Footer;
