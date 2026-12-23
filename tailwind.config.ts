import flattenColorPalette from "tailwindcss/lib/util/flattenColorPalette";
import svgToDataUri from "mini-svg-data-uri";

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./src/**/*.{ts,tsx}", "./index.html"],
  theme: {
    extend: {
      colors: {
        "midnight-teal": "#0B3048",
        "soft-pearl": "#F2F0E9",
        "neon-lime": "#B9F12F",
        primary: "var(--color-primary)",
        secondary: "var(--color-secondary)",
        accent: "var(--color-accent)",
        surface: "var(--color-surface)",
        "surface-dark": "var(--color-surface-dark)",
        "surface-light": "var(--color-surface-light)",
      },
      fontFamily: {
        display: ["Merriweather", "serif"],
        body: ["Josefin Sans", "sans-serif"],
      },
      animation: {
        marquee: "marquee 45s linear infinite",
        current: "current 0.6s linear infinite",
        spotlight: "spotlight 2s ease .75s 1 forwards",
        shimmer: "shimmer 2s linear infinite",
        scroll:
          "scroll var(--animation-duration, 40s) var(--animation-direction, forwards) linear infinite",
        up: "upper var(--animation-duration, 40s) var(--animation-direction, forwards) linear infinite",
        down: "lower var(--animation-duration, 40s) var(--animation-direction, forwards) linear infinite",
        float: "floatDrift 6s ease-in-out infinite",
        pulseGlow: "pulseGlow 3s ease-in-out infinite",
      },
      boxShadow: {
        input: `0px 2px 3px -1px rgba(0,0,0,0.1), 0px 1px 0px 0px rgba(25,28,33,0.02), 0px 0px 0px 1px rgba(25,28,33,0.08)`,
        "teal-card": "0 20px 40px -15px rgba(11, 48, 72, 0.4)",
        "lime-glow": "0 0 25px -5px rgba(185, 241, 47, 0.35)",
        "pearl-card": "0 10px 30px -10px rgba(0, 0, 0, 0.08)",
      },
      keyframes: {
        marquee: { to: { transform: "translateX(calc(-50% - 1rem))" } },
        current: { to: { backgroundPosition: "12px 12px" } },
        spotlight: {
          "0%": {
            opacity: 0,
            transform: "translate(-72%, -62%) scale(0.5)",
          },
          "100%": {
            opacity: 1,
            transform: "translate(-50%,-40%) scale(1)",
          },
        },
        shimmer: {
          from: {
            backgroundPosition: "0 0",
          },
          to: {
            backgroundPosition: "-200% 0",
          },
        },
        scroll: {
          to: {
            transform: "translate(calc(-50% - 0.5rem))",
          },
        },
        upper: {
          "0%": {
            transform: "translateY(0)",
          },
          "100%": {
            transform: "translateY(calc(60% + 0.5rem))",
          },
        },
        lower: {
          "0%": {
            transform: "translateY(calc(-60% - 0.5rem))",
          },
          "100%": {
            transform: "translateY(0)",
          },
        },
        floatDrift: {
          "0%, 100%": {
            transform: "translateY(0px) rotate(0deg)",
          },
          "50%": {
            transform: "translateY(-8px) rotate(1deg)",
          },
        },
        pulseGlow: {
          "0%, 100%": {
            opacity: "0.6",
            transform: "scale(1)",
          },
          "50%": {
            opacity: "1",
            transform: "scale(1.05)",
          },
        },
      },
    },
  },
  plugins: [
    addVariablesForColors,
    function ({ matchUtilities, theme }: any) {
      matchUtilities(
        {
          "bg-grid": (value: any) => ({
            backgroundImage: `url("${svgToDataUri(
              `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="108" height="108" fill="none" stroke="${value}"><path d="M0 .5H31.5V32"/></svg>`
            )}")`,
          }),
          "bg-grid-small": (value: any) => ({
            backgroundImage: `url("${svgToDataUri(
              `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="8" height="8" fill="none" stroke="${value}"><path d="M0 .5H31.5V32"/></svg>`
            )}")`,
          }),
          "bg-dot": (value: any) => ({
            backgroundImage: `url("${svgToDataUri(
              `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="16" height="16" fill="none"><circle fill="${value}" id="pattern-circle" cx="10" cy="10" r="1.6257413380501518"></circle></svg>`
            )}")`,
          }),
        },
        { values: flattenColorPalette(theme("backgroundColor")), type: "color" }
      );
    },
  ],
};

function addVariablesForColors({ addBase, theme }: Record<string, Function>) {
  const allColors = flattenColorPalette(theme("colors"));
  const newVars = Object.fromEntries(
    Object.entries(allColors).map(([key, val]) => [`--${key}`, val])
  );

  addBase({
    ":root": newVars,
  });
}
