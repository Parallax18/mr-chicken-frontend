/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        white:      '#EDEDEC',
        bg:         '#0F0F0F',
        surface:    '#171717',
        surfaceAlt: '#1F1F1F',
        border:     '#2A2A2A',
        muted:      '#6B6B6B',
        dim:        '#404040',
        accent:     '#F97316',
        accentHover:'#EA6B0D',
        success:    '#4ADE80',
        warning:    '#FBBF24',
        danger:     '#F87171',
        info:       '#818CF8',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
    },
  },
  plugins: [],
}
