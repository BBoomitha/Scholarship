import { defineConfig } from '@tailwindcss/postcss'

export default defineConfig({
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#EEF4FC',
          100: '#D6E4F7',
          500: '#4A00E0',
          600: '#8E2DE2',
        },
        // Custom brand palette from design tokens
        brand: {
          'bg-top': '#EEF5FF',         // Very light sky blue (background gradient top)
          'card': '#FFFFFF',           // Card background
          'btn-start': '#2D5BFF',      // Button gradient (left)
          'btn-end': '#A33FFF',        // Button gradient (right)
          'title': '#7A2FFF',          // Main title color
          'placeholder': '#A1A1A1',    // Placeholder text
          'input-underline': '#B5C8FF',// Input underline
          'secondary': '#6F6F6F',      // Secondary text
        }
      }
    },
  },
})
