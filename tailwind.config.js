/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        'admin-dark': '#0F172A',
        'admin-dark-hover': '#1E293B',
        'admin-dark-border': '#334155',
      },
      maxWidth: {
        '8xl': '1400px',
      },
      fontSize: {
        '2xs': ['0.625rem', { lineHeight: '0.875rem' }],
      },
    },
  },
  plugins: [],
}
