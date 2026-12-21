/** @type {import('tailwindcss').Config} */

export const darkMode = ["class"];
export const content = [
  './pages/**/*.{ts,tsx}',
  './components/**/*.{ts,tsx}',
  './app/**/*.{ts,tsx}',
  './src/**/*.{ts,tsx}',
];
export const prefix = "";
export const theme = {
  container: {
    center: true,
    padding: "2rem",
    screens: {
      "2xl": "1400px",
    },
  },
  extend: {
    fontFamily: {
      // Legacy names now point at the redesign fonts so unconverted screens follow along.
      sans: ["DM Sans", "ui-sans-serif", "system-ui", "sans-serif"],
      heading: ["Bricolage Grotesque", "ui-sans-serif", "system-ui", "sans-serif"],
      // Colourful redesign
      display: ["Bricolage Grotesque", "ui-sans-serif", "system-ui", "sans-serif"],
      friendly: ["DM Sans", "ui-sans-serif", "system-ui", "sans-serif"],
    },
    colors: {
      // Redesign palette: green, yellow, white and black. Red is reserved for
      // primary action buttons (Find, Sign in, Start selling…).
      ago: {
        ink: { DEFAULT: "#1A1714", soft: "#332E29" },
        muted: "#5E5850",
        line: "#ECE8E1",
        sand: "#F4F2EE",
        green: { DEFAULT: "#0E7C4A", deep: "#0A5C37", soft: "#2E9466", tint: "#E3F4EA" },
        sun: { DEFAULT: "#FFC93C", soft: "#FFDE85", tint: "#FDE7B0", deep: "#6B4A00" },
        red: { DEFAULT: "#D7372B", deep: "#B3261E", soft: "#E25F55", tint: "#FBE3E1" },
      },
      // Legacy Classical names, remapped onto the redesign palette so staff
      // dashboards and any unconverted screen pick up the new look.
      // Prefer the ago-* tokens in new code.
      paper: "#FFFFFF",
      surface: "#F4F2EE",
      ink: "#1A1714",
      gold: {
        DEFAULT: "#0E7C4A",
        deep: "#0A5C37",
        light: "#2E9466",
        100: "#E3F4EA",
      },
      divider: "#E5E1DA",
      border: "hsl(var(--border))",
      input: "hsl(var(--input))",
      ring: "hsl(var(--ring))",
      background: "hsl(var(--background))",
      foreground: "hsl(var(--foreground))",
      primary: {
        DEFAULT: "hsl(var(--primary))",
        foreground: "hsl(var(--primary-foreground))",
      },
      secondary: {
        DEFAULT: "hsl(var(--secondary))",
        foreground: "hsl(var(--secondary-foreground))",
      },
      destructive: {
        DEFAULT: "hsl(var(--destructive))",
        foreground: "hsl(var(--destructive-foreground))",
      },
      muted: {
        DEFAULT: "hsl(var(--muted))",
        foreground: "hsl(var(--muted-foreground))",
      },
      accent: {
        DEFAULT: "hsl(var(--accent))",
        foreground: "hsl(var(--accent-foreground))",
      },
      popover: {
        DEFAULT: "hsl(var(--popover))",
        foreground: "hsl(var(--popover-foreground))",
      },
      card: {
        DEFAULT: "hsl(var(--card))",
        foreground: "hsl(var(--card-foreground))",
      },
    },
    borderRadius: {
      lg: "var(--radius)",
      md: "calc(var(--radius) - 0px)",
      sm: "2px",
    },
    transitionTimingFunction: {
      classical: "cubic-bezier(0.2, 0, 0, 1)",
    },
    keyframes: {
      // Redesign: success badge pop-in (used with motion-safe:)
      "ago-pop": {
        from: { transform: "scale(0.4)", opacity: "0" },
        to: { transform: "scale(1)", opacity: "1" },
      },
      "accordion-down": {
        from: { height: "0" },
        to: { height: "var(--radix-accordion-content-height)" },
      },
      "accordion-up": {
        from: { height: "var(--radix-accordion-content-height)" },
        to: { height: "0" },
      },
    },
    animation: {
      "accordion-down": "accordion-down 0.2s ease-out",
      "accordion-up": "accordion-up 0.2s ease-out",
    },
  },
};
// eslint-disable-next-line no-undef
export const plugins = [require("tailwindcss-animate")];
