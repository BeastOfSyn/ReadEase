import { extendTheme, theme as base } from '@chakra-ui/react';

export const config = {
  initialColorMode: 'light',
  useSystemColorMode: false,
  colors: {
    brand: {
      50: '#f0f5ff',
      100: '#e5edff',
      500: '#3b82f6',
      600: '#2563eb',
      900: '#1e3a8a',
    },
    accent: {
      500: '#8b5cf6',
      600: '#7c3aed',
    }
  },
  fonts: {
    heading: `Poppins, OpenDyslexic, ${base.fonts?.heading}`,
    body: `Inter, OpenDyslexic, ${base.fonts?.body}`,
  },
  fontSizes: {
    md: '16px',
  },
  styles: {
    global: props => ({
      body: {
        bg: props.colorMode === 'dark' 
          ? 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)' 
          : 'linear-gradient(135deg, #f8fafc 0%, #e0e7ff 100%)',
        color: props.colorMode === 'dark' ? 'whiteAlpha.900' : 'gray.800',
        fontSize: '16px',
        fontFamily: 'Inter, OpenDyslexic, sans-serif',
        minHeight: '100vh',
        backgroundAttachment: 'fixed',
      },
      'button, [role="button"], a': {
        minHeight: '48px',
        minWidth: '48px',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'all 0.3s ease-in-out',
      },
    }),
  },
  components: {
    Button: {
      baseStyle: {
        borderRadius: 'xl',
        fontWeight: 'bold',
        transition: 'all 0.3s',
        _hover: {
          transform: 'translateY(-2px)',
          boxShadow: 'xl',
        },
      },
      variants: {
        solid: props => ({
          bg: props.colorMode === 'dark' ? 'brand.500' : 'brand.600',
          color: 'white',
          _hover: {
            bg: props.colorMode === 'dark' ? 'brand.400' : 'brand.500',
          },
        }),
        glass: props => ({
          bg: props.colorMode === 'dark' ? 'whiteAlpha.200' : 'whiteAlpha.500',
          backdropFilter: 'blur(10px)',
          border: '1px solid',
          borderColor: props.colorMode === 'dark' ? 'whiteAlpha.300' : 'whiteAlpha.500',
          color: props.colorMode === 'dark' ? 'white' : 'brand.900',
          _hover: {
            bg: props.colorMode === 'dark' ? 'whiteAlpha.300' : 'whiteAlpha.700',
          }
        }),
      },
    },
    Box: {
      variants: {
        glass: props => ({
          bg: props.colorMode === 'dark' ? 'rgba(15, 23, 42, 0.7)' : 'rgba(255, 255, 255, 0.8)',
          backdropFilter: 'blur(16px)',
          borderRadius: '2xl',
          border: '1px solid',
          borderColor: props.colorMode === 'dark' ? 'whiteAlpha.200' : 'whiteAlpha.400',
          boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.07)',
        }),
      }
    }
  },
};

const theme = extendTheme(config);
export default theme;
