/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#500732',
        secondary: '#A8174E',
        accent: '#8B1538',
        surface: '#FFFFFF',
        canvas: '#F8F8FA',
        ink: '#202124',
        muted: '#6B7280',
        footer: '#0F172A',
      },
      fontFamily: {
        sans: ['Inter', 'Roboto', 'system-ui', 'sans-serif'],
        heading: ['Poppins', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
