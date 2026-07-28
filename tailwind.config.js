/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#3d618a',
        'primary-container': '#abcffe',
        'primary-fixed-dim': '#9ec1ef',
        'on-primary': '#f7f9ff',
        'on-primary-container': '#1f466d',
        surface: '#f8f9fb',
        'surface-container-low': '#f1f4f7',
        'surface-container-lowest': '#ffffff',
        'surface-container': '#ebeef1',
        'surface-container-high': '#e4e9ec',
        'surface-dim': '#d5dbdf',
        'surface-variant': '#dee3e7',
        'on-surface': '#2d3337',
        'on-surface-variant': '#5a6064',
        outline: '#767b7f',
        'outline-variant': '#adb3b7',
        tertiary: '#4e663c',
        'tertiary-container': '#e0fdc6',
        'on-tertiary-container': '#4b6239',
        'secondary-container': '#dee3e7',
        'on-secondary-container': '#3f484c',
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'sans-serif'],
        body: ['Manrope', 'sans-serif'],
      },
      borderRadius: {
        DEFAULT: '1rem',
        lg: '2rem',
        xl: '3rem',
        full: '9999px',
      },
    },
  },
  plugins: [],
};
