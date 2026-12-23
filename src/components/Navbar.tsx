import React, { useState, useEffect } from "react";
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from "framer-motion";
import { cn } from "../utils/cn";
import { IconMenu2, IconX, IconArrowUpRight } from "@tabler/icons-react";

const NAV_ITEMS = [
  { label: "About", href: "#about", index: "01" },
  { label: "Project", href: "#project", index: "02" },
  { label: "Experience", href: "#experience", index: "03" },
  { label: "Approach", href: "#approach", index: "04" },
  { label: "Contact", href: "#contact", index: "05" },
];

export function Navbar({
  className,
  hidden = false,
}: {
  className?: string;
  hidden?: boolean;
}) {
  const [activeItem, setActiveItem] = useState<string>("About");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [visible, setVisible] = useState(true);
  const { scrollYProgress } = useScroll();

  useMotionValueEvent(scrollYProgress, "change", (current) => {
    if (typeof current === "number") {
      const prev = scrollYProgress.getPrevious() ?? 0;
      const direction = current - prev;
      if (current < 0.02) {
        setVisible(true);
      } else if (direction < 0) {
        setVisible(true);
      } else {
        setVisible(false);
      }
    }
  });

  useEffect(() => {
    if (hidden) {
      setMobileMenuOpen(false);
      return;
    }
    const sectionIds = ["about", "project", "experience", "approach", "contact"];
    const observers: IntersectionObserver[] = [];

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            const matched = NAV_ITEMS.find((item) => item.href === `#${id}`);
            if (matched) setActiveItem(matched.label);
          }
        },
        { rootMargin: "-30% 0px -60% 0px" }
      );

      observer.observe(el);
      observers.push(observer);
    });

    return () => observers.forEach((obs) => obs.disconnect());
  }, [hidden]);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const isShown = !hidden && visible;

  return (
    <>
      <AnimatePresence mode="wait">
        <motion.header
          initial={{ y: -100, opacity: 0 }}
          animate={{
            y: isShown ? 0 : -100,
            opacity: isShown ? 1 : 0,
          }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          aria-hidden={hidden}
          className={cn(
            "fixed top-4 sm:top-6 inset-x-0 z-[100] px-4 sm:px-8 max-w-7xl mx-auto flex items-center justify-between pointer-events-none",
            hidden && "invisible",
            className
          )}
        >
          {/* Logo / Monogram: Extrafazant pill badge */}
          <a
            href="#home"
            className="pointer-events-auto flex items-center gap-3 px-4 py-2.5 rounded-full bg-[#101010] text-[#F4F4F4] shadow-[0_12px_30px_rgba(0,0,0,0.18)] hover:scale-105 active:scale-95 transition-all duration-300 group"
            aria-label="Home"
          >
            <span className="w-6 h-6 rounded-full bg-[#B9F12F] text-[#101010] flex items-center justify-center font-extrabold text-[11px] tracking-wider">
              AS
            </span>
            <span className="text-xs font-bold tracking-tight uppercase">
              Aniket Saha
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#B9F12F] animate-pulse hidden sm:inline-block" />
          </a>

          {/* Desktop Navigation Dock: Extrafazant minimalist pill */}
          <nav
            aria-label="Primary"
            className="hidden md:flex isolate pointer-events-auto items-center gap-1.5 p-1.5 rounded-full bg-[#101010] text-[#F4F4F4] shadow-[0_16px_40px_rgba(0,0,0,0.2)]"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeItem === item.label;
              return (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.href)}
                  className={cn(
                    "relative px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider transition-all duration-200 select-none group",
                    isActive
                      ? "text-[#101010]"
                      : "text-[#F4F4F4]/75 hover:text-[#F4F4F4]"
                  )}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeNavPill"
                      className="absolute inset-0 bg-[#F4F4F4] rounded-full -z-10 shadow-sm"
                      transition={{ type: "spring", stiffness: 450, damping: 35 }}
                    />
                  )}
                  <span className={cn(!isActive && "draw-line-hover")}>
                    {item.label}
                  </span>
                </a>
              );
            })}
          </nav>

          {/* Extrafazant-style Contact Action */}
          <div className="hidden sm:flex items-center gap-3">
            <a
              href="#contact"
              onClick={(e) => handleNavClick(e, "#contact")}
              className="pointer-events-auto group inline-flex items-center gap-2 pl-4 pr-2 py-2 rounded-full bg-[#101010] text-[#F4F4F4] text-xs font-bold uppercase tracking-wider shadow-[0_10px_25px_rgba(0,0,0,0.15)] hover:bg-[#1f1f1f] hover:scale-105 active:scale-95 transition-all duration-200"
            >
              <span>Contact</span>
              <span className="w-7 h-7 rounded-full bg-[#B9F12F] text-[#101010] flex items-center justify-center transition-transform duration-300 group-hover:rotate-45">
                <IconArrowUpRight size={15} stroke={2.5} />
              </span>
            </a>
          </div>

          {/* Mobile Menu Toggle Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden pointer-events-auto p-3 rounded-full bg-[#101010] text-[#F4F4F4] shadow-lg focus:outline-none focus:ring-2 focus:ring-[#B9F12F]"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <IconX size={20} /> : <IconMenu2 size={20} />}
          </button>
        </motion.header>
      </AnimatePresence>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-4 top-20 z-[99] md:hidden p-6 rounded-3xl bg-[#101010] text-[#F4F4F4] shadow-2xl flex flex-col gap-4 border border-white/10"
          >
            <div className="flex flex-col gap-2">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.href)}
                  className="px-4 py-3.5 rounded-2xl text-lg font-bold tracking-tight text-[#F4F4F4] hover:bg-[#F4F4F4] hover:text-[#101010] transition-all flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs opacity-40 group-hover:text-[#101010]">
                      {item.index}
                    </span>
                    <span>{item.label}</span>
                  </div>
                  <IconArrowUpRight size={18} className="opacity-60 group-hover:opacity-100" />
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default Navbar;
