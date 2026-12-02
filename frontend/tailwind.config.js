/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        yt: {
          bg: "#0F0F0F",
          surface: "#181818",
          secondary: "#212121",
          hover: "#272727",
          border: "#303030",
          red: "#FF0033",
          text: "#FFFFFF",
          muted: "#AAAAAA",
          blue: "#3EA6FF",
          green: "#2BA640",
          gold: "#FBC02D"
        }
      },
      fontFamily: {
        sans: ['"Roboto"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif']
      }
    },
  },
  plugins: [],
}
