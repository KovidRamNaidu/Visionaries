/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                background: '#000000', // Pure black for high contrast glass
                surface: '#1c1c1e',    // Apple Dark Gray

                glass: 'rgba(28, 28, 30, 0.65)',
                glassBorder: 'rgba(255, 255, 255, 0.1)',

                textPrimary: '#f5f5f7', // Apple warm white
                textSecondary: '#86868b', // Apple gray

                accent: '#2997ff', // Apple Blue
            },
            fontFamily: {
                sans: ['SF Pro Display', 'Inter', 'system-ui', 'sans-serif'],
            },
            animation: {
                'blob': 'blob 7s infinite',
            },
            keyframes: {
                blob: {
                    '0%': { transform: 'translate(0px, 0px) scale(1)' },
                    '33%': { transform: 'translate(30px, -50px) scale(1.1)' },
                    '66%': { transform: 'translate(-20px, 20px) scale(0.9)' },
                    '100%': { transform: 'translate(0px, 0px) scale(1)' },
                }
            }
        },
    },
    plugins: [],
}
