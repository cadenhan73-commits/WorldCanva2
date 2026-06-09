/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        accent: '#7C6AF7',
        page: '#111111',
        chrome: '#1a1a1a',
        panel: '#1e1e1e',
        border: '#2a2a2a',
      },
    },
  },
  plugins: [],
}
