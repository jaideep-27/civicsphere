import React, { useState } from 'react';
import {
  Box,
  Heading,
  Text,
  VStack,
  HStack,
  Card,
  CardBody,
  FormControl,
  FormLabel,
  Input,
  Textarea,
  Select,
  NumberInput,
  NumberInputField,
  NumberInputStepper,
  NumberIncrementStepper,
  NumberDecrementStepper,
  Button,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
  useToast,
  useColorModeValue
} from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import { useWeb3 } from '../contexts/Web3Context';

const CreateProposal = () => {
  const { isConnected, hasSBT } = useWeb3();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    requestedAmount: '',
    duration: '',
    milestones: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const toast = useToast();
  const navigate = useNavigate();
  const cardBg = useColorModeValue('white', 'gray.700');

  const categories = [
    'Education',
    'Infrastructure',
    'Healthcare',
    'Environment',
    'Emergency',
    'Community Development',
    'Technology',
    'Other'
  ];

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!hasSBT) {
      toast({
        title: 'Verification Required',
        description: 'You need to complete identity verification to create proposals.',
        status: 'warning',
        duration: 5000,
        isClosable: true,
      });
      return;
    }

    // Basic validation
    if (!formData.title || !formData.description || !formData.category || !formData.requestedAmount) {
      toast({
        title: 'Missing Information',
        description: 'Please fill in all required fields.',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Mock proposal creation - replace with actual contract call
      await new Promise(resolve => setTimeout(resolve, 3000));

      toast({
        title: 'Proposal Created',
        description: 'Your proposal has been submitted successfully and is now open for voting.',
        status: 'success',
        duration: 5000,
        isClosable: true,
      });

      // Reset form
      setFormData({
        title: '',
        description: '',
        category: '',
        requestedAmount: '',
        duration: '',
        milestones: ''
      });

      // Navigate to proposals page
      navigate('/proposals');
    } catch (error) {
      toast({
        title: 'Submission Failed',
        description: 'There was an error creating your proposal. Please try again.',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isConnected) {
    return (
      <Box textAlign="center" py={20}>
        <Heading mb={4}>Connect Wallet</Heading>
        <Text color="gray.600">
          Please connect your wallet to create proposals
        </Text>
      </Box>
    );
  }

  return (
    <VStack spacing={6} align="stretch" maxW="800px" mx="auto">
      <Box>
        <Heading size="lg">Create New Proposal</Heading>
        <Text color="gray.600">
          Submit a proposal for community consideration and voting
        </Text>
      </Box>

      {!hasSBT && (
        <Alert status="warning">
          <AlertIcon />
          <AlertTitle>Identity Verification Required</AlertTitle>
          <AlertDescription>
            You need to complete identity verification to create proposals. Only verified community members can submit proposals for voting.
          </AlertDescription>
        </Alert>
      )}

      <Card bg={cardBg}>
        <CardBody>
          <form onSubmit={handleSubmit}>
            <VStack spacing={6} align="stretch">
              <FormControl isRequired>
                <FormLabel>Proposal Title</FormLabel>
                <Input
                  placeholder="Enter a clear, descriptive title for your proposal"
                  value={formData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  maxLength={100}
                />
                <Text fontSize="xs" color="gray.500" mt={1}>
                  {formData.title.length}/100 characters
                </Text>
              </FormControl>

              <FormControl isRequired>
                <FormLabel>Category</FormLabel>
                <Select
                  placeholder="Select proposal category"
                  value={formData.category}
                  onChange={(e) => handleInputChange('category', e.target.value)}
                >
                  {categories.map(category => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </Select>
              </FormControl>

              <FormControl isRequired>
                <FormLabel>Description</FormLabel>
                <Textarea
                  placeholder="Provide a detailed description of your proposal, including objectives, benefits, and implementation plan"
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  rows={6}
                  maxLength={2000}
                />
                <Text fontSize="xs" color="gray.500" mt={1}>
                  {formData.description.length}/2000 characters
                </Text>
              </FormControl>

              <FormControl isRequired>
                <FormLabel>Requested Amount (AVAX)</FormLabel>
                <NumberInput
                  min={0}
                  precision={2}
                  value={formData.requestedAmount}
                  onChange={(value) => handleInputChange('requestedAmount', value)}
                >
                  <NumberInputField placeholder="0.00" />
                  <NumberInputStepper>
                    <NumberIncrementStepper />
                    <NumberDecrementStepper />
                  </NumberInputStepper>
                </NumberInput>
                <Text fontSize="xs" color="gray.500" mt={1}>
                  Specify the amount of AVAX needed from the community treasury
                </Text>
              </FormControl>

              <FormControl>
                <FormLabel>Project Duration</FormLabel>
                <Input
                  placeholder="e.g., 3 months, 6 weeks"
                  value={formData.duration}
                  onChange={(e) => handleInputChange('duration', e.target.value)}
                />
                <Text fontSize="xs" color="gray.500" mt={1}>
                  Estimated time to complete the project
                </Text>
              </FormControl>

              <FormControl>
                <FormLabel>Milestones & Timeline</FormLabel>
                <Textarea
                  placeholder="List key milestones and expected timeline for project completion"
                  value={formData.milestones}
                  onChange={(e) => handleInputChange('milestones', e.target.value)}
                  rows={4}
                />
                <Text fontSize="xs" color="gray.500" mt={1}>
                  Optional: Break down your project into measurable milestones
                </Text>
              </FormControl>

              <Box bg="blue.50" p={4} borderRadius="md">
                <Text fontWeight="semibold" color="blue.700" mb={2}>
                  Proposal Guidelines
                </Text>
                <VStack align="start" spacing={1} fontSize="sm" color="blue.600">
                  <Text>• Proposals require a simple majority (>50%) to pass</Text>
                  <Text>• Voting period lasts 7 days from submission</Text>
                  <Text>• Only verified community members can vote</Text>
                  <Text>• Funds are released upon proposal approval</Text>
                  <Text>• Chainlink VRF ensures fair random selection for tie-breakers</Text>
                </VStack>
              </Box>

              <HStack spacing={4} justify="end">
                <Button
                  variant="outline"
                  onClick={() => navigate('/proposals')}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  colorScheme="blue"
                  isLoading={isSubmitting}
                  loadingText="Creating Proposal..."
                  isDisabled={!hasSBT}
                >
                  Submit Proposal
                </Button>
              </HStack>
            </VStack>
          </form>
        </CardBody>
      </Card>

      {/* Chainlink Integration Info */}
      <Card bg={cardBg}>
        <CardBody>
          <Heading size="md" mb={3}>Blockchain Integration</Heading>
          <VStack align="start" spacing={2} fontSize="sm" color="gray.600">
            <Text>
              <strong>Chainlink VRF:</strong> Provides verifiable randomness for fair proposal ordering and tie-breaking
            </Text>
            <Text>
              <strong>Chainlink Automation:</strong> Automatically closes voting periods and executes approved proposals
            </Text>
            <Text>
              <strong>Chainlink Functions:</strong> Validates off-chain data and identity verification status
            </Text>
          </VStack>
        </CardBody>
      </Card>
    </VStack>
  );
};

export default CreateProposal;