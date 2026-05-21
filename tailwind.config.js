/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{vue,js,ts,jsx,tsx}',
    './components/**/*.{vue,js,ts,jsx,tsx}',
    './layouts/**/*.{vue,js,ts,jsx,tsx}',
    './pages/**/*.{vue,js,ts,jsx,tsx}',
    './plugins/**/*.{js,ts}',
    './nuxt.config.{js,ts}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Dark Premium Neon Palette
        'bg-main': '#0F0F0F',
        'bg-card': '#161616',
        'bg-elevated': '#1C1C1C',
        'brand-neon': '#5DD62C',
        'brand-dark-green': '#337418',
        'brand-neon-dim': '#3d8f1e',
        'border-subtle': '#222222',
        'border-green': '#337418',
        'text-primary': '#F0F0F0',
        'text-secondary': '#A0A0A0',
        'text-muted': '#606060',
        // Status colors
        'status-success': '#5DD62C',
        'status-warning': '#F59E0B',
        'status-error': '#EF4444',
        'status-info': '#3B82F6',
        // Channel colors
        'channel-facebook': '#1877F2',
        'channel-instagram': '#E1306C',
        'channel-google': '#4285F4',
        'channel-email': '#6366F1',
        'channel-whatsapp': '#25D366',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'neon-sm': '0 0 8px rgba(93, 214, 44, 0.3)',
        'neon-md': '0 0 16px rgba(93, 214, 44, 0.4)',
        'neon-lg': '0 0 32px rgba(93, 214, 44, 0.5)',
        'neon-glow': '0 0 20px rgba(93, 214, 44, 0.6), 0 0 40px rgba(93, 214, 44, 0.2)',
        'card': '0 1px 3px rgba(0,0,0,0.5), 0 1px 2px rgba(0,0,0,0.6)',
        'card-hover': '0 4px 12px rgba(0,0,0,0.6), 0 0 1px rgba(93, 214, 44, 0.2)',
      },
      backgroundImage: {
        'gradient-neon': 'linear-gradient(135deg, #5DD62C 0%, #337418 100%)',
        'gradient-dark': 'linear-gradient(135deg, #161616 0%, #0F0F0F 100%)',
        'gradient-card': 'linear-gradient(145deg, #1C1C1C 0%, #161616 100%)',
      },
      animation: {
        'pulse-neon': 'pulse-neon 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'slide-in': 'slideIn 0.3s ease-out',
        'fade-in': 'fadeIn 0.2s ease-out',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        'pulse-neon': {
          '0%, 100%': { boxShadow: '0 0 8px rgba(93, 214, 44, 0.3)' },
          '50%': { boxShadow: '0 0 20px rgba(93, 214, 44, 0.7)' },
        },
        slideIn: {
          from: { transform: 'translateX(-10px)', opacity: '0' },
          to: { transform: 'translateX(0)', opacity: '1' },
        },
        fadeIn: {
          from: { opacity: '0', transform: 'translateY(4px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        glow: {
          from: { textShadow: '0 0 8px rgba(93, 214, 44, 0.5)' },
          to: { textShadow: '0 0 16px rgba(93, 214, 44, 0.9), 0 0 32px rgba(93, 214, 44, 0.4)' },
        },
      },
      borderRadius: {
        'xl': '12px',
        '2xl': '16px',
        '3xl': '24px',
      },
    },
  },
  plugins: [],
}
