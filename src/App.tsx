import React, { useCallback, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import AOS from "aos";
import "aos/dist/aos.css";
import { Navbar } from "./components/Navbar";
import { OpeningScreen } from "./components/OpeningScreen";
import { Hero } from "./components/Hero";
import AboutGrid from "./components/AboutGrid";
import Projects from "./components/Projects";
import ClientReview from "./components/ClientReview";
import ExperienceCard from "./components/ExperienceCard";
import ApprochCard from "./components/ApprochCard";
import Footer from "./components/Footer";
import CareerCircuit from "./components/CareerCircuit";
import ExtrafazantCursor from "./components/ui/ExtrafazantCursor";

const ScrollToSection: React.FC = () => {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const element = document.getElementById(location.hash.substring(1));
      if (element) {
        element.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    }
  }, [location]);

  return null;
};

export function App() {
  const [introRevealed, setIntroRevealed] = useState(false);

  const handleRevealChange = useCallback((revealed: boolean) => {
    setIntroRevealed(revealed);
  }, []);

  useEffect(() => {
    AOS.init({
      duration: 800,
      easing: "ease-out-cubic",
      once: true,
      offset: 40,
    });
  }, []);

  return (
    <div className="min-h-screen bg-[#F4F4F4] text-[#101010] selection:bg-[#101010] selection:text-[#B9F12F] relative overflow-x-clip">
      <ExtrafazantCursor />
      <Navbar hidden={!introRevealed} />
      <ScrollToSection />

      <main className="relative z-10">
        <OpeningScreen onRevealChange={handleRevealChange}>
          <Hero />
        </OpeningScreen>
        <AboutGrid />
        <CareerCircuit />
        <Projects />
        <ClientReview />
        <ExperienceCard />
        <ApprochCard />
      </main>

      <Footer />
    </div>
  );
}

export default App;

