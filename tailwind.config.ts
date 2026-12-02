import type { Config } from "tailwindcss";

/** Reads a palette colour from the CSS variables in app/globals.css (RGB channels). */
const palette = (name: string) => `rgb(var(--color-${name}) / <alpha-value>)`;

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    // Layout classes that come from the database or admin options (e.g. lg:col-span-3 in
    // lib/admin/schemas.ts) must be visible to Tailwind or they are never generated.
    "./lib/**/*.{js,ts,jsx,tsx}",
    "./content/**/*.{js,ts}",
  ],
  theme: {
    extend: {
      colors: {
        // The six brand colours (see globals.css for the hex values and roles).
        midnight: palette("midnight"),
        deep: palette("deep"),
        dusk: palette("dusk"),
        steel: palette("steel"),
        silver: palette("silver"),
        mist: palette("mist"),
        // Admin only: Delete actions and error alerts. Never use on the public storefront.
        danger: palette("danger"),
      },
      fontFamily: {
        serif: ["var(--font-serif)", "serif"],
        sans: ["var(--font-sans)", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;