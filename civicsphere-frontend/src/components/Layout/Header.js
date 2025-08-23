import React from 'react';
import {
  Box,
  Flex,
  Text,
  Button,
  Badge,
  HStack,
  Avatar,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  MenuDivider
} from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useWeb3 } from '../../contexts/Web3Context';

const Header = () => {
  const { user, logout } = useAuth();
  const { account, isConnected, connectWallet, disconnectWallet } = useWeb3();
  const navigate = useNavigate();

  const formatAddress = (address) => {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const handleLogout = () => {
    logout();
    disconnectWallet();
    navigate('/login');
  };

  const handleProfile = () => {
    navigate('/profile');
  };

  return (
    <Box
      bg="white"
      borderBottom="1px"
      borderColor="gray.200"
      px={4}
      position="fixed"
      top={0}
      left={0}
      right={0}
      zIndex={1000}
      h={16}
    >
      <Flex h={16} alignItems="center" justifyContent="space-between">
        <HStack spacing={8} alignItems="center">
          <Text fontSize="xl" fontWeight="bold" color="brand.500">
            CivicSphere
          </Text>
          <Text fontSize="sm" color="gray.600">
            Decentralized Community Governance
          </Text>
        </HStack>

        <HStack spacing={4}>
          {/* Account Status */}
          <Badge colorScheme="green" variant="subtle">
            Active Member
          </Badge>

          {/* Wallet Status */}
          {isConnected ? (
            <Badge colorScheme="green" variant="outline">
              Wallet Connected
            </Badge>
          ) : (
            <Button size="sm" variant="outline" colorScheme="brand" onClick={connectWallet}>
              Connect Wallet
            </Button>
          )}

          {/* User Menu */}
          <Menu>
            <MenuButton as={Button} variant="ghost" cursor="pointer">
              <HStack>
                <Avatar size="sm" name={user?.name} />
                <Text fontSize="sm" color="gray.900">
                  {user?.name || 'User'}
                </Text>
              </HStack>
            </MenuButton>
            <MenuList bg="white" borderColor="gray.200">
              <MenuItem onClick={handleProfile} color="gray.900">
                Profile
              </MenuItem>
              <MenuItem color="gray.900">Settings</MenuItem>
              {account && (
                <>
                  <MenuDivider />
                  <MenuItem fontSize="sm" color="gray.600">
                    Wallet: {formatAddress(account)}
                  </MenuItem>
                </>
              )}
              <MenuDivider />
              <MenuItem onClick={handleLogout} color="brand.500">
                Logout
              </MenuItem>
            </MenuList>
          </Menu>
        </HStack>
      </Flex>
    </Box>
  );
};

export default Header;