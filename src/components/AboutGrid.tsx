import { GlobeCard } from "./ui/aboutgrid/GlobeCard";
import FloatTiles from "./ui/FloatTiles";

const AboutGrid = () => {
  return (
    <main className="px-4 sm:px-[3vmax] py-[6vmax] bg-pearl text-midnight" id="about">
      <div className="flex flex-col md:flex-row gap-2">
        <div className="flex flex-col items-center gap-4 md:gap-[1.6vmax] border border-midnight/20 px-4 md:px-[2vmin] py-4 md:py-[1.5vmin] rounded-lg">
          <img
            src="/myself.png"
            alt="me"
            className="max-w-[60vw] sm:max-w-[40vw] md:max-w-[25vmax] lg:max-w-[20vmax]"
          />
          <p className="text-sm sm:text-base md:text-[1.6vmax] font-medium text-midnight text-center lg:leading-[2vmax]">
            Senior Full-Stack Engineer & Technical Lead based in Kolkata, India. I architect and ship scalable MERN stack systems, lead engineering teams, design low-latency RESTful APIs, and build cross-platform products for web and mobile.
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex flex-col items-center gap-4 border border-midnight/20 px-4 py-6 rounded-lg">
            <h2 className="text-lg sm:text-xl md:text-[1.6vmax] font-medium text-midnight text-center">
              My tech expertise
            </h2>
            <FloatTiles
              skills={[
                  { name: "JavaScript" },
                  { name: "TypeScript" },
                  { name: "React" },
                  { name: "Next.js" },
                  { name: "Node.js" },
                  { name: "Express" },
                  { name: "MongoDB" },
                  { name: "React Native" },
                  { name: "Redux" },
                  { name: "Tailwind" },
                  { name: "Firebase" },
                  { name: "GCP" },
                  { name: "HTML5" },
                  { name: "CSS3" },
                  { name: "Java" },
                  { name: "RESTful APIs" },
                  { name: "Git" },
                  { name: "GitHub" },
                  { name: "VPS Hosting" },
                  { name: "CI/CD" },
                  { name: "Postman" },
                  { name: "Webpack" },
                  { name: "Razorpay" },
                  { name: "MERN Stack" },
              ]}
            />
          </div>
          <div className="flex-1 overflow-hidden flex flex-col items-center gap-[2vmin] bg-midnight px-[2vmin] py-[1.5vmin] rounded-lg">
            <h2 className="text-sm sm:text-base md:text-[1.6vmax] font-medium text-pearl text-center">
              I am also very flexible about time region.
            </h2>
            <GlobeCard />
          </div>
        </div>
      </div>
    </main>
  );
};

export default AboutGrid;
