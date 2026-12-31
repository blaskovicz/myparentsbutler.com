import { definePreset } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';

/** PrimeVue's Aura theme in our cream and green. Page layout lives in style.css. */
export const theme = definePreset(Aura, {
  semantic: {
    primary: {
      50: '#eef4ee', 100: '#e3ece2', 200: '#c2d6c8', 300: '#93b5a4', 400: '#558874', 500: '#2b6151',
      600: '#1f4a3d', 700: '#1a4035', 800: '#15362c', 900: '#102a22', 950: '#0a1c17',
    },
    formField: { paddingX: '0.9rem', paddingY: '0.75rem', borderRadius: '10px' },
    colorScheme: {
      light: {
        primary: { color: '{primary.600}', contrastColor: '#ffffff', hoverColor: '{primary.800}', activeColor: '{primary.900}' },
        formField: { borderColor: '#948a72', hoverBorderColor: '{primary.600}', color: '#26302b', placeholderColor: '#6b6552' },
        text: { color: '#26302b', mutedColor: '#55615a' },
      },
    },
  },
  components: {
    accordion: {
      colorScheme: {
        light: {
          header: { background: 'transparent', hoverBackground: 'transparent', activeBackground: 'transparent', activeHoverBackground: 'transparent' },
          content: { background: 'transparent' },
        },
      },
    },
  },
});
