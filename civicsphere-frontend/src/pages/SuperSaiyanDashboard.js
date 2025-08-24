import React, { useState, useEffect } from 'react';
import {
  Box,
  Flex,
  Grid,
  Text,
  Button,
  Badge,
  VStack,
  HStack,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  Card,
  CardBody,
  CardHeader,
  Progress,
  useColorModeValue,
  Icon,
  Alert,
  AlertIcon,
  Tooltip,
  Divider,
  useToast,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
  useDisclosure,
  Input,
  Textarea,
  FormControl,
  FormLabel,
  NumberInput,
  NumberInputField,
  NumberInputStepper,
  NumberIncrementStepper,
  NumberDecrementStepper,
  Switch,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  SimpleGrid
} from '@chakra-ui/react';
import {
  FiCreditCard,
  FiTrendingUp,
  FiUsers,
  FiThumbsUp,
  FiDollarSign,
  FiPlusCircle,
  FiSettings,
  FiActivity,
  FiPieChart,
  FiBarChart2,
  FiClock,
  FiCheck,
  FiX,
  FiExternalLink,
  FiShield,
  FiZap,
  FiGlobe,
  FiDatabase
} from 'react-icons/fi';
import { useAuth } from '../contexts/AuthContext';
import { useWeb3 } from '../contexts/Web3Context';

const SuperSaiyanDashboard = () => {
  const { user } = useAuth();
  const { 
    account, 
    balance, 
    isConnected, 
    blockchainStatus, 
    treasuryBalance,
    connectWallet,
    deployDAO,
    createCommunityOnChain,
    createProposalOnChain,
    voteOnProposal,
    depositToTreasury,
    formatAddress,
  formatBalance,
  setDaoAddress,
  setDaoArtifact
  } = useWeb3();
  
  const [loading, setLoading] = useState(false);
  const [proposals, setProposals] = useState([]);
  const [communities, setCommunities] = useState([]);
  const [treasuryStats, setTreasuryStats] = useState({
    totalFunds: '0',
    totalProposals: 0,
    activeVotes: 0,
    membersCount: 0
  });
  
  const toast = useToast();
  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const textColor = useColorModeValue('gray.800', 'white');
  
  // Modals
  const { isOpen: isDeployOpen, onOpen: onDeployOpen, onClose: onDeployClose } = useDisclosure();
  const { isOpen: isDaoToolsOpen, onOpen: onDaoToolsOpen, onClose: onDaoToolsClose } = useDisclosure();
  const { isOpen: isCommunityOpen, onOpen: onCommunityOpen, onClose: onCommunityClose } = useDisclosure();
  const { isOpen: isProposalOpen, onOpen: onProposalOpen, onClose: onProposalClose } = useDisclosure();
  const { isOpen: isTreasuryOpen, onOpen: onTreasuryOpen, onClose: onTreasuryClose } = useDisclosure();

  // Form states
  const [communityForm, setCommunityForm] = useState({ name: '', description: '' });
  const [proposalForm, setProposalForm] = useState({ 
    communityId: '', 
    title: '', 
    description: '', 
    amount: '' 
  });
  const [treasuryForm, setTreasuryForm] = useState({ amount: '' });
  const [daoAddressInput, setDaoAddressInput] = useState('');
  const [artifactName, setArtifactName] = useState('');

  useEffect(() => {
    loadDashboardData();
  }, [account, isConnected]);

  const loadDashboardData = async () => {
    try {
      // Load proposals from backend
      const token = localStorage.getItem('token');
      const headers = {};
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      const response = await fetch('http://localhost:5000/api/proposals', {
        headers: headers
      });
      
      if (response.ok) {
        const data = await response.json();
        setProposals(data.proposals || []);
      } else if (response.status === 403 || response.status === 401) {
        console.log('⚠️ Not authenticated, using demo data');
        // Use demo proposals when not authenticated
        setProposals([
          {
            id: 1,
            title: 'Improve Community Gardens',
            description: 'Fund new gardening equipment and seeds for community spaces',
            amount: '5.0',
            status: 'active',
            votes: 12,
            createdAt: new Date().toISOString()
          },
          {
            id: 2,
            title: 'Digital Library Expansion',
            description: 'Purchase digital resources and improve online access',
            amount: '8.5',
            status: 'active', 
            votes: 8,
            createdAt: new Date().toISOString()
          }
        ]);
      }

      // Update treasury stats
      setTreasuryStats({
        totalFunds: treasuryBalance,
        totalProposals: proposals.length,
        activeVotes: proposals.filter(p => p.status === 'active').length,
        membersCount: 150 // Mock data
      });
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
      // Set demo data on error
      setProposals([
        {
          id: 1,
          title: 'Community Development Fund',
          description: 'Support local community development initiatives',
          amount: '10.0',
          status: 'active',
          votes: 15,
          createdAt: new Date().toISOString()
        }
      ]);
    }
  };

  const handleDeployDAO = async () => {
    setLoading(true);
    try {
      const result = await deployDAO();
      if (result.success) {
        toast({
          title: '🚀 DAO Deployed Successfully!',
          description: `Contract deployed at: ${result.address}`,
          status: 'success',
          duration: 5000,
          isClosable: true,
        });
        onDeployClose();
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      toast({
        title: 'Deployment Failed',
        description: error.message,
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCommunity = async () => {
    setLoading(true);
    try {
      // Create on blockchain
      const blockchainResult = await createCommunityOnChain(
        communityForm.name, 
        communityForm.description
      );
      
      if (blockchainResult.success) {
        // Also create in backend
        const response = await fetch('http://localhost:5000/api/communities', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify({
            name: communityForm.name,
            description: communityForm.description,
            blockchainTxHash: blockchainResult.txHash
          })
        });

        if (response.ok) {
          toast({
            title: '🏘️ Community Created!',
            description: `${communityForm.name} created successfully on blockchain`,
            status: 'success',
            duration: 5000,
            isClosable: true,
          });
          setCommunityForm({ name: '', description: '' });
          onCommunityClose();
          loadDashboardData();
        }
      } else {
        throw new Error(blockchainResult.error);
      }
    } catch (error) {
      toast({
        title: 'Community Creation Failed',
        description: error.message,
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProposal = async () => {
    setLoading(true);
    try {
      // Create on blockchain
      const blockchainResult = await createProposalOnChain(
        proposalForm.communityId,
        proposalForm.title,
        proposalForm.description,
        proposalForm.amount
      );
      
      if (blockchainResult.success) {
        // Also create in backend
        const response = await fetch('http://localhost:5000/api/proposals', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify({
            ...proposalForm,
            blockchainTxHash: blockchainResult.txHash
          })
        });

        if (response.ok) {
          toast({
            title: '📝 Proposal Created!',
            description: `${proposalForm.title} created successfully on blockchain`,
            status: 'success',
            duration: 5000,
            isClosable: true,
          });
          setProposalForm({ communityId: '', title: '', description: '', amount: '' });
          onProposalClose();
          loadDashboardData();
        }
      } else {
        throw new Error(blockchainResult.error);
      }
    } catch (error) {
      toast({
        title: 'Proposal Creation Failed',
        description: error.message,
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async (proposalId, support) => {
    setLoading(true);
    try {
      const result = await voteOnProposal(proposalId, support);
      if (result.success) {
        toast({
          title: `🗳️ Vote Cast!`,
          description: `You voted ${support ? 'FOR' : 'AGAINST'} the proposal`,
          status: 'success',
          duration: 3000,
          isClosable: true,
        });
        loadDashboardData();
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      toast({
        title: 'Voting Failed',
        description: error.message,
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDepositTreasury = async () => {
    setLoading(true);
    try {
      const result = await depositToTreasury(treasuryForm.amount);
      if (result.success) {
        toast({
          title: '💰 Funds Deposited!',
          description: `${treasuryForm.amount} AVAX deposited to treasury`,
          status: 'success',
          duration: 5000,
          isClosable: true,
        });
        setTreasuryForm({ amount: '' });
        onTreasuryClose();
        loadDashboardData();
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      toast({
        title: 'Deposit Failed',
        description: error.message,
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box p={6} maxW="100%" mx="auto">
      {/* Header */}
      <Flex justify="space-between" align="center" mb={8}>
        <VStack align="start" spacing={2}>
          <Text fontSize="3xl" fontWeight="bold" bgGradient="linear(to-r, #667eea, #764ba2)" bgClip="text">
            🚀 SUPER SAIYAN Dashboard
          </Text>
          <Text color="gray.600">
            Welcome back, {user?.name} 👋 | Role: {user?.role?.toUpperCase()}
          </Text>
        </VStack>
        
        <VStack align="end" spacing={2}>
          {!isConnected ? (
            <Button 
              leftIcon={<FiCreditCard />} 
              colorScheme="blue" 
              onClick={connectWallet}
              size="lg"
            >
              Connect Wallet
            </Button>
          ) : (
            <VStack align="end" spacing={1}>
              <Badge colorScheme="green" p={2} borderRadius="md">
                <HStack spacing={2}>
                  <Icon as={FiShield} />
                  <Text>{formatAddress(account)}</Text>
                </HStack>
              </Badge>
              <Text fontSize="sm" color="gray.600">
                Balance: {parseFloat(balance).toFixed(4)} AVAX
              </Text>
            </VStack>
          )}
        </VStack>
      </Flex>

      {/* Blockchain Status Alert */}
      {blockchainStatus && (
        <Alert status={blockchainStatus.success ? 'success' : 'error'} mb={6} borderRadius="lg">
          <AlertIcon />
          <VStack align="start" spacing={1} flex={1}>
            <Text fontWeight="bold">
              {blockchainStatus.success ? '🎉 Blockchain Connected!' : '⚠️ Blockchain Connection Issue'}
            </Text>
            {blockchainStatus.success ? (
              <HStack spacing={4} fontSize="sm">
                <Text>Chain ID: {blockchainStatus.chainId}</Text>
                <Text>Block: {blockchainStatus.blockNumber}</Text>
                <Text>Balance: {blockchainStatus.balance} AVAX</Text>
              </HStack>
            ) : (
              <Text fontSize="sm">{blockchainStatus.error}</Text>
            )}
          </VStack>
        </Alert>
      )}

      <Tabs variant="enclosed" colorScheme="blue" mb={6}>
        <TabList>
          <Tab><Icon as={FiActivity} mr={2} />Overview</Tab>
          <Tab><Icon as={FiThumbsUp} mr={2} />Voting</Tab>
          <Tab><Icon as={FiDollarSign} mr={2} />Treasury</Tab>
          <Tab><Icon as={FiUsers} mr={2} />Community</Tab>
          <Tab><Icon as={FiSettings} mr={2} />Blockchain</Tab>
        </TabList>

        <TabPanels>
          {/* Overview Tab */}
          <TabPanel>
            <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={6} mb={8}>
              {/* Stats Cards */}
              <Card bg={bgColor} borderColor={borderColor}>
                <CardBody>
                  <Stat>
                    <StatLabel>
                      <HStack>
                        <Icon as={FiDollarSign} color="green.500" />
                        <Text>Treasury Balance</Text>
                      </HStack>
                    </StatLabel>
                    <StatNumber color="green.500">{treasuryStats.totalFunds} AVAX</StatNumber>
                    <StatHelpText>Total community funds</StatHelpText>
                  </Stat>
                </CardBody>
              </Card>

              <Card bg={bgColor} borderColor={borderColor}>
                <CardBody>
                  <Stat>
                    <StatLabel>
                      <HStack>
                        <Icon as={FiThumbsUp} color="blue.500" />
                        <Text>Active Proposals</Text>
                      <Button variant="outline" onClick={onDaoToolsOpen}>DAO Tools</Button>
                      </HStack>
                    </StatLabel>
                    <StatNumber color="blue.500">{treasuryStats.activeVotes}</StatNumber>
                    <StatHelpText>Currently voting</StatHelpText>
                  </Stat>
                </CardBody>
              </Card>

              <Card bg={bgColor} borderColor={borderColor}>
                <CardBody>
                  <Stat>
                    <StatLabel>
                      <HStack>
                        <Icon as={FiUsers} color="purple.500" />
                        <Text>Community Members</Text>
                      </HStack>
                    </StatLabel>
                    <StatNumber color="purple.500">{treasuryStats.membersCount}</StatNumber>
                    <StatHelpText>Total participants</StatHelpText>
                  </Stat>
                </CardBody>
              </Card>

              <Card bg={bgColor} borderColor={borderColor}>
                <CardBody>
                  <Stat>
                    <StatLabel>
                      <HStack>
                        <Icon as={FiTrendingUp} color="orange.500" />
                        <Text>Total Proposals</Text>
                      </HStack>
                    </StatLabel>
                    <StatNumber color="orange.500">{treasuryStats.totalProposals}</StatNumber>
                    <StatHelpText>All time created</StatHelpText>
                  </Stat>
                </CardBody>
              </Card>
            </SimpleGrid>

            {/* Recent Activities */}
            <Card bg={bgColor} borderColor={borderColor}>
              <CardHeader>
                <HStack>
                  <Icon as={FiActivity} />
                  <Text fontSize="xl" fontWeight="bold">Recent Activities</Text>
                </HStack>
              </CardHeader>
              <CardBody>
                <VStack align="stretch" spacing={4}>
                  {proposals.slice(0, 5).map((proposal, index) => (
                    <Box key={index} p={4} borderRadius="lg" bg="gray.50">
                      <HStack justify="space-between">
                        <VStack align="start" spacing={1}>
                          <Text fontWeight="bold">{proposal.title}</Text>
                          <Text fontSize="sm" color="gray.600">{proposal.description}</Text>
                        </VStack>
                        <Badge colorScheme={proposal.status === 'active' ? 'green' : 'gray'}>
                          {proposal.status}
                        </Badge>
                      </HStack>
                    </Box>
                  ))}
                </VStack>
              </CardBody>
            </Card>
          </TabPanel>

          {/* Voting Tab */}
          <TabPanel>
            <HStack justify="space-between" mb={6}>
              <Text fontSize="2xl" fontWeight="bold">🗳️ Voting Portal</Text>
              <Button leftIcon={<FiPlusCircle />} colorScheme="blue" onClick={onProposalOpen}>
                Create Proposal
              </Button>
            </HStack>

            <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={6}>
              {proposals.map((proposal, index) => (
                <Card key={index} bg={bgColor} borderColor={borderColor}>
                  <CardBody>
                    <VStack align="stretch" spacing={4}>
                      <HStack justify="space-between">
                        <Text fontSize="lg" fontWeight="bold">{proposal.title}</Text>
                        <Badge colorScheme={proposal.status === 'active' ? 'green' : 'gray'}>
                          {proposal.status}
                        </Badge>
                      </HStack>
                      
                      <Text color="gray.600">{proposal.description}</Text>
                      
                      <HStack justify="space-between">
                        <Text fontSize="sm">Amount: <strong>{proposal.amount} AVAX</strong></Text>
                        <Text fontSize="sm">Votes: <strong>{proposal.votes || 0}</strong></Text>
                      </HStack>

                      <Progress value={65} colorScheme="green" borderRadius="md" />
                      
                      <HStack spacing={3}>
                        <Button 
                          leftIcon={<FiCheck />} 
                          colorScheme="green" 
                          size="sm"
                          onClick={() => handleVote(proposal.id, true)}
                          isDisabled={proposal.status !== 'active'}
                        >
                          Vote For
                        </Button>
                        <Button 
                          leftIcon={<FiX />} 
                          colorScheme="red" 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleVote(proposal.id, false)}
                          isDisabled={proposal.status !== 'active'}
                        >
                          Vote Against
                        </Button>
                      </HStack>
                    </VStack>
                  </CardBody>
                </Card>
              ))}
            </SimpleGrid>
          </TabPanel>

          {/* Treasury Tab */}
          <TabPanel>
            <HStack justify="space-between" mb={6}>
              <Text fontSize="2xl" fontWeight="bold">💰 Treasury Management</Text>
              <Button leftIcon={<FiPlusCircle />} colorScheme="green" onClick={onTreasuryOpen}>
                Deposit Funds
              </Button>
            </HStack>

            <Grid templateColumns={{ base: '1fr', lg: '2fr 1fr' }} gap={6}>
              <Card bg={bgColor} borderColor={borderColor}>
                <CardHeader>
                  <HStack>
                    <Icon as={FiPieChart} />
                    <Text fontSize="xl" fontWeight="bold">Treasury Overview</Text>
                  </HStack>
                </CardHeader>
                <CardBody>
                  <VStack align="stretch" spacing={6}>
                    <Box p={4} borderRadius="lg" bg="green.50" borderColor="green.200" borderWidth={1}>
                      <HStack justify="space-between">
                        <Text fontSize="lg">Current Balance</Text>
                        <Text fontSize="2xl" fontWeight="bold" color="green.600">
                          {treasuryBalance} AVAX
                        </Text>
                      </HStack>
                    </Box>

                    <SimpleGrid columns={2} spacing={4}>
                      <Box p={3} borderRadius="md" bg="blue.50">
                        <Text fontSize="sm" color="gray.600">Pending Proposals</Text>
                        <Text fontSize="xl" fontWeight="bold" color="blue.600">3</Text>
                      </Box>
                      <Box p={3} borderRadius="md" bg="purple.50">
                        <Text fontSize="sm" color="gray.600">Total Disbursed</Text>
                        <Text fontSize="xl" fontWeight="bold" color="purple.600">125.5 AVAX</Text>
                      </Box>
                    </SimpleGrid>
                  </VStack>
                </CardBody>
              </Card>

              <Card bg={bgColor} borderColor={borderColor}>
                <CardHeader>
                  <HStack>
                    <Icon as={FiBarChart2} />
                    <Text fontSize="xl" fontWeight="bold">Recent Transactions</Text>
                  </HStack>
                </CardHeader>
                <CardBody>
                  <VStack align="stretch" spacing={3}>
                    <Box p={3} borderRadius="md" bg="gray.50">
                      <HStack justify="space-between">
                        <Text fontSize="sm">Deposit</Text>
                        <Text fontSize="sm" color="green.600">+10.0 AVAX</Text>
                      </HStack>
                      <Text fontSize="xs" color="gray.500">2 hours ago</Text>
                    </Box>
                    <Box p={3} borderRadius="md" bg="gray.50">
                      <HStack justify="space-between">
                        <Text fontSize="sm">Proposal Payment</Text>
                        <Text fontSize="sm" color="red.600">-5.0 AVAX</Text>
                      </HStack>
                      <Text fontSize="xs" color="gray.500">1 day ago</Text>
                    </Box>
                  </VStack>
                </CardBody>
              </Card>
            </Grid>
          </TabPanel>

          {/* Community Tab */}
          <TabPanel>
            <HStack justify="space-between" mb={6}>
              <Text fontSize="2xl" fontWeight="bold">🏘️ Community Management</Text>
              <Button leftIcon={<FiPlusCircle />} colorScheme="purple" onClick={onCommunityOpen}>
                Create Community
              </Button>
            </HStack>
            
            <Card bg={bgColor} borderColor={borderColor}>
              <CardBody>
                <Text>Community management features coming soon...</Text>
              </CardBody>
            </Card>
          </TabPanel>

          {/* Blockchain Tab */}
          <TabPanel>
            <Text fontSize="2xl" fontWeight="bold" mb={6}>⚡ Blockchain Controls</Text>
            
            <Grid templateColumns={{ base: '1fr', lg: '1fr 1fr' }} gap={6}>
              <Card bg={bgColor} borderColor={borderColor}>
                <CardHeader>
                  <HStack>
                    <Icon as={FiZap} />
                    <Text fontSize="xl" fontWeight="bold">Smart Contract Deployment</Text>
                  </HStack>
                </CardHeader>
                <CardBody>
                  <VStack align="stretch" spacing={4}>
                    <Text color="gray.600">
                      Deploy the CivicSphere DAO smart contract to enable full blockchain functionality.
                    </Text>
                    <Button 
                      leftIcon={<FiZap />} 
                      colorScheme="orange" 
                      size="lg"
                      onClick={onDeployOpen}
                      isDisabled={!isConnected}
                    >
                      Deploy DAO Contract
                    </Button>
                  </VStack>
                </CardBody>
              </Card>

              <Card bg={bgColor} borderColor={borderColor}>
                <CardHeader>
                  <HStack>
                    <Icon as={FiGlobe} />
                    <Text fontSize="xl" fontWeight="bold">Network Information</Text>
                  </HStack>
                </CardHeader>
                <CardBody>
                  <VStack align="stretch" spacing={3}>
                    <HStack justify="space-between">
                      <Text>Network:</Text>
                      <Text fontWeight="bold">CivicSphere Blockchain</Text>
                    </HStack>
                    <HStack justify="space-between">
                      <Text>Chain ID:</Text>
                      <Text fontWeight="bold">43113</Text>
                    </HStack>
                    <HStack justify="space-between">
                      <Text>Status:</Text>
                      <Badge colorScheme={blockchainStatus?.success ? 'green' : 'red'}>
                        {blockchainStatus?.success ? 'Connected' : 'Disconnected'}
                      </Badge>
                    </HStack>
                  </VStack>
                </CardBody>
              </Card>
            </Grid>
          </TabPanel>
        </TabPanels>
      </Tabs>

      {/* Deploy DAO Modal */}
      <Modal isOpen={isDeployOpen} onClose={onDeployClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>🚀 Deploy CivicSphere DAO</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Text mb={4}>
              This will deploy the CivicSphere DAO smart contract to the blockchain. 
              Make sure you have enough AVAX for gas fees.
            </Text>
            <Alert status="info">
              <AlertIcon />
              Estimated gas cost: ~0.01 AVAX
            </Alert>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onDeployClose}>
              Cancel
            </Button>
            <Button colorScheme="orange" onClick={handleDeployDAO} isLoading={loading}>
              Deploy Contract
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* DAO Tools Modal */}
      <Modal isOpen={isDaoToolsOpen} onClose={onDaoToolsClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>🛠️ DAO Tools</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <VStack spacing={5} align="stretch">
              <Box>
                <FormLabel>Set Existing DAO Address (Fuji)</FormLabel>
                <HStack>
                  <Input placeholder="0x..." value={daoAddressInput} onChange={(e)=>setDaoAddressInput(e.target.value)} />
                  <Button onClick={()=> setDaoAddress(daoAddressInput)}>Save</Button>
                </HStack>
              </Box>
              <Divider />
              <Box>
                <FormLabel>Upload Contract Artifact (JSON)</FormLabel>
                <Input type="file" accept="application/json" onChange={async (e)=>{
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setArtifactName(file.name);
                  try {
                    const text = await file.text();
                    const json = JSON.parse(text);
                    await setDaoArtifact(json);
                  } catch {
                    toast({ title: 'Invalid artifact file', status: 'error' });
                  }
                }} />
                {artifactName && <Text fontSize="sm" color="gray.600">Loaded: {artifactName}</Text>}
                <Text fontSize="xs" color="gray.500" mt={2}>Expected shape: {`{ abi: [...], bytecode: "0x..." }`}</Text>
              </Box>
            </VStack>
          </ModalBody>
          <ModalFooter>
            <Button onClick={onDaoToolsClose}>Close</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Create Community Modal */}
      <Modal isOpen={isCommunityOpen} onClose={onCommunityClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>🏘️ Create Community</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <VStack spacing={4}>
              <FormControl isRequired>
                <FormLabel>Community Name</FormLabel>
                <Input
                  value={communityForm.name}
                  onChange={(e) => setCommunityForm({...communityForm, name: e.target.value})}
                  placeholder="Enter community name"
                />
              </FormControl>
              <FormControl isRequired>
                <FormLabel>Description</FormLabel>
                <Textarea
                  value={communityForm.description}
                  onChange={(e) => setCommunityForm({...communityForm, description: e.target.value})}
                  placeholder="Describe your community"
                  rows={3}
                />
              </FormControl>
            </VStack>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onCommunityClose}>
              Cancel
            </Button>
            <Button colorScheme="purple" onClick={handleCreateCommunity} isLoading={loading}>
              Create Community
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Create Proposal Modal */}
      <Modal isOpen={isProposalOpen} onClose={onProposalClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>📝 Create Proposal</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <VStack spacing={4}>
              <FormControl isRequired>
                <FormLabel>Title</FormLabel>
                <Input
                  value={proposalForm.title}
                  onChange={(e) => setProposalForm({...proposalForm, title: e.target.value})}
                  placeholder="Proposal title"
                />
              </FormControl>
              <FormControl isRequired>
                <FormLabel>Description</FormLabel>
                <Textarea
                  value={proposalForm.description}
                  onChange={(e) => setProposalForm({...proposalForm, description: e.target.value})}
                  placeholder="Detailed proposal description"
                  rows={4}
                />
              </FormControl>
              <FormControl isRequired>
                <FormLabel>Requested Amount (AVAX)</FormLabel>
                <NumberInput min={0}>
                  <NumberInputField
                    value={proposalForm.amount}
                    onChange={(e) => setProposalForm({...proposalForm, amount: e.target.value})}
                    placeholder="0.0"
                  />
                  <NumberInputStepper>
                    <NumberIncrementStepper />
                    <NumberDecrementStepper />
                  </NumberInputStepper>
                </NumberInput>
              </FormControl>
            </VStack>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onProposalClose}>
              Cancel
            </Button>
            <Button colorScheme="blue" onClick={handleCreateProposal} isLoading={loading}>
              Create Proposal
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Treasury Deposit Modal */}
      <Modal isOpen={isTreasuryOpen} onClose={onTreasuryClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>💰 Deposit to Treasury</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <VStack spacing={4}>
              <FormControl isRequired>
                <FormLabel>Amount (AVAX)</FormLabel>
                <NumberInput min={0}>
                  <NumberInputField
                    value={treasuryForm.amount}
                    onChange={(e) => setTreasuryForm({...treasuryForm, amount: e.target.value})}
                    placeholder="0.0"
                  />
                  <NumberInputStepper>
                    <NumberIncrementStepper />
                    <NumberDecrementStepper />
                  </NumberInputStepper>
                </NumberInput>
              </FormControl>
              <Text fontSize="sm" color="gray.600">
                Available balance: {balance} AVAX
              </Text>
            </VStack>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onTreasuryClose}>
              Cancel
            </Button>
            <Button colorScheme="green" onClick={handleDepositTreasury} isLoading={loading}>
              Deposit Funds
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  );
};

export default SuperSaiyanDashboard;
