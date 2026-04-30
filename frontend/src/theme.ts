import { extendTheme } from '@chakra-ui/react';
import { mode, type StyleFunctionProps } from '@chakra-ui/theme-tools';

const Button = {
  variants: {
    neutral: (props: StyleFunctionProps) => ({
      bg: mode('gray.300', 'gray.600')(props),
      _hover: {
        bg: mode('gray.400', 'gray.500')(props),
      },
    }),
    neutralStrong: (props: StyleFunctionProps) => ({
      bg: mode('gray.500', 'gray.600')(props),
      _hover: {
        bg: mode('gray.600', 'gray.500')(props),
      },
    }),
  },
};

const theme = extendTheme({
  components: {
    Button,
  },
});

export default theme;
