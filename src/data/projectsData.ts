export interface ProjectItem {
  id: string;
  title: string;
  description: string;
  uri: string;
  cover: string;
  tech: string[];
}

export const fallbackProjects: ProjectItem[] = [
  {
    id: "1hiWnLXkfdaJ3wfXCrdH",
    title: "Swaraj Travellers",
    uri: "https://www.swarajtravellers.com/",
    cover: "https://drive.google.com/thumbnail?id=1-XwRxqw3Yc2Wz86u8Ln3TY6PqJmB0Hoh&sz=w1200",
    tech: ["tailwind", "react", "github", "typescript", "framer-motion", "express", "vercel", "next"],
    description: "Swaraj Travellers is a government-recognized, top-rated tour operator based in Siliguri, India, offering a wide range of travel solutions for tourists. Specializing in destinations like Darjeeling, Dooars, Kalimpong, Sikkim, and Rajasthan, we provide an all-encompassing experience for those seeking memorable trips across India. Our company prides itself on offering hassle-free and affordable travel packages that cater to the diverse needs of our customers. Whether you're looking for well-organized tours or flexible travel arrangements, we've got you covered with packages that include rail tickets, flight bookings, and personalized bike and car rental services. We ensure that every part of your journey is taken care of, from transportation to accommodation, all at competitive prices.",
  },
  {
    id: "2ZVWefvTFRrn9YRUCTeY",
    title: "Car Decora",
    uri: "https://www.cardecora.com/",
    cover: "https://drive.google.com/thumbnail?id=1pUe4zM7J3QldlHKvdNcTC_Uqn71u2GnH&sz=w1200",
    tech: ["vite", "tailwind", "react", "github", "netlify"],
    description: "Car Decora, based in the heart of Sevoke Road, Siliguri, is a pioneer in the car accessory industry, known for offering top-tier products that blend functionality with style. With decades of experience, Car Decora has established itself as a go-to destination for car enthusiasts looking to upgrade their vehicles. The store provides a comprehensive selection of accessories, including state-of-the-art Android Music Systems (Two Diamond), high-performance LED Headlight Bulbs for improved road visibility, and custom-fitted Seat Covers that add both comfort and durability to your vehicle's interior. Additionally, Car Decora offers premium Speakers that deliver crystal-clear sound, stylish Alloy Wheels for an elevated aesthetic, and durable Floor Mats to protect your car's interior. For those seeking powerful sound systems, the Woofers & Amplifiers deliver unmatched audio quality. Car enthusiasts can also explore a range of Car Tail Lights, Projector Headlights, and Projector Fog Lights for enhanced safety and style. Ambiance Lights, Roof Rails, and Side Foot Steps round out the collection, ensuring Car Decora is your one-stop shop for all your automotive accessory needs.",
  },
  {
    id: "74NNlKYunOIzOlUxN3Eq",
    title: "What The Flag",
    uri: "https://firefistaniket.github.io/whattheflag/",
    cover: "https://drive.google.com/thumbnail?id=17c3ptECz22IAQ36WFtleYSQjuXZUe6-N&sz=w1200",
    tech: ["vite", "typescript", "threejs", "tailwind", "github"],
    description: "What the flag is encyclopedia of world countries. Here you can get captial city, population, currency, region e.t.c of a certain country.",
  },
  {
    id: "B8Q8XGq2W9tW6h0B8tQ8",
    title: "AnimeXhuB",
    uri: "https://firefistaniket.github.io/animexhub/",
    cover: "https://drive.google.com/thumbnail?id=1jyQFxVuOqOn74oT71C4l0T9nPJJ6yEgC&sz=w1200",
    tech: ["vite", "tailwind", "framer-motion", "react", "github"],
    description: "AnimeXhuB welcomes visitors with stunning anime imagery, offering a captivating glimpse into the world of anime. Featuring vibrant colors and dynamic designs, it sets the stage for an immersive anime experience.",
  },
  {
    id: "C9R9YHr3X0uX7i1C9uR9",
    title: "EntertainX",
    uri: "https://firefistaniket.github.io/entertainx/",
    cover: "https://drive.google.com/thumbnail?id=12Ei_7mR-BQc3zpAXItacD2Xc1uerZiDy&sz=w1200",
    tech: ["tailwind", "vite", "react", "github"],
    description: "It is an open-source movies, series, tv shows database. React, Vite, Taliwind, Redux are used in this project. The backend api is provided by TheMovieDb",
  },
  {
    id: "D0S0ZIs4Y1vY8j2D0vS0",
    title: "Weather Classic",
    uri: "https://firefistaniket.github.io/weatherclassic/",
    cover: "https://drive.google.com/thumbnail?id=1yWhenKnf8pSe57-nWpnPf1glR03tMmAs&sz=w1200",
    tech: ["github", "react"],
    description: "Weather classic is a classic weather app for checking weather report. It is created by HTML, css and javascript",
  },
  {
    id: "E1T1AJt5Z2wZ9k3E1wT1",
    title: "SMILECARE DENTAL CLINIC",
    uri: "https://drdeepanchandra.in/",
    cover: "https://drive.google.com/thumbnail?id=1cLRO6SsKlAIW77Qvssq_QgjBJ2ZNkkuG&sz=w1200",
    tech: ["react", "vite", "github", "tailwind"],
    description: "At SMILECARE DENTAL CLINIC in Tollygunge, Kolkata, patients receive comprehensive care, from routine procedures to advanced treatments, ensuring healthy, beautiful smiles in a modern and welcoming environment.",
  },
  {
    id: "F2U2BKu6A3xA0l4F2xU2",
    title: "VirtualParadise",
    uri: "https://virtualparadise-cit4.vercel.app/",
    cover: "https://drive.google.com/thumbnail?id=1Df_w1W7a_HZ7iPOuocCHDD6bVAns_RXc&sz=w1200",
    tech: ["vite", "express", "react", "tailwind", "vercel", "github"],
    description: "Explore VirtualParadise, your ultimate destination for discovering and exploring a vast collection of games. Powered by the IGDB API, VirtualParadise offers detailed game information, release dates, genres, and more. Find your next gaming adventure today!",
  },
  {
    id: "gHSiawDB8YdshfHJkmts",
    title: "Rabin's Photography",
    uri: "https://rabinsphotography.com/",
    cover: "https://drive.google.com/thumbnail?id=1vk5r4k8-jbQj8r9bwp4RU4nAln6bDeAz&sz=w1200",
    tech: ["next", "tailwind", "github", "react", "express"],
    description: "At Rabin's photography, we believe that every moment is special and deserves to be captured beautifully. With our team of experienced photographers, state-of-the-art equipment, and commitment to excellence, we strive to turn your precious moments into lasting memories.It is devloped by me with associates company Rabin's Photography.",
  },
  {
    id: "s3BtFAqh0Q12QXqwQ3v4",
    title: "Code N Creativity",
    uri: "https://codencreativity-o4ek.vercel.app/",
    cover: "https://drive.google.com/thumbnail?id=1Y7G9Z9eZLYq_Y8iEgjeDHI0fFHyuGehb&sz=w1200",
    tech: ["next", "framer-motion", "github", "tailwind", "vercel"],
    description: "Code N Creativity specialize in creating innovative solutions to help businesses thrive in the digital world. Their team of experts is dedicated to delivering high-quality web apps, mobile apps, and desktop apps tailored to meet your unique needs.",
  },
  {
    id: "uUdnKiGklQkgXpNNunb1",
    title: "Fipezo",
    uri: "https://fipezo.com/",
    cover: "https://drive.google.com/thumbnail?id=1RsoqboAeC3LOXe4v-Ljcl-ybP1jvx6rW&sz=w1200",
    tech: ["next", "express", "react", "github", "tailwind"],
    description: "Fipezo is a revolutionary online marketplace for freelancers, created by a team of passionate professionals who understand the challenges and aspirations of independent workers. Our mission is to be the go-to platform where freelancers can find meaningful projects, gain recognition for their expertise, and build lasting relationships with clients across the globe.",
  },
];
