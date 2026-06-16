/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: '1rem',
        sm: '1.25rem',
        lg: '1.5rem',
        xl: '2rem',
      },
      screens: {
        '2xl': '1120px',
      },
    },
    extend: {
      colors: {
        background: '#F5F7FA',
        surface: '#FFFFFF',
        surfaceMuted: '#EEF2F7',
        border: '#E5E7EB',
        navy: '#0B1D3A',
        text: {
          primary: '#0B1D3A',
          secondary: '#4B5563',
          muted: '#6B7280',
        },
        brand: {
          50: '#FFFBEB',
          100: '#FEF3C7',
          200: '#FDE68A',
          300: '#FCD34D',
          400: '#FFC220',
          500: '#EAB308',
          600: '#CA9A00',
          700: '#A37800',
          800: '#7C5A00',
          900: '#553D00',
        },
        accent: {
          50: '#E6F7F8',
          100: '#C0ECF0',
          200: '#85D8DF',
          300: '#4AC3CC',
          400: '#1AAEBB',
          500: '#009CA6',
          600: '#007E87',
          700: '#00616A',
          800: '#00454C',
          900: '#002C31',
        },
        performance: '#3A4D6A',
        energy: '#FF6A00',
        // Workout category colors
        chest: '#0B1D3A',
        back: '#FFC220',
        legs: '#3A4D6A',
        cardio: '#009CA6',
        core: '#FF6A00',
        rest: '#6B7280',
        success: '#22C55E',
        warning: '#F59E0B',
        danger: '#EF4444',
        info: '#0EA5E9',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Manrope', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 8px 24px rgba(11, 29, 58, 0.08)',
        card: '0 8px 24px rgba(11, 29, 58, 0.08)',
        insetSoft: 'inset 0 1px 0 rgba(255, 255, 255, 0.8)',
      },
      borderRadius: {
        xl: '1rem',
        '2xl': '1.25rem',
        '3xl': '1.75rem',
        '3.5': '0.875rem',
      },
      spacing: {
        13: '3.25rem',
        18: '4.5rem',
        88: '22rem',
      },
      width: {
        13: '3.25rem',
        '5.5': '1.375rem',
      },
      height: {
        13: '3.25rem',
        '5.5': '1.375rem',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: 0, transform: 'translateY(8px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        countPulse: {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.18)' },
        },
      },
      animation: {
        fadeUp: 'fadeUp 240ms ease-out',
        countPulse: 'countPulse 1s ease-in-out infinite',
      },
      maxWidth: {
        app: '1120px',
      },
    },
  },
  plugins: [],
};
