import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  VStack,
  HStack,
  Heading,
  Text,
  Button,
  Card,
  CardBody,
  CardHeader,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  Badge,
  useToast,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  useDisclosure,
  FormControl,
  FormLabel,
  RadioGroup,
  Radio,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  Icon,
  Alert,
  AlertIcon,
  Progress,
  Flex,
  Spacer,
  IconButton
} from '@chakra-ui/react';
import { 
  FiUsers, 
  FiFileText,
  FiCheckCircle,
  FiClock,
  FiAlertCircle,
  FiLogOut
} from 'react-icons/fi';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const MemberDashboard = () => {
  const { 
    user, 
    logout, 
    getProposals,
    voteOnProposal
  } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  
  // Modal controls
  const { isOpen: isVoteModalOpen, onOpen: onVoteModalOpen, onClose: onVoteModalClose } = useDisclosure();
  
  // State
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProposal, setSelectedProposal] = useState(null);
  const [voteOption, setVoteOption] = useState('');

  useEffect(() => {
    if (!user || user.role !== 'member') {
      navigate('/login');
      return;
    }
    
    if (user.status !== 'approved') {
      // Show different page for pending/rejected members
      return;
    }
    
    loadDashboardData();
  }, [user, navigate]);

  const loadDashboardData = async () => {
    if (!user.communityId) return;
    
    setLoading(true);
    try {
      const result = await getProposals(user.communityId);
      if (result.success) {
        setProposals(result.proposals);
      }
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    }
    setLoading(false);
  };

  const handleVoteClick = (proposal) => {
    setSelectedProposal(proposal);
    setVoteOption('');
    onVoteModalOpen();
  };

  const handleVoteSubmit = async () => {
    if (!voteOption) {
      toast({
        title: 'Please select an option',
        status: 'warning',
        duration: 2000,
        isClosable: true,
      });
      return;
    }

    const result = await voteOnProposal(selectedProposal.id, voteOption);
    
    if (result.success) {
      toast({
        title: 'Vote Cast Successfully',
        description: result.message,
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
      onVoteModalClose();
      loadDashboardData();
    } else {
      toast({
        title: 'Failed to Cast Vote',
        description: result.error,
        status: 'error',
        duration: 4000,
        isClosable: true,
      });
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const getProposalStatus = (proposal) => {
    const now = new Date();
    const endDate = new Date(proposal.endDate);
    
    if (now > endDate) {
      return { status: 'ended', color: 'gray' };
    }
    
    return { status: 'active', color: 'green' };
  };

  // Handle pending/rejected status
  if (user?.status === 'pending') {
    return (
      <Box minH="100vh" bg="gray.50" display="flex" alignItems="center" justifyContent="center">
        <Container maxW="md">
          <Card>
            <CardBody textAlign="center">
              <VStack spacing={6}>
                <Icon as={FiClock} boxSize={16} color="orange.500" />
                <VStack spacing={2}>
                  <Heading size="lg" color="gray.900">
                    Approval Pending
                  </Heading>
                  <Text color="gray.600">
                    Your request to join <strong>{user.communityName}</strong> is pending admin approval.
                  </Text>
                  <Text fontSize="sm" color="gray.500">
                    You will receive an email notification once your request is processed.
                  </Text>
                </VStack>
                <Button variant="outline" onClick={handleLogout}>
                  Sign Out
                </Button>
              </VStack>
            </CardBody>
          </Card>
        </Container>
      </Box>
    );
  }

  if (user?.status === 'rejected') {
    return (
      <Box minH="100vh" bg="gray.50" display="flex" alignItems="center" justifyContent="center">
        <Container maxW="md">
          <Card>
            <CardBody textAlign="center">
              <VStack spacing={6}>
                <Icon as={FiAlertCircle} boxSize={16} color="red.500" />
                <VStack spacing={2}>
                  <Heading size="lg" color="gray.900">
                    Request Rejected
                  </Heading>
                  <Text color="gray.600">
                    Your request to join <strong>{user.communityName}</strong> has been rejected by the admin.
                  </Text>
                  <Text fontSize="sm" color="gray.500">
                    Please contact the community admin if you believe this is an error.
                  </Text>
                </VStack>
                <Button variant="outline" onClick={handleLogout}>
                  Sign Out
                </Button>
              </VStack>
            </CardBody>
          </Card>
        </Container>
      </Box>
    );
  }

  if (loading) {
    return (
      <Box minH="100vh" bg="gray.50" display="flex" alignItems="center" justifyContent="center">
        <Text>Loading dashboard...</Text>
      </Box>
    );
  }

  return (
    <Box minH="100vh" bg="gray.50">
      {/* Header */}
      <Box bg="white" shadow="sm" px={6} py={4}>
        <Container maxW="7xl">
          <Flex align="center">
            <VStack align="start" spacing={0}>
              <Heading size="md" color="gray.900">
                Member Dashboard
              </Heading>
              <Text fontSize="sm" color="gray.600">
                Welcome back, {user?.name} • {user?.communityName}
              </Text>
            </VStack>
            <Spacer />
            <HStack spacing={4}>
              <Badge colorScheme="green" px={3} py={1} borderRadius="full">
                <Icon as={FiCheckCircle} mr={1} />
                Approved Member
              </Badge>
              <IconButton
                icon={<Icon as={FiLogOut} />}
                aria-label="Logout"
                variant="ghost"
                onClick={handleLogout}
              />
            </HStack>
          </Flex>
        </Container>
      </Box>

      <Container maxW="7xl" py={8}>
        <VStack spacing={8} w="full">
          {/* Stats */}
          <Flex w="full" gap={6}>
            <Card flex={1}>
              <CardBody>
                <Stat>
                  <StatLabel>Community</StatLabel>
                  <StatNumber fontSize="lg">{user?.communityName}</StatNumber>
                  <StatHelpText>Your community</StatHelpText>
                </Stat>
              </CardBody>
            </Card>
            <Card flex={1}>
              <CardBody>
                <Stat>
                  <StatLabel>Active Proposals</StatLabel>
                  <StatNumber>{proposals.filter(p => getProposalStatus(p).status === 'active').length}</StatNumber>
                  <StatHelpText>Available to vote</StatHelpText>
                </Stat>
              </CardBody>
            </Card>
            <Card flex={1}>
              <CardBody>
                <Stat>
                  <StatLabel>Your Status</StatLabel>
                  <StatNumber fontSize="lg">Approved</StatNumber>
                  <StatHelpText>Member since {new Date(user?.createdAt).toLocaleDateString()}</StatHelpText>
                </Stat>
              </CardBody>
            </Card>
          </Flex>

          {/* Main Content */}
          <Tabs w="full" variant="enclosed">
            <TabList>
              <Tab>
                <Icon as={FiFileText} mr={2} />
                Proposals
              </Tab>
              <Tab>
                <Icon as={FiUsers} mr={2} />
                Community Info
              </Tab>
            </TabList>

            <TabPanels>
              {/* Proposals Tab */}
              <TabPanel px={0}>
                <VStack spacing={6} w="full">
                  {proposals.length === 0 ? (
                    <Alert status="info">
                      <AlertIcon />
                      <VStack align="start">
                        <Text fontWeight="semibold">No proposals yet</Text>
                        <Text fontSize="sm">Your community admin hasn't created any proposals yet.</Text>
                      </VStack>
                    </Alert>
                  ) : (
                    proposals.map((proposal) => {
                      const proposalStatus = getProposalStatus(proposal);
                      return (
                        <Card key={proposal.id} w="full">
                          <CardHeader>
                            <Flex align="center">
                              <VStack align="start" spacing={1} flex={1}>
                                <Heading size="md">{proposal.title}</Heading>
                                <Text fontSize="sm" color="gray.600">
                                  {proposal.description}
                                </Text>
                                <HStack spacing={4} fontSize="sm" color="gray.500">
                                  <Text>
                                    Ends: {new Date(proposal.endDate).toLocaleDateString()}
                                  </Text>
                                  <Text>•</Text>
                                  <Text>
                                    {proposal.voteCount || 0} votes
                                  </Text>
                                </HStack>
                              </VStack>
                              <VStack spacing={2}>
                                <Badge 
                                  colorScheme={proposalStatus.color} 
                                  textTransform="capitalize"
                                >
                                  {proposalStatus.status}
                                </Badge>
                                {proposalStatus.status === 'active' && (
                                  <Button
                                    size="sm"
                                    colorScheme="brand"
                                    onClick={() => handleVoteClick(proposal)}
                                  >
                                    Vote Now
                                  </Button>
                                )}
                              </VStack>
                            </Flex>
                          </CardHeader>
                          <CardBody pt={0}>
                            <VStack align="stretch" spacing={2}>
                              <Text fontSize="sm" fontWeight="medium">Options:</Text>
                              {proposal.options.map((option, index) => (
                                <HStack key={index} justify="space-between">
                                  <Text fontSize="sm">{option}</Text>
                                  <Progress 
                                    value={Math.random() * 100} // Placeholder - would be real vote percentages
                                    size="sm" 
                                    w="100px" 
                                    colorScheme="brand" 
                                  />
                                </HStack>
                              ))}
                            </VStack>
                          </CardBody>
                        </Card>
                      );
                    })
                  )}
                </VStack>
              </TabPanel>

              {/* Community Info Tab */}
              <TabPanel px={0}>
                <VStack spacing={6} align="stretch">
                  <Card>
                    <CardHeader>
                      <Heading size="md">Community Information</Heading>
                    </CardHeader>
                    <CardBody>
                      <VStack align="stretch" spacing={4}>
                        <HStack justify="space-between">
                          <Text fontWeight="medium">Community Name:</Text>
                          <Text>{user?.communityName}</Text>
                        </HStack>
                        <HStack justify="space-between">
                          <Text fontWeight="medium">Your Role:</Text>
                          <Badge colorScheme="blue">Member</Badge>
                        </HStack>
                        <HStack justify="space-between">
                          <Text fontWeight="medium">Member Since:</Text>
                          <Text>{new Date(user?.createdAt).toLocaleDateString()}</Text>
                        </HStack>
                        <HStack justify="space-between">
                          <Text fontWeight="medium">Status:</Text>
                          <Badge colorScheme="green">
                            <Icon as={FiCheckCircle} mr={1} />
                            Approved
                          </Badge>
                        </HStack>
                      </VStack>
                    </CardBody>
                  </Card>

                  <Alert status="info">
                    <AlertIcon />
                    <VStack align="start">
                      <Text fontWeight="semibold">Participate in Governance</Text>
                      <Text fontSize="sm">
                        As an approved member, you can vote on proposals created by your community admin. 
                        Stay engaged and make your voice heard!
                      </Text>
                    </VStack>
                  </Alert>
                </VStack>
              </TabPanel>
            </TabPanels>
          </Tabs>
        </VStack>
      </Container>

      {/* Vote Modal */}
      <Modal isOpen={isVoteModalOpen} onClose={onVoteModalClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Cast Your Vote</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            {selectedProposal && (
              <VStack spacing={4} align="stretch">
                <VStack align="stretch" spacing={2}>
                  <Heading size="sm">{selectedProposal.title}</Heading>
                  <Text fontSize="sm" color="gray.600">
                    {selectedProposal.description}
                  </Text>
                </VStack>
                
                <FormControl>
                  <FormLabel>Select your choice:</FormLabel>
                  <RadioGroup value={voteOption} onChange={setVoteOption}>
                    <VStack align="stretch" spacing={2}>
                      {selectedProposal.options.map((option, index) => (
                        <Radio key={index} value={option} colorScheme="brand">
                          {option}
                        </Radio>
                      ))}
                    </VStack>
                  </RadioGroup>
                </FormControl>
                
                <Alert status="warning" fontSize="sm">
                  <AlertIcon />
                  <Text>Note: You can only vote once per proposal. Choose carefully!</Text>
                </Alert>
              </VStack>
            )}
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onVoteModalClose}>
              Cancel
            </Button>
            <Button colorScheme="brand" onClick={handleVoteSubmit}>
              Cast Vote
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  );
};

export default MemberDashboard;
