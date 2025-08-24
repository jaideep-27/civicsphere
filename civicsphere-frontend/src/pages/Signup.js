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
  Checkbox,
  useToast,
  Divider,
  Icon,
  Badge,
  Collapse
} from '@chakra-ui/react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { FaGoogle } from 'react-icons/fa';
import { FiShield, FiUsers, FiUserCheck, FiKey } from 'react-icons/fi';
import { useAuth } from '../contexts/AuthContext';

const Signup = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: 'member', // Default to member
    communityCode: '',
    agreeToTerms: false
  });
  const [isLoading, setIsLoading] = useState(false);
  const { register, signInWithGoogle } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const validateForm = () => {
    if (!formData.name || !formData.email || !formData.phone || !formData.password || !formData.role) {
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

    if (formData.role === 'member' && !formData.communityCode) {
      toast({
        title: 'Community Code Required',
        description: 'Please enter the community invitation code.',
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
      const result = await register(formData);
      
      if (result.success) {
        if (result.user.role === 'admin') {
          toast({
            title: 'Admin Account Created',
            description: 'Welcome to CivicSphere! You can now create communities.',
            status: 'success',
            duration: 4000,
            isClosable: true,
          });
          
          // Redirect to admin dashboard
          setTimeout(() => {
            navigate('/admin-dashboard');
          }, 1500);
        } else {
          // Member account - needs approval
          toast({
            title: 'Registration Successful',
            description: result.message || 'Your join request is pending admin approval.',
            status: 'success',
            duration: 5000,
            isClosable: true,
          });
          
          // Show pending status and redirect to login
          setTimeout(() => {
            navigate('/login');
          }, 3000);
        }
      } else {
        toast({
          title: 'Registration Failed',
          description: result.error || 'Failed to create account',
          status: 'error',
          duration: 4000,
          isClosable: true,
        });
      }
    } catch (error) {
      toast({
        title: 'Registration Error',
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
                Join CivicSphere
              </Heading>
              <Text color="gray.600">
                Create your account for transparent governance
              </Text>
            </VStack>
          </VStack>

          {/* Role Selection Info */}
          <Alert status="info" borderColor="gray.200">
            <AlertIcon color="brand.500" />
            <VStack align="start" spacing={1}>
              <HStack>
                <Text fontWeight="semibold" color="gray.900" fontSize="sm">
                  Choose Your Role
                </Text>
                <Badge colorScheme="green" size="sm">NEW</Badge>
              </HStack>
              <Text fontSize="xs" color="gray.600">
                Admin: Create and manage communities | Member: Join with invitation code
              </Text>
            </VStack>
          </Alert>

          {/* Signup Form */}
          <Card w="full" borderColor="gray.200">
            <CardBody>
              <form onSubmit={handleSubmit}>
                <VStack spacing={6}>
                  {/* Role Selection */}
                  <FormControl isRequired>
                    <FormLabel color="gray.700">I want to register as</FormLabel>
                    <Select
                      value={formData.role}
                      onChange={(e) => handleInputChange('role', e.target.value)}
                      borderColor="gray.300"
                      _hover={{ borderColor: 'brand.500' }}
                      _focus={{ borderColor: 'brand.500', boxShadow: '0 0 0 1px #f44336' }}
                    >
                      <option value="member">
                        👥 Member - Join a Community
                      </option>
                      <option value="admin">
                        🛡️ Admin - Create & Manage Communities
                      </option>
                    </Select>
                  </FormControl>

                  {/* Community Code for Members */}
                  <Collapse in={formData.role === 'member'} animateOpacity>
                    <FormControl isRequired={formData.role === 'member'}>
                      <FormLabel color="gray.700">
                        <HStack>
                          <Icon as={FiKey} />
                          <Text>Community Invitation Code</Text>
                        </HStack>
                      </FormLabel>
                      <Input
                        placeholder="Enter the code provided by community admin"
                        value={formData.communityCode}
                        onChange={(e) => handleInputChange('communityCode', e.target.value.toUpperCase())}
                        borderColor="gray.300"
                        _hover={{ borderColor: 'brand.500' }}
                        _focus={{ borderColor: 'brand.500', boxShadow: '0 0 0 1px #f44336' }}
                      />
                      <Text fontSize="xs" color="gray.500" mt={1}>
                        Ask the community admin for the invitation code
                      </Text>
                    </FormControl>
                  </Collapse>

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

                  {/* Role-specific Information */}
                  {formData.role === 'admin' ? (
                    <Alert status="success" borderColor="blue.200">
                      <AlertIcon color="blue.500" />
                      <VStack align="start" spacing={1}>
                        <Text fontWeight="semibold" color="blue.800" fontSize="sm">
                          Admin Account Benefits
                        </Text>
                        <Text fontSize="xs" color="blue.700">
                          Create communities, generate invitation codes, manage member requests, create proposals and voting
                        </Text>
                      </VStack>
                    </Alert>
                  ) : (
                    <Alert status="warning" borderColor="orange.200">
                      <AlertIcon color="orange.500" />
                      <VStack align="start" spacing={1}>
                        <Text fontWeight="semibold" color="orange.800" fontSize="sm">
                          Member Account Process
                        </Text>
                        <Text fontSize="xs" color="orange.700">
                          Your registration will be sent to the admin for approval. You'll be notified once approved.
                        </Text>
                      </VStack>
                    </Alert>
                  )}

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
                    isLoading={isLoading}
                    loadingText="Creating Account..."
                  >
                    {formData.role === 'admin' ? 'Create Admin Account' : 'Request to Join Community'}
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

          {/* Role Explanation */}
          <VStack spacing={4} w="full">
            <HStack spacing={4} w="full">
              <Box flex={1} p={4} bg="blue.50" borderRadius="md" borderColor="blue.200" borderWidth="1px">
                <HStack spacing={3}>
                  <Icon as={FiUserCheck} color="blue.500" boxSize={5} />
                  <VStack align="start" spacing={1}>
                    <Text fontWeight="semibold" color="blue.700" fontSize="sm">
                      Admin Features
                    </Text>
                    <Text fontSize="xs" color="blue.600">
                      • Create communities{'\n'}
                      • Generate invitation codes{'\n'}
                      • Approve/reject members{'\n'}
                      • Create proposals & voting
                    </Text>
                  </VStack>
                </HStack>
              </Box>
              
              <Box flex={1} p={4} bg="green.50" borderRadius="md" borderColor="green.200" borderWidth="1px">
                <HStack spacing={3}>
                  <Icon as={FiUsers} color="green.500" boxSize={5} />
                  <VStack align="start" spacing={1}>
                    <Text fontWeight="semibold" color="green.700" fontSize="sm">
                      Member Process
                    </Text>
                    <Text fontSize="xs" color="green.600">
                      • Enter invitation code{'\n'}
                      • Wait for admin approval{'\n'}
                      • Join community activities{'\n'}
                      • Participate in voting
                    </Text>
                  </VStack>
                </HStack>
              </Box>
            </HStack>

            {/* Future Features Info */}
            <Alert status="info" borderColor="gray.200">
              <AlertIcon color="brand.500" />
              <VStack align="start" spacing={1}>
                <Text fontWeight="semibold" color="gray.900" fontSize="sm">
                  Coming Soon: Enhanced Authentication
                </Text>
                <Text fontSize="xs" color="gray.600">
                  DigiLocker integration for government ID verification and Google Sign In for convenience
                </Text>
              </VStack>
            </Alert>
          </VStack>
        </VStack>
      </Container>
    </Box>
  );
};

export default Signup;