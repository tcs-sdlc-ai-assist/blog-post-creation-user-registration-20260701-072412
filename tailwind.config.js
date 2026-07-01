/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/**/*.{js,jsx,ts,tsx}',
    './public/index.html',
  ],
  theme: {
    extend: {
      minHeight: {
        'screen': '100vh',
      },
      maxWidth: {
        '3xl': '48rem',
      },
      colors: {
        // Custom colors if needed
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
  ],
};