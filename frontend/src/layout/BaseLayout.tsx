import { Box, Button, HStack, useColorMode, Heading } from '@chakra-ui/react';
import { MoonIcon, SunIcon } from '@chakra-ui/icons';
import { useNavigate, useLocation } from 'react-router-dom';

export const BaseLayout = ({ children }: { children: React.ReactNode }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { toggleColorMode, colorMode } = useColorMode();

  const isActive = (path: string) => location.pathname.startsWith(path);

  return (
    <Box minH="100vh">
      {/* Header */}
      <Box
        bg="gray.400"
        borderBottom="1px"
        borderColor="gray.500"
        _dark={{ bg: 'gray.900', borderColor: 'gray.700' }}
      >
        <HStack maxW="90rem" mx="auto" p={4} spacing={4}>
          <Heading
            size="md"
            cursor="pointer"
            onClick={() => navigate('/events')}
          >
            Event Planner
          </Heading>

          <Box flex={1} />

          {/* Navigation */}
          <Button
            size="sm"
            variant={isActive('/events') ? 'solid' : 'ghost'}
            onClick={() => navigate('/events')}
          >
            Events
          </Button>
          <Button
            size="sm"
            variant={isActive('/participants') ? 'solid' : 'ghost'}
            onClick={() => navigate('/participants')}
          >
            Teilnehmer
          </Button>
          <Button
            size="sm"
            variant={isActive('/tags') ? 'solid' : 'ghost'}
            onClick={() => navigate('/tags')}
          >
            Tags
          </Button>

          <Button
            size="sm"
            onClick={toggleColorMode}
            aria-label="Theme umschalten"
          >
            {colorMode === 'light' ? <MoonIcon /> : <SunIcon />}
          </Button>
        </HStack>
      </Box>

      {/* Main Content */}
      <Box maxW="90rem" mx="auto" p={6}>
        {children}
      </Box>
    </Box>
  );
};
