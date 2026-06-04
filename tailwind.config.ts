import type { Config } from 'tailwindcss';

export default {
    content: ['./index.html', './src/**/*.{ts,tsx}'],
    theme: {
        extend: {
            boxShadow: {
                soft: '0 20px 60px rgba(16, 32, 64, 0.16)',
            },
            backgroundImage: {
                'nhs-grid':
                    'linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)',
            },
            keyframes: {
                rise: {
                    '0%': { opacity: '0', transform: 'translateY(16px) scale(0.98)' },
                    '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
                },
                glow: {
                    '0%, 100%': { opacity: '0.5', transform: 'scale(1)' },
                    '50%': { opacity: '0.8', transform: 'scale(1.05)' },
                },
            },
            animation: {
                rise: 'rise 0.5s ease-out both',
                glow: 'glow 4s ease-in-out infinite',
            },
        },
    },
    plugins: [],
} satisfies Config;