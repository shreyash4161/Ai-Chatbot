/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        abyss: '#060816',
        glow: '#6af2ff',
        flare: '#6f7cff',
        panel: '#0c1330',
        line: 'rgba(119, 146, 255, 0.16)'
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif']
      },
      boxShadow: {
        neon: '0 0 30px rgba(106, 242, 255, 0.18)',
        panel: '0 24px 80px rgba(3, 8, 30, 0.55)'
      },
      backgroundImage: {
        grid: 'linear-gradient(rgba(106, 242, 255, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(106, 242, 255, 0.05) 1px, transparent 1px)'
      }
    }
  },
  plugins: []
};
