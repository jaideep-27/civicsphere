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
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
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
  Input,
  Textarea,
  Select,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  Icon,
  Alert,
  AlertIcon,
  Code,
  Flex,
  Spacer,
  IconButton
} from '@chakra-ui/react';
import { 
  FiPlus, 
  FiUsers, 
  FiCheck, 
  FiX, 
  FiCopy, 
  FiFileText,
  FiTrendingUp,
  FiSettings,
  FiLogOut
} from 'react-icons/fi';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
  const { 
    user, 
    logout, 
    createCommunity, 
    getAdminCommunities, 
    getJoinRequests, 
    updateJoinRequest,
    createProposal 
  } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  
  // Modal controls
  const { isOpen: isCreateCommunityOpen, onOpen: onCreateCommunityOpen, onClose: onCreateCommunityClose } = useDisclosure();
  const { isOpen: isCreateProposalOpen, onOpen: onCreateProposalOpen, onClose: onCreateProposalClose } = useDisclosure();
  
  // State
  const [communities, setCommunities] = useState([]);
  const [joinRequests, setJoinRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCommunity, setSelectedCommunity] = useState(null);
  
  // Form states
  const [newCommunity, setNewCommunity] = useState({
    name: '',
    description: '',
    type: 'public'
  });
  
  const [newProposal, setNewProposal] = useState({
    title: '',
    description: '',
    options: ['Yes', 'No'],
    communityId: '',
    endDate: ''
  });

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/login');
      return;
    }
    loadDashboardData();
  }, [user, navigate]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [communitiesResult, requestsResult] = await Promise.all([
        getAdminCommunities(),
        getJoinRequests()
      ]);

      if (communitiesResult.success) {
        setCommunities(communitiesResult.communities);
      }

      if (requestsResult.success) {
        setJoinRequests(requestsResult.joinRequests);
      }
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    }
    setLoading(false);
  };

  const handleCreateCommunity = async () => {
    if (!newCommunity.name || !newCommunity.description) {
      toast({
        title: 'Missing Information',
        description: 'Please fill in all fields',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    const result = await createCommunity(newCommunity);
    
    if (result.success) {
      toast({
        title: 'Community Created',
        description: `${newCommunity.name} has been created successfully!`,
        status: 'success',
        duration: 4000,
        isClosable: true,
      });
      
      setNewCommunity({ name: '', description: '', type: 'public' });
      onCreateCommunityClose();
      loadDashboardData();
    } else {
      toast({
        title: 'Failed to Create Community',
        description: result.error,
        status: 'error',
        duration: 4000,
        isClosable: true,
      });
    }
  };

  const handleCreateProposal = async () => {
    if (!newProposal.title || !newProposal.description || !newProposal.communityId || !newProposal.endDate) {
      toast({
        title: 'Missing Information',
        description: 'Please fill in all fields',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    const result = await createProposal(newProposal);
    
    if (result.success) {
      toast({
        title: 'Proposal Created',
        description: `${newProposal.title} has been created successfully!`,
        status: 'success',
        duration: 4000,
        isClosable: true,
      });
      
      setNewProposal({
        title: '',
        description: '',
        options: ['Yes', 'No'],
        communityId: '',
        endDate: ''
      });
      onCreateProposalClose();
    } else {
      toast({
        title: 'Failed to Create Proposal',
        description: result.error,
        status: 'error',
        duration: 4000,
        isClosable: true,
      });
    }
  };

  const handleJoinRequest = async (requestId, action) => {
    const result = await updateJoinRequest(requestId, action);
    
    if (result.success) {
      toast({
        title: `Request ${action}d`,
        description: result.message,
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
      loadDashboardData();
    } else {
      toast({
        title: 'Failed to update request',
        description: result.error,
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    }
  };

  const copyInviteCode = (code) => {
    navigator.clipboard.writeText(code);
    toast({
      title: 'Copied!',
      description: 'Invitation code copied to clipboard',
      status: 'success',
      duration: 2000,
      isClosable: true,
    });
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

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
                Admin Dashboard
              </Heading>
              <Text fontSize="sm" color="gray.600">
                Welcome back, {user?.name}
              </Text>
            </VStack>
            <Spacer />
            <HStack spacing={4}>
              <Button
                leftIcon={<Icon as={FiPlus} />}
                colorScheme="brand"
                onClick={onCreateCommunityOpen}
              >
                Create Community
              </Button>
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
                  <StatLabel>Communities</StatLabel>
                  <StatNumber>{communities.length}</StatNumber>
                  <StatHelpText>Created by you</StatHelpText>
                </Stat>
              </CardBody>
            </Card>
            <Card flex={1}>
              <CardBody>
                <Stat>
                  <StatLabel>Pending Requests</StatLabel>
                  <StatNumber>{joinRequests.length}</StatNumber>
                  <StatHelpText>Awaiting approval</StatHelpText>
                </Stat>
              </CardBody>
            </Card>
            <Card flex={1}>
              <CardBody>
                <Stat>
                  <StatLabel>Total Members</StatLabel>
                  <StatNumber>{communities.reduce((sum, c) => sum + (c.memberCount || 0), 0)}</StatNumber>
                  <StatHelpText>Across all communities</StatHelpText>
                </Stat>
              </CardBody>
            </Card>
          </Flex>

          {/* Main Content */}
          <Tabs w="full" variant="enclosed">
            <TabList>
              <Tab>
                <Icon as={FiUsers} mr={2} />
                Communities
              </Tab>
              <Tab>
                <Icon as={FiCheck} mr={2} />
                Join Requests
              </Tab>
              <Tab>
                <Icon as={FiFileText} mr={2} />
                Proposals
              </Tab>
            </TabList>

            <TabPanels>
              {/* Communities Tab */}
              <TabPanel px={0}>
                <VStack spacing={6} w="full">
                  {communities.length === 0 ? (
                    <Alert status="info">
                      <AlertIcon />
                      <VStack align="start">
                        <Text fontWeight="semibold">No communities yet</Text>
                        <Text fontSize="sm">Create your first community to get started!</Text>
                      </VStack>
                    </Alert>
                  ) : (
                    communities.map((community) => (
                      <Card key={community.id} w="full">
                        <CardHeader>
                          <Flex align="center">
                            <VStack align="start" spacing={1}>
                              <Heading size="md">{community.name}</Heading>
                              <Text fontSize="sm" color="gray.600">
                                {community.description}
                              </Text>
                            </VStack>
                            <Spacer />
                            <VStack align="end" spacing={1}>
                              <Badge colorScheme="green">{community.memberCount || 0} members</Badge>
                              <HStack>
                                <Text fontSize="sm" color="gray.500">
                                  Invite Code:
                                </Text>
                                <Code colorScheme="blue">{community.inviteCode}</Code>
                                <IconButton
                                  icon={<Icon as={FiCopy} />}
                                  size="sm"
                                  variant="ghost"
                                  aria-label="Copy invite code"
                                  onClick={() => copyInviteCode(community.inviteCode)}
                                />
                              </HStack>
                            </VStack>
                          </Flex>
                        </CardHeader>
                      </Card>
                    ))
                  )}
                </VStack>
              </TabPanel>

              {/* Join Requests Tab */}
              <TabPanel px={0}>
                {joinRequests.length === 0 ? (
                  <Alert status="info">
                    <AlertIcon />
                    <Text>No pending join requests</Text>
                  </Alert>
                ) : (
                  <Card>
                    <Table variant="simple">
                      <Thead>
                        <Tr>
                          <Th>Name</Th>
                          <Th>Email</Th>
                          <Th>Phone</Th>
                          <Th>Community</Th>
                          <Th>Date</Th>
                          <Th>Actions</Th>
                        </Tr>
                      </Thead>
                      <Tbody>
                        {joinRequests.map((request) => (
                          <Tr key={request.id}>
                            <Td>{request.userName}</Td>
                            <Td>{request.userEmail}</Td>
                            <Td>{request.userPhone}</Td>
                            <Td>{request.communityName}</Td>
                            <Td>{new Date(request.createdAt).toLocaleDateString()}</Td>
                            <Td>
                              <HStack>
                                <Button
                                  size="sm"
                                  colorScheme="green"
                                  leftIcon={<Icon as={FiCheck} />}
                                  onClick={() => handleJoinRequest(request.id, 'approve')}
                                >
                                  Approve
                                </Button>
                                <Button
                                  size="sm"
                                  colorScheme="red"
                                  variant="outline"
                                  leftIcon={<Icon as={FiX} />}
                                  onClick={() => handleJoinRequest(request.id, 'reject')}
                                >
                                  Reject
                                </Button>
                              </HStack>
                            </Td>
                          </Tr>
                        ))}
                      </Tbody>
                    </Table>
                  </Card>
                )}
              </TabPanel>

              {/* Proposals Tab */}
              <TabPanel px={0}>
                <VStack spacing={4} align="stretch">
                  <Flex>
                    <Heading size="md">Proposals</Heading>
                    <Spacer />
                    <Button
                      leftIcon={<Icon as={FiPlus} />}
                      colorScheme="brand"
                      onClick={onCreateProposalOpen}
                    >
                      Create Proposal
                    </Button>
                  </Flex>
                  
                  <Alert status="info">
                    <AlertIcon />
                    <Text>Proposals feature will be available once you have active communities with members.</Text>
                  </Alert>
                </VStack>
              </TabPanel>
            </TabPanels>
          </Tabs>
        </VStack>
      </Container>

      {/* Create Community Modal */}
      <Modal isOpen={isCreateCommunityOpen} onClose={onCreateCommunityClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Create New Community</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <VStack spacing={4}>
              <FormControl isRequired>
                <FormLabel>Community Name</FormLabel>
                <Input
                  placeholder="Enter community name"
                  value={newCommunity.name}
                  onChange={(e) => setNewCommunity({...newCommunity, name: e.target.value})}
                />
              </FormControl>
              
              <FormControl isRequired>
                <FormLabel>Description</FormLabel>
                <Textarea
                  placeholder="Describe your community"
                  value={newCommunity.description}
                  onChange={(e) => setNewCommunity({...newCommunity, description: e.target.value})}
                />
              </FormControl>
              
              <FormControl>
                <FormLabel>Community Type</FormLabel>
                <Select
                  value={newCommunity.type}
                  onChange={(e) => setNewCommunity({...newCommunity, type: e.target.value})}
                >
                  <option value="public">Public</option>
                  <option value="private">Private</option>
                </Select>
              </FormControl>
            </VStack>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onCreateCommunityClose}>
              Cancel
            </Button>
            <Button colorScheme="brand" onClick={handleCreateCommunity}>
              Create Community
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Create Proposal Modal */}
      <Modal isOpen={isCreateProposalOpen} onClose={onCreateProposalClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Create New Proposal</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <VStack spacing={4}>
              <FormControl isRequired>
                <FormLabel>Community</FormLabel>
                <Select
                  placeholder="Select community"
                  value={newProposal.communityId}
                  onChange={(e) => setNewProposal({...newProposal, communityId: e.target.value})}
                >
                  {communities.map((community) => (
                    <option key={community.id} value={community.id}>
                      {community.name}
                    </option>
                  ))}
                </Select>
              </FormControl>
              
              <FormControl isRequired>
                <FormLabel>Proposal Title</FormLabel>
                <Input
                  placeholder="Enter proposal title"
                  value={newProposal.title}
                  onChange={(e) => setNewProposal({...newProposal, title: e.target.value})}
                />
              </FormControl>
              
              <FormControl isRequired>
                <FormLabel>Description</FormLabel>
                <Textarea
                  placeholder="Describe your proposal"
                  value={newProposal.description}
                  onChange={(e) => setNewProposal({...newProposal, description: e.target.value})}
                />
              </FormControl>
              
              <FormControl isRequired>
                <FormLabel>End Date</FormLabel>
                <Input
                  type="datetime-local"
                  value={newProposal.endDate}
                  onChange={(e) => setNewProposal({...newProposal, endDate: e.target.value})}
                />
              </FormControl>
            </VStack>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onCreateProposalClose}>
              Cancel
            </Button>
            <Button colorScheme="brand" onClick={handleCreateProposal}>
              Create Proposal
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  );
};

export default AdminDashboard;
