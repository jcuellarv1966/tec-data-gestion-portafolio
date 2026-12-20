/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        'tec-primary': '#064e73',
        'tec-primary-light': '#dbeaf7',
        'tec-border': '#e2e8f0',
        'tec-text': '#0f172a',
        'tec-muted': '#64748b',
        'tec-success': '#10b981',
        'tec-success-light': '#ecfdf5',
        'tec-danger': '#f43f5e',
        'tec-danger-light': '#fce7f3',
        'tec-warning': '#f59e0b',
        'tec-warning-light': '#fffbeb',
        'tec-teal': '#0e9f8e',
        'tec-teal-light': '#ccfbf1',
      },
      fontFamily: {
        sans: ['system-ui', 'sans-serif'],
        mono: ['ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
}
