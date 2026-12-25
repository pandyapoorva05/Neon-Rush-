/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        void: '#080811',
        surface: '#0f1020',
        cyan: {
          neon: '#00F5FF',
        },
        purple: {
          neon: '#A855F7',
        },
        pink: {
          neon: '#FF00A8',
        },
        blue: {
          electric: '#3B82F6',
        },
        red: {
          warning: '#FF3131',
        },
      },
      fontFamily: {
        display: ['Orbitron', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"Share Tech Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        'neon-blue': '0 0 20px rgba(0, 245, 255, 0.3), inset 0 0 12px rgba(0, 245, 255, 0.12)',
        'neon-pink': '0 0 20px rgba(255, 0, 168, 0.3), inset 0 0 12px rgba(255, 0, 168, 0.12)',
        'neon-purple': '0 0 20px rgba(168, 85, 247, 0.3), inset 0 0 12px rgba(168, 85, 247, 0.12)',
      },
    },
  },
  plugins: [],
};
