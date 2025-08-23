import React from 'react';
import {
  Box,
  VStack,
  Link,
  Icon,
  Text
} from '@chakra-ui/react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import {
  FiHome,
  FiFileText,
  FiCheckSquare,
  FiDollarSign,
  FiUser,
  FiPlus
} from 'react-icons/fi';

const Sidebar = () => {
  const location = useLocation();

  const menuItems = [
    { name: 'Dashboard', icon: FiHome, path: '/dashboard' },
    { name: 'Proposals', icon: FiFileText, path: '/proposals' },
    { name: 'Voting', icon: FiCheckSquare, path: '/voting' },
    { name: 'Treasury', icon: FiDollarSign, path: '/treasury' },
    { name: 'Create Proposal', icon: FiPlus, path: '/create-proposal' },
    { name: 'Profile', icon: FiUser, path: '/profile' }
  ];

  return (
    <Box
      bg="white"
      borderRight="1px"
      borderColor="gray.200"
      w={60}
      pos="fixed"
      h="full"
      pt={20}
      display={{ base: 'none', md: 'block' }}
    >
      <VStack spacing={1} align="stretch" px={4}>
        {menuItems.map((item) => (
          <Link
            key={item.path}
            as={RouterLink}
            to={item.path}
            p={3}
            borderRadius="md"
            bg={location.pathname === item.path ? 'brand.50' : 'transparent'}
            color={location.pathname === item.path ? 'brand.600' : 'gray.600'}
            _hover={{
              bg: 'brand.50',
              color: 'brand.600',
              textDecoration: 'none'
            }}
            display="flex"
            alignItems="center"
          >
            <Icon as={item.icon} mr={3} />
            <Text fontSize="sm" fontWeight="medium">
              {item.name}
            </Text>
          </Link>
        ))}
      </VStack>
    </Box>
  );
};

export default Sidebar;