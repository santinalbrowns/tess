/** @type {import('tailwindcss').Config} */

function withopacity(name) {
  return ({ opacityValue }) => {
    if (opacityValue !== undefined) {
      return `rgba(var(${name}), ${opacityValue})`;
    }

    return `rgb(var(${name}))`;
  }
}

export default {
  content: ['./src/**/*.{html,js,svelte,ts}'],
  theme: {
    extend: {
      textColor: {
        skin: {
          base: withopacity('--color-text-base'),
          muted: withopacity('--color-text-muted'),
          inverted: withopacity('--color-text-inverted')
        }
      },
      backgroundColor: {
        skin: {
          fill: withopacity('--color-fill'),
          neutral: withopacity('--color-neutral'),
          muted: withopacity('--color-muted'),
          'button-accent': withopacity('--color-button-accent'),
          'button-accent-hover': withopacity('--color-button-accent-hover'),
          'button-muted': withopacity('--color-button-muted')
        }
      },
      borderColor: {
        skin: {
          accent: withopacity('--color-border-access'),
        }
      }
    },
  },
  plugins: [],
}

