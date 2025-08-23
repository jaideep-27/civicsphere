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
  Select,
  Textarea,
  Checkbox,
  useToast,
  Divider,
  Icon
} from '@chakra-ui/react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { FaGoogle } from 'react-icons/fa';
import { FiShield } from 'react-icons/fi';
import { useAuth } from '../contexts/AuthContext';

const Signup = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    agreeToTerms: false
  });
  const [isLoading, setIsLoading] = useState(false);
  const { signup, signInWithGoogle } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const validateForm = () => {
    if (!formData.name || !formData.email || !formData.phone || !formData.password) {
      toast({
        title: 'Missing Information',
        description: 'Please fill in all required fields.',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      return false;
    }
    
    if (formData.password !== formData.confirmPassword) {
      toast({
        title: 'Password Mismatch',
        description: 'Passwords do not match.',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      return false;
    }
    
    if (formData.password.length < 6) {
      toast({
        title: 'Weak Password',
        description: 'Password must be at least 6 characters long.',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      return false;
    }
    
    if (!formData.agreeToTerms) {
      toast({
        title: 'Terms Required',
        description: 'Please accept the terms and conditions.',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      return false;
    }
    
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsLoading(true);
    
    try {
      const result = await signup(formData);
      
      if (result.success) {
        toast({
          title: 'Account Created Successfully',
          description: 'Welcome to CivicSphere!',
          status: 'success',
          duration: 3000,
          isClosable: true,
        });
        
        // Redirect to dashboard
        setTimeout(() => {
          navigate('/dashboard');
        }, 1500);
      } else {
        toast({
          title: 'Signup Failed',
          description: result.error || 'Failed to create account',
          status: 'error',
          duration: 3000,
          isClosable: true,
        });
      }
    } catch (error) {
      toast({
        title: 'Signup Error',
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
          title: 'Account Created Successfully',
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
                Join CivicSphere
              </Heading>
              <Text color="gray.600">
                Create your account for transparent governance
              </Text>
            </VStack>
          </VStack>

          {/* Signup Form */}
          <Card w="full" borderColor="gray.200">
            <CardBody>
              <form onSubmit={handleSubmit}>
                <VStack spacing={6}>
                  <FormControl isRequired>
                    <FormLabel color="gray.700">Full Name</FormLabel>
                    <Input
                      placeholder="Enter your full name"
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      borderColor="gray.300"
                      _hover={{ borderColor: 'brand.500' }}
                      _focus={{ borderColor: 'brand.500', boxShadow: '0 0 0 1px #f44336' }}
                    />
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
                    <FormLabel color="gray.700">Phone Number</FormLabel>
                    <Input
                      type="tel"
                      placeholder="Enter your phone number"
                      value={formData.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      borderColor="gray.300"
                      _hover={{ borderColor: 'brand.500' }}
                      _focus={{ borderColor: 'brand.500', boxShadow: '0 0 0 1px #f44336' }}
                    />
                  </FormControl>

                  <FormControl isRequired>
                    <FormLabel color="gray.700">Password</FormLabel>
                    <Input
                      type="password"
                      placeholder="Create a password"
                      value={formData.password}
                      onChange={(e) => handleInputChange('password', e.target.value)}
                      borderColor="gray.300"
                      _hover={{ borderColor: 'brand.500' }}
                      _focus={{ borderColor: 'brand.500', boxShadow: '0 0 0 1px #f44336' }}
                    />
                  </FormControl>

                  <FormControl isRequired>
                    <FormLabel color="gray.700">Confirm Password</FormLabel>
                    <Input
                      type="password"
                      placeholder="Confirm your password"
                      value={formData.confirmPassword}
                      onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                      borderColor="gray.300"
                      _hover={{ borderColor: 'brand.500' }}
                      _focus={{ borderColor: 'brand.500', boxShadow: '0 0 0 1px #f44336' }}
                    />
                  </FormControl>

                  <Alert status="info" borderColor="gray.200">
                    <AlertIcon color="brand.500" />
                    <VStack align="start" spacing={1}>
                      <Text fontWeight="semibold" color="gray.900" fontSize="sm">
                        Join CivicSphere Community
                      </Text>
                      <Text fontSize="xs" color="gray.600">
                        Create your account to participate in decentralized governance and community decision-making.
                      </Text>
                    </VStack>
                  </Alert>

                  <FormControl isRequired>
                    <Checkbox
                      isChecked={formData.agreeToTerms}
                      onChange={(e) => handleInputChange('agreeToTerms', e.target.checked)}
                      colorScheme="brand"
                    >
                      <Text fontSize="sm" color="gray.700">
                        I agree to the{' '}
                        <Link color="brand.500" fontWeight="semibold">
                          Terms of Service
                        </Link>{' '}
                        and{' '}
                        <Link color="brand.500" fontWeight="semibold">
                          Privacy Policy
                        </Link>
                      </Text>
                    </Checkbox>
                  </FormControl>

                  <Button
                    type="submit"
                    colorScheme="brand"
                    size="lg"
                    w="full"
                    isLoading={isLoading && !formData.email}
                    loadingText="Creating Account..."
                  >
                    Create Account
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
                      Already have an account?
                    </Text>
                    <Link
                      as={RouterLink}
                      to="/login"
                      color="brand.500"
                      fontWeight="semibold"
                      fontSize="sm"
                    >
                      Sign In
                    </Link>
                  </HStack>
                </VStack>
              </form>
            </CardBody>
          </Card>
        </VStack>
      </Container>
    </Box>
  );
};

export default Signup;