import React, { useState } from 'react';
import {
  Box,
  Container,
  VStack,
  HStack,
  Heading,
  Text,
  FormControl,
  FormLabel,
  Input,
  Button,
  Link,
  Alert,
  AlertIcon,
  Card,
  CardBody,
  Divider,
  useToast,
  Icon,
  Select,
  Badge
} from '@chakra-ui/react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { FaGoogle } from 'react-icons/fa';
import { FiShield, FiUsers, FiUserCheck } from 'react-icons/fi';
import { useAuth } from '../contexts/AuthContext';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    role: 'member' // Default to member
  });
  const [isLoading, setIsLoading] = useState(false);
  const { login, signInWithGoogle } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.email || !formData.password || !formData.role) {
      toast({
        title: 'Missing Information',
        description: 'Please fill in all fields.',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    setIsLoading(true);
    
    try {
      const result = await login(formData);
      
      if (result.success) {
        toast({
          title: 'Login Successful',
          description: `Welcome back to CivicSphere!`,
          status: 'success',
          duration: 3000,
          isClosable: true,
        });
        
        // Navigate based on role
        if (result.user.role === 'admin') {
          navigate('/super-dashboard'); // Admin gets Super Saiyan dashboard too
        } else {
          navigate('/super-dashboard'); // Everyone gets Super Saiyan dashboard
        }
      } else {
        // Handle different error scenarios
        if (result.status === 'pending') {
          toast({
            title: 'Account Pending',
            description: result.error,
            status: 'warning',
            duration: 5000,
            isClosable: true,
          });
        } else if (result.status === 'rejected') {
          toast({
            title: 'Account Rejected',
            description: result.error,
            status: 'error',
            duration: 5000,
            isClosable: true,
          });
        } else {
          toast({
            title: 'Login Failed',
            description: result.error || 'Invalid credentials',
            status: 'error',
            duration: 3000,
            isClosable: true,
          });
        }
      }
    } catch (error) {
      toast({
        title: 'Login Error',
        description: 'An unexpected error occurred',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    const result = await signInWithGoogle();
    
    toast({
      title: 'Feature Coming Soon',
      description: result.error || 'Google Sign In will be available soon!',
      status: 'info',
      duration: 3000,
      isClosable: true,
    });
  };

  return (
    <Box minH="100vh" bg="white" py={8}>
      <Container maxW="md" centerContent>
        <VStack spacing={8} w="full">
          {/* Logo and Header */}
          <VStack spacing={4} textAlign="center">
            <Box
              w={16}
              h={16}
              bg="brand.500"
              borderRadius="lg"
              display="flex"
              alignItems="center"
              justifyContent="center"
            >
              <Text fontSize="2xl" fontWeight="bold" color="white">
                CS
              </Text>
            </Box>
            <VStack spacing={2}>
              <Heading size="lg" color="gray.900">
                Welcome Back
              </Heading>
              <Text color="gray.600">
                Sign in to your CivicSphere account
              </Text>
            </VStack>
          </VStack>

          {/* Role Selection Info */}
          <Alert status="info" borderColor="gray.200">
            <AlertIcon color="brand.500" />
            <VStack align="start" spacing={1}>
              <HStack>
                <Text fontWeight="semibold" color="gray.900" fontSize="sm">
                  New Authentication System
                </Text>
                <Badge colorScheme="green" size="sm">NEW</Badge>
              </HStack>
              <Text fontSize="xs" color="gray.600">
                Choose your role: Admin (manage communities) or Member (join communities)
              </Text>
            </VStack>
          </Alert>

          {/* Login Form */}
          <Card w="full" borderColor="gray.200">
            <CardBody>
              <form onSubmit={handleSubmit}>
                <VStack spacing={6}>
                  {/* Role Selection */}
                  <FormControl isRequired>
                    <FormLabel color="gray.700">Login as</FormLabel>
                    <Select
                      value={formData.role}
                      onChange={(e) => handleInputChange('role', e.target.value)}
                      borderColor="gray.300"
                      _hover={{ borderColor: 'brand.500' }}
                      _focus={{ borderColor: 'brand.500', boxShadow: '0 0 0 1px #f44336' }}
                    >
                      <option value="member">
                        👥 Member - Join Communities
                      </option>
                      <option value="admin">
                        🛡️ Admin - Manage Communities
                      </option>
                    </Select>
                  </FormControl>

                  <FormControl isRequired>
                    <FormLabel color="gray.700">Email Address</FormLabel>
                    <Input
                      type="email"
                      placeholder="Enter your email"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      borderColor="gray.300"
                      _hover={{ borderColor: 'brand.500' }}
                      _focus={{ borderColor: 'brand.500', boxShadow: '0 0 0 1px #f44336' }}
                    />
                  </FormControl>

                  <FormControl isRequired>
                    <FormLabel color="gray.700">Password</FormLabel>
                    <Input
                      type="password"
                      placeholder="Enter your password"
                      value={formData.password}
                      onChange={(e) => handleInputChange('password', e.target.value)}
                      borderColor="gray.300"
                      _hover={{ borderColor: 'brand.500' }}
                      _focus={{ borderColor: 'brand.500', boxShadow: '0 0 0 1px #f44336' }}
                    />
                  </FormControl>

                  <Button
                    type="submit"
                    colorScheme="brand"
                    size="lg"
                    w="full"
                    isLoading={isLoading}
                    loadingText="Signing In..."
                  >
                    {formData.role === 'admin' ? 'Sign In as Admin' : 'Sign In as Member'}
                  </Button>

                  <HStack w="full">
                    <Divider />
                    <Text fontSize="sm" color="gray.500" px={2}>
                      OR
                    </Text>
                    <Divider />
                  </HStack>

                  <VStack spacing={3} w="full">
                    <Button
                      variant="outline"
                      size="lg"
                      w="full"
                      leftIcon={<Icon as={FaGoogle} color="red.500" />}
                      onClick={handleGoogleSignIn}
                      borderColor="gray.300"
                      color="gray.400"
                      cursor="not-allowed"
                      isDisabled
                    >
                      Google Sign In (Coming Soon)
                    </Button>

                    <Button
                      variant="outline"
                      size="lg"
                      w="full"
                      leftIcon={<Icon as={FiShield} color="blue.500" />}
                      isDisabled
                      borderColor="gray.300"
                      color="gray.400"
                      cursor="not-allowed"
                    >
                      DigiLocker (Coming Soon)
                    </Button>
                  </VStack>

                  <HStack justify="center" w="full">
                    <Text color="gray.600" fontSize="sm">
                      Don't have an account?
                    </Text>
                    <Link
                      as={RouterLink}
                      to="/signup"
                      color="brand.500"
                      fontWeight="semibold"
                      fontSize="sm"
                    >
                      Sign Up
                    </Link>
                  </HStack>
                </VStack>
              </form>
            </CardBody>
          </Card>

          {/* Role Explanation */}
          <VStack spacing={4} w="full">
            <HStack spacing={4} w="full">
              <Box flex={1} p={4} bg="blue.50" borderRadius="md" borderColor="blue.200" borderWidth="1px">
                <HStack spacing={3}>
                  <Icon as={FiUserCheck} color="blue.500" boxSize={5} />
                  <VStack align="start" spacing={1}>
                    <Text fontWeight="semibold" color="blue.700" fontSize="sm">
                      Admin
                    </Text>
                    <Text fontSize="xs" color="blue.600">
                      Create communities, manage members, create proposals
                    </Text>
                  </VStack>
                </HStack>
              </Box>
              
              <Box flex={1} p={4} bg="green.50" borderRadius="md" borderColor="green.200" borderWidth="1px">
                <HStack spacing={3}>
                  <Icon as={FiUsers} color="green.500" boxSize={5} />
                  <VStack align="start" spacing={1}>
                    <Text fontWeight="semibold" color="green.700" fontSize="sm">
                      Member
                    </Text>
                    <Text fontSize="xs" color="green.600">
                      Join communities with invite code, participate in voting
                    </Text>
                  </VStack>
                </HStack>
              </Box>
            </HStack>

            {/* DigiLocker Info */}
            <Alert status="info" borderColor="gray.200">
              <AlertIcon color="brand.500" />
              <VStack align="start" spacing={1}>
                <Text fontWeight="semibold" color="gray.900" fontSize="sm">
                  Future Authentication Methods
                </Text>
                <Text fontSize="xs" color="gray.600">
                  DigiLocker and Google Sign In integration coming soon for enhanced security
                </Text>
              </VStack>
            </Alert>
          </VStack>
        </VStack>
      </Container>
    </Box>
  );
};

export default Login;