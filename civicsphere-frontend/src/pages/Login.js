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
  Icon
} from '@chakra-ui/react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { FaGoogle } from 'react-icons/fa';
import { FiShield } from 'react-icons/fi';
import { useAuth } from '../contexts/AuthContext';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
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
    
    if (!formData.email || !formData.password) {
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
          description: 'Welcome back to CivicSphere!',
          status: 'success',
          duration: 3000,
          isClosable: true,
        });
        navigate('/dashboard');
      } else {
        // Check if account doesn't exist
        if (result.error === 'Account not found') {
          toast({
            title: 'Account Not Found',
            description: 'Please create your account first.',
            status: 'warning',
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
    setIsLoading(true);
    
    try {
      const result = await signInWithGoogle();
      
      if (result.success) {
        toast({
          title: 'Login Successful',
          description: 'Welcome to CivicSphere!',
          status: 'success',
          duration: 3000,
          isClosable: true,
        });
        navigate('/dashboard');
      } else {
        toast({
          title: 'Google Sign In Failed',
          description: result.error || 'Failed to sign in with Google',
          status: 'error',
          duration: 3000,
          isClosable: true,
        });
      }
    } catch (error) {
      toast({
        title: 'Sign In Error',
        description: 'An unexpected error occurred',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setIsLoading(false);
    }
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

          {/* Login Form */}
          <Card w="full" borderColor="gray.200">
            <CardBody>
              <form onSubmit={handleSubmit}>
                <VStack spacing={6}>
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
                    isLoading={isLoading && !formData.email}
                    loadingText="Signing In..."
                  >
                    Sign In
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
                      isLoading={isLoading && formData.email === ''}
                      loadingText="Signing In..."
                      borderColor="gray.300"
                      _hover={{ borderColor: 'brand.500', bg: 'gray.50' }}
                    >
                      Continue with Google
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

          {/* DigiLocker Info */}
          <Alert status="info" borderColor="gray.200">
            <AlertIcon color="brand.500" />
            <VStack align="start" spacing={1}>
              <Text fontWeight="semibold" color="gray.900">
                DigiLocker Integration
              </Text>
              <Text fontSize="sm" color="gray.600">
                Secure identity verification through government's DigiLocker platform
              </Text>
            </VStack>
          </Alert>
        </VStack>
      </Container>
    </Box>
  );
};

export default Login;