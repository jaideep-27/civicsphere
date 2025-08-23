import React from 'react';
import {
  Box,
  Flex,
  Container
} from '@chakra-ui/react';
import Header from './Header';
import Sidebar from './Sidebar';

const Layout = ({ children }) => {
  return (
    <Box minH="100vh" bg="gray.50">
      <Header />
      <Flex>
        <Sidebar />
        <Box flex="1" ml={{ base: 0, md: 60 }}>
          <Container maxW="container.xl" py={8}>
            {children}
          </Container>
        </Box>
      </Flex>
    </Box>
  );
};

export default Layout;