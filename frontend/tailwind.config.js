/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Dark matte base and neon accents
        dark: {
          900: '#0B0B0B',
          800: '#0f1115',
          700: '#12151b',
          600: '#171a21',
        },
        surface: {
          900: 'rgba(255,255,255,0.06)',
          800: 'rgba(255,255,255,0.08)',
          700: 'rgba(255,255,255,0.12)'
        },
        neon: {
          blue: '#00C2FF',
          cyan: '#22e6ff',
          violet: '#8B5CF6',
          pink: '#FF3CAC'
        },
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
        },
        success: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
        },
        warning: {
          50: '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
          700: '#b45309',
          800: '#92400e',
          900: '#78350f',
        },
        error: {
          50: '#fef2f2',
          100: '#fee2e2',
          200: '#fecaca',
          300: '#fca5a5',
          400: '#f87171',
          500: '#ef4444',
          600: '#dc2626',
          700: '#b91c1c',
          800: '#991b1b',
          900: '#7f1d1d',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        poppins: ['Poppins', 'Inter', 'system-ui', 'sans-serif'],
        orbitron: ['Orbitron', 'Poppins', 'Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.6s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'fade-slide': 'fadeSlide 0.6s ease-out',
        'float': 'float 6s ease-in-out infinite',
        'glow': 'glow 2.4s ease-in-out infinite',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      boxShadow: {
        'soft': '0 2px 20px -3px rgba(0, 0, 0, 0.35), 0 10px 25px -2px rgba(0, 0, 0, 0.25)',
        'medium': '0 12px 40px -10px rgba(0, 0, 0, 0.5), 0 8px 20px -8px rgba(0, 0, 0, 0.35)',
        'strong': '0 20px 60px -12px rgba(0, 0, 0, 0.6), 0 8px 24px -12px rgba(0, 0, 0, 0.5)',
        'neon-blue': '0 0 0 1px rgba(0, 194, 255, 0.25), 0 0 20px rgba(0, 194, 255, 0.35)',
        'neon-violet': '0 0 0 1px rgba(139, 92, 246, 0.25), 0 0 20px rgba(139, 92, 246, 0.35)',
        'inner-glow': 'inset 0 1px 0 rgba(255,255,255,0.06), inset 0 -1px 0 rgba(0,0,0,0.4)'
      },
      dropShadow: {
        'neon': '0 0 8px rgba(34, 230, 255, 0.65)'
      },
    },
  },
  plugins: [],
}

