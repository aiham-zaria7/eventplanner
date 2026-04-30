import { ChakraProvider } from '@chakra-ui/react';
import { render } from '@testing-library/react';
import { ReactElement } from 'react';
import { MemoryRouter, MemoryRouterProps } from 'react-router-dom';

const customRender = (ui: ReactElement) =>
  render(ui, { wrapper: ChakraProvider });

export const renderWithRouter = (
  ui: ReactElement,
  routerProps: Partial<MemoryRouterProps> = {},
) => {
  const Wrapper = ({ children }: { children: React.ReactNode }) => (
    <ChakraProvider>
      <MemoryRouter
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        {...routerProps}
      >
        {children}
      </MemoryRouter>
    </ChakraProvider>
  );
  return render(ui, { wrapper: Wrapper });
};

// re-export everything
// eslint-disable-next-line react-refresh/only-export-components
export * from '@testing-library/react';

// override render method
export { customRender as render };
