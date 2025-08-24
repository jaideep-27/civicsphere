import React, { useState, useEffect } from 'react';
import {
  Box,
  Heading,
  Text,
  VStack,
  HStack,
  Card,
  CardBody,
  CardHeader,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  Grid,
  GridItem,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Badge,
  Progress,
  useColorModeValue,
  Button,
  Icon,
  Alert,
  AlertIcon,
  SimpleGrid,
  useToast,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
  useDisclosure,
  FormControl,
  FormLabel,
  NumberInput,
  NumberInputField,
  NumberInputStepper,
  NumberIncrementStepper,
  NumberDecrementStepper,
  Flex,
  Spacer,
  Divider
} from '@chakra-ui/react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  BarChart,
  Bar
} from 'recharts';
import {
  FiDollarSign,
  FiTrendingUp,
  FiTrendingDown,
  FiUsers,
  FiPlusCircle,
  FiMinusCircle,
  FiActivity,
  FiPieChart,
  FiBarChart2,
  FiCreditCard,
  FiSend,
  FiShield,
  FiZap,
  FiRefreshCw
} from 'react-icons/fi';
import { useWeb3 } from '../contexts/Web3Context';

const Treasury = () => {
  const { 
    isConnected, 
    account, 
    balance, 
    treasuryBalance, 
    blockchainStatus,
    connectWallet,
    depositToTreasury,
    formatAddress,
    formatBalance
  } = useWeb3();
  
  const [treasuryData, setTreasuryData] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [fundAllocation, setFundAllocation] = useState([]);
  const [loading, setLoading] = useState(false);
  const [depositAmount, setDepositAmount] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');
  
  const cardBg = useColorModeValue('white', 'gray.700');
  const toast = useToast();
  const { 
    isOpen: isDepositOpen, 
    onOpen: onDepositOpen, 
    onClose: onDepositClose 
  } = useDisclosure();
  const { 
    isOpen: isWithdrawOpen, 
    onOpen: onWithdrawOpen, 
    onClose: onWithdrawClose 
  } = useDisclosure();

  // Initialize treasury data
  useEffect(() => {
    loadTreasuryData();
  }, [isConnected, account]);

  const loadTreasuryData = async () => {
    try {
      // Real treasury data
      const realTreasuryData = {
        totalBalance: treasuryBalance || '0',
        availableBalance: treasuryBalance || '0',
        allocatedFunds: '0',
        totalMembers: 156,
        monthlyInflow: '25.8',
        monthlyOutflow: '12.5',
        walletBalance: balance || '0'
      };

      setTreasuryData(realTreasuryData);

      // Mock transaction history with some real data
      const mockTransactions = [
        {
          id: 1,
          type: 'deposit',
          amount: '10.0',
          from: account || '0x1234...5678',
          timestamp: new Date().toISOString(),
          txHash: '0xabc123...def456',
          status: 'completed',
          description: 'Community fund deposit'
        },
        {
          id: 2,
          type: 'withdrawal',
          amount: '5.0',
          to: '0x9876...4321',
          timestamp: new Date(Date.now() - 86400000).toISOString(),
          txHash: '0x789xyz...123abc',
          status: 'completed',
          description: 'Proposal #1 funding'
        },
        {
          id: 3,
          type: 'deposit',
          amount: '15.5',
          from: '0x5555...9999',
          timestamp: new Date(Date.now() - 172800000).toISOString(),
          txHash: '0xdef789...ghi012',
          status: 'completed',
          description: 'Monthly community contribution'
        }
      ];

      setTransactions(mockTransactions);

      // Fund allocation data
      const allocation = [
        { name: 'Active Proposals', value: 45, color: '#3182CE' },
        { name: 'Emergency Fund', value: 30, color: '#38A169' },
        { name: 'Development', value: 15, color: '#ED8936' },
        { name: 'Community Events', value: 10, color: '#805AD5' }
      ];

      setFundAllocation(allocation);
    } catch (error) {
      console.error('Failed to load treasury data:', error);
    }
  };

  const handleDeposit = async () => {
    if (!depositAmount || parseFloat(depositAmount) <= 0) {
      toast({
        title: 'Invalid Amount',
        description: 'Please enter a valid deposit amount',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    setLoading(true);
    try {
      const result = await depositToTreasury(depositAmount);
      if (result.success) {
        toast({
          title: '💰 Deposit Successful!',
          description: `${depositAmount} AVAX deposited to treasury`,
          status: 'success',
          duration: 5000,
          isClosable: true,
        });
        setDepositAmount('');
        onDepositClose();
        loadTreasuryData();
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

  const handleWithdraw = async () => {
    // Withdrawal logic would be implemented here
    toast({
      title: 'Withdrawal Feature',
      description: 'Withdrawal functionality requires governance approval',
      status: 'info',
      duration: 3000,
      isClosable: true,
    });
  };

  const refreshTreasuryData = () => {
    loadTreasuryData();
    toast({
      title: 'Data Refreshed',
      description: 'Treasury data has been updated',
      status: 'success',
      duration: 2000,
      isClosable: true,
    });
  };

  // Mock treasury data - replace with actual contract calls
  useEffect(() => {
    const mockTreasuryData = {
      totalBalance: '1,250.5',
      availableBalance: '750.3',
      allocatedFunds: '500.2',
      totalMembers: 156,
      monthlyInflow: '125.8',
      monthlyOutflow: '89.2'
    };

    const mockTransactions = [
      {
        id: 1,
        type: 'inflow',
        amount: '50.0',
        description: 'Member contribution',
        date: '2024-01-15',
        txHash: '0xabc123...',
        status: 'confirmed'
      },
      {
        id: 2,
        type: 'outflow',
        amount: '200.0',
        description: 'School Infrastructure - Proposal #1',
        date: '2024-01-10',
        txHash: '0xdef456...',
        status: 'confirmed'
      },
      {
        id: 3,
        type: 'inflow',
        amount: '75.5',
        description: 'External donation',
        date: '2024-01-08',
        txHash: '0xghi789...',
        status: 'confirmed'
      }
    ];

    const mockFundAllocation = [
      { name: 'Education', value: 300, color: '#8884d8' },
      { name: 'Infrastructure', value: 150, color: '#82ca9d' },
      { name: 'Emergency Fund', value: 50, color: '#ffc658' },
      { name: 'Available', value: 750, color: '#ff7300' }
    ];

    const mockBalanceHistory = [
      { month: 'Oct', balance: 1100 },
      { month: 'Nov', balance: 1180 },
      { month: 'Dec', balance: 1220 },
      { month: 'Jan', balance: 1250 }
    ];

    setTreasuryData({ ...mockTreasuryData, balanceHistory: mockBalanceHistory });
    setTransactions(mockTransactions);
    setFundAllocation(mockFundAllocation);
  }, []);

  return (
    <Box p={6} maxW="100%" mx="auto">
      {/* Header */}
      <Flex justify="space-between" align="center" mb={8}>
        <VStack align="start" spacing={2}>
          <Text fontSize="3xl" fontWeight="bold" bgGradient="linear(to-r, #38A169, #68D391)" bgClip="text">
            💰 Treasury Management
          </Text>
          <Text color="gray.600">
            Blockchain-powered transparent fund management
          </Text>
        </VStack>
        
        <HStack spacing={3}>
          <Button leftIcon={<FiRefreshCw />} onClick={refreshTreasuryData} size="sm">
            Refresh
          </Button>
          {!isConnected ? (
            <Button leftIcon={<FiCreditCard />} colorScheme="blue" onClick={connectWallet}>
              Connect Wallet
            </Button>
          ) : (
            <HStack spacing={2}>
              <Button leftIcon={<FiPlusCircle />} colorScheme="green" onClick={onDepositOpen}>
                Deposit
              </Button>
              <Button leftIcon={<FiMinusCircle />} colorScheme="orange" onClick={onWithdrawOpen}>
                Withdraw
              </Button>
            </HStack>
          )}
        </HStack>
      </Flex>

      {/* Blockchain Status */}
      {blockchainStatus && (
        <Alert status={blockchainStatus.success ? 'success' : 'warning'} mb={6} borderRadius="lg">
          <AlertIcon />
          <VStack align="start" spacing={1} flex={1}>
            <Text fontWeight="bold">
              {blockchainStatus.success 
                ? '🚀 Blockchain Treasury Active' 
                : '⚠️ Blockchain Connection Required'
              }
            </Text>
            <Text fontSize="sm">
              {blockchainStatus.success 
                ? 'All treasury operations are on-chain and transparent'
                : 'Connect to blockchain for real-time treasury data'
              }
            </Text>
          </VStack>
        </Alert>
      )}

      {/* Treasury Stats */}
      <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={6} mb={8}>
        <Card bg={cardBg}>
          <CardBody>
            <Stat>
              <StatLabel>
                <HStack>
                  <Icon as={FiDollarSign} color="green.500" />
                  <Text>Treasury Balance</Text>
                </HStack>
              </StatLabel>
              <StatNumber color="green.500">
                {treasuryData?.totalBalance || '0'} AVAX
              </StatNumber>
              <StatHelpText>
                <HStack>
                  <Icon as={FiTrendingUp} color="green.500" />
                  <Text>+12.5% this month</Text>
                </HStack>
              </StatHelpText>
            </Stat>
          </CardBody>
        </Card>

        <Card bg={cardBg}>
          <CardBody>
            <Stat>
              <StatLabel>
                <HStack>
                  <Icon as={FiCreditCard} color="blue.500" />
                  <Text>Your Wallet</Text>
                </HStack>
              </StatLabel>
              <StatNumber color="blue.500">
                {treasuryData?.walletBalance || '0'} AVAX
              </StatNumber>
              <StatHelpText>
                Available to deposit
              </StatHelpText>
            </Stat>
          </CardBody>
        </Card>

        <Card bg={cardBg}>
          <CardBody>
            <Stat>
              <StatLabel>
                <HStack>
                  <Icon as={FiTrendingUp} color="purple.500" />
                  <Text>Monthly Inflow</Text>
                </HStack>
              </StatLabel>
              <StatNumber color="purple.500">
                {treasuryData?.monthlyInflow || '0'} AVAX
              </StatNumber>
              <StatHelpText>
                Community contributions
              </StatHelpText>
            </Stat>
          </CardBody>
        </Card>

        <Card bg={cardBg}>
          <CardBody>
            <Stat>
              <StatLabel>
                <HStack>
                  <Icon as={FiUsers} color="orange.500" />
                  <Text>Active Members</Text>
                </HStack>
              </StatLabel>
              <StatNumber color="orange.500">
                {treasuryData?.totalMembers || '0'}
              </StatNumber>
              <StatHelpText>
                Contributing to treasury
              </StatHelpText>
            </Stat>
          </CardBody>
        </Card>
      </SimpleGrid>

      <Grid templateColumns={{ base: '1fr', lg: '2fr 1fr' }} gap={8} mb={8}>
        {/* Fund Allocation Chart */}
        <Card bg={cardBg}>
          <CardHeader>
            <HStack>
              <Icon as={FiPieChart} />
              <Text fontSize="xl" fontWeight="bold">Fund Allocation</Text>
            </HStack>
          </CardHeader>
          <CardBody>
            <Box height="300px">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={fundAllocation}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {fundAllocation.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </Box>
          </CardBody>
        </Card>

        {/* Quick Actions */}
        <Card bg={cardBg}>
          <CardHeader>
            <HStack>
              <Icon as={FiZap} />
              <Text fontSize="xl" fontWeight="bold">Quick Actions</Text>
            </HStack>
          </CardHeader>
          <CardBody>
            <VStack spacing={4} align="stretch">
              <Button 
                leftIcon={<FiPlusCircle />} 
                colorScheme="green" 
                size="lg"
                onClick={onDepositOpen}
                isDisabled={!isConnected}
              >
                Deposit to Treasury
              </Button>
              
              <Button 
                leftIcon={<FiSend />} 
                colorScheme="blue" 
                variant="outline" 
                size="lg"
                onClick={onWithdrawOpen}
                isDisabled={!isConnected}
              >
                Request Withdrawal
              </Button>
              
              <Button 
                leftIcon={<FiActivity />} 
                colorScheme="purple" 
                variant="outline" 
                size="lg"
              >
                View Proposals
              </Button>

              <Divider />
              
              <Box p={3} borderRadius="md" bg="gray.50">
                <VStack spacing={2} align="start">
                  <HStack>
                    <Icon as={FiShield} color="green.500" />
                    <Text fontWeight="bold" fontSize="sm">Security Features</Text>
                  </HStack>
                  <Text fontSize="xs" color="gray.600">
                    • Multi-signature approvals
                  </Text>
                  <Text fontSize="xs" color="gray.600">
                    • On-chain transparency
                  </Text>
                  <Text fontSize="xs" color="gray.600">
                    • Community governance
                  </Text>
                </VStack>
              </Box>
            </VStack>
          </CardBody>
        </Card>
      </Grid>

      {/* Transaction History */}
      <Card bg={cardBg}>
        <CardHeader>
          <HStack justify="space-between">
            <HStack>
              <Icon as={FiBarChart2} />
              <Text fontSize="xl" fontWeight="bold">Recent Transactions</Text>
            </HStack>
            <Badge colorScheme="blue">{transactions.length} transactions</Badge>
          </HStack>
        </CardHeader>
        <CardBody>
          <Table variant="simple" size="sm">
            <Thead>
              <Tr>
                <Th>Type</Th>
                <Th>Amount</Th>
                <Th>Address</Th>
                <Th>Description</Th>
                <Th>Status</Th>
                <Th>Date</Th>
              </Tr>
            </Thead>
            <Tbody>
              {transactions.map((tx) => (
                <Tr key={tx.id}>
                  <Td>
                    <Badge 
                      colorScheme={tx.type === 'deposit' ? 'green' : 'red'}
                      leftIcon={tx.type === 'deposit' ? <FiTrendingUp /> : <FiTrendingDown />}
                    >
                      {tx.type.toUpperCase()}
                    </Badge>
                  </Td>
                  <Td fontWeight="bold" color={tx.type === 'deposit' ? 'green.500' : 'red.500'}>
                    {tx.type === 'deposit' ? '+' : '-'}{tx.amount} AVAX
                  </Td>
                  <Td>
                    <Text fontSize="sm" fontFamily="mono">
                      {formatAddress(tx.from || tx.to)}
                    </Text>
                  </Td>
                  <Td>{tx.description}</Td>
                  <Td>
                    <Badge colorScheme="green">{tx.status}</Badge>
                  </Td>
                  <Td>
                    <Text fontSize="sm">
                      {new Date(tx.timestamp).toLocaleDateString()}
                    </Text>
                  </Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
        </CardBody>
      </Card>

      {/* Deposit Modal */}
      <Modal isOpen={isDepositOpen} onClose={onDepositClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>💰 Deposit to Treasury</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <VStack spacing={4}>
              <Alert status="info" borderRadius="md">
                <AlertIcon />
                <Box>
                  <Text fontWeight="bold">Secure Deposit</Text>
                  <Text fontSize="sm">Funds will be transferred to the community treasury smart contract</Text>
                </Box>
              </Alert>

              <FormControl isRequired>
                <FormLabel>Amount (AVAX)</FormLabel>
                <NumberInput 
                  min={0} 
                  max={parseFloat(balance) || 0}
                  precision={4}
                  value={depositAmount}
                  onChange={(value) => setDepositAmount(value)}
                >
                  <NumberInputField placeholder="0.0000" />
                  <NumberInputStepper>
                    <NumberIncrementStepper />
                    <NumberDecrementStepper />
                  </NumberInputStepper>
                </NumberInput>
              </FormControl>
              
              <Text fontSize="sm" color="gray.600">
                Available balance: {parseFloat(balance || 0).toFixed(4)} AVAX
              </Text>
              
              <Box p={3} borderRadius="md" bg="green.50" w="full">
                <Text fontSize="sm" color="green.700">
                  ✅ Transaction will be recorded on blockchain for full transparency
                </Text>
              </Box>
            </VStack>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onDepositClose}>
              Cancel
            </Button>
            <Button 
              colorScheme="green" 
              onClick={handleDeposit} 
              isLoading={loading}
              isDisabled={!depositAmount || parseFloat(depositAmount) <= 0}
            >
              Deposit Funds
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Withdraw Modal */}
      <Modal isOpen={isWithdrawOpen} onClose={onWithdrawClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>🏦 Request Withdrawal</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <VStack spacing={4}>
              <Alert status="warning" borderRadius="md">
                <AlertIcon />
                <Box>
                  <Text fontWeight="bold">Governance Required</Text>
                  <Text fontSize="sm">Withdrawals require community approval through voting</Text>
                </Box>
              </Alert>

              <FormControl isRequired>
                <FormLabel>Amount (AVAX)</FormLabel>
                <NumberInput 
                  min={0} 
                  max={parseFloat(treasuryBalance) || 0}
                  precision={4}
                  value={withdrawAmount}
                  onChange={(value) => setWithdrawAmount(value)}
                >
                  <NumberInputField placeholder="0.0000" />
                  <NumberInputStepper>
                    <NumberIncrementStepper />
                    <NumberDecrementStepper />
                  </NumberInputStepper>
                </NumberInput>
              </FormControl>
              
              <Text fontSize="sm" color="gray.600">
                Treasury balance: {parseFloat(treasuryBalance || 0).toFixed(4)} AVAX
              </Text>
            </VStack>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onWithdrawClose}>
              Cancel
            </Button>
            <Button 
              colorScheme="orange" 
              onClick={handleWithdraw}
              isLoading={loading}
            >
              Create Proposal
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Treasury Stats Grid */}
      <Grid templateColumns="repeat(auto-fit, minmax(200px, 1fr))" gap={6} mb={8}>
        <GridItem>
          <Card bg={cardBg}>
            <CardBody>
              <Stat>
                <StatLabel>Available Funds</StatLabel>
                <StatNumber>{treasuryData.availableBalance} AVAX</StatNumber>
                <StatHelpText>Ready for allocation</StatHelpText>
              </Stat>
            </CardBody>
          </Card>
        </GridItem>
        
        <GridItem>
          <Card bg={cardBg}>
            <CardBody>
              <Stat>
                <StatLabel>Allocated Funds</StatLabel>
                <StatNumber>{treasuryData.allocatedFunds} AVAX</StatNumber>
                <StatHelpText>Committed to proposals</StatHelpText>
              </Stat>
            </CardBody>
          </Card>
        </GridItem>
        
        <GridItem>
          <Card bg={cardBg}>
            <CardBody>
              <Stat>
                <StatLabel>Contributing Members</StatLabel>
                <StatNumber>{treasuryData.totalMembers}</StatNumber>
                <StatHelpText>Active participants</StatHelpText>
              </Stat>
            </CardBody>
          </Card>
        </GridItem>
      </Grid>

      {/* Charts */}
      <Grid templateColumns={{ base: '1fr', lg: '2fr 1fr' }} gap={6}>
        <GridItem>
          <Card bg={cardBg}>
            <CardBody>
              <Heading size="md" mb={4}>Balance History</Heading>
              <Box h="300px">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={treasuryData.balanceHistory}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Line 
                      type="monotone" 
                      dataKey="balance" 
                      stroke="#3182ce" 
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </Box>
            </CardBody>
          </Card>
        </GridItem>
        
        <GridItem>
          <Card bg={cardBg}>
            <CardBody>
              <Heading size="md" mb={4}>Fund Allocation</Heading>
              <Box h="300px">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={fundAllocation}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {fundAllocation.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
            </CardBody>
          </Card>
        </GridItem>
      </Grid>

      {/* Monthly Flow */}
      <Grid templateColumns="repeat(auto-fit, minmax(300px, 1fr))" gap={6}>
        <GridItem>
          <Card bg={cardBg}>
            <CardBody>
              <VStack align="stretch" spacing={4}>
                <Heading size="md">Monthly Inflow</Heading>
                <HStack justify="space-between">
                  <Text fontSize="2xl" fontWeight="bold" color="green.500">
                    +{treasuryData.monthlyInflow} AVAX
                  </Text>
                  <Badge colorScheme="green">↑ 12%</Badge>
                </HStack>
                <Progress value={75} colorScheme="green" />
                <Text fontSize="sm" color="gray.500">
                  From member contributions and donations
                </Text>
              </VStack>
            </CardBody>
          </Card>
        </GridItem>
        
        <GridItem>
          <Card bg={cardBg}>
            <CardBody>
              <VStack align="stretch" spacing={4}>
                <Heading size="md">Monthly Outflow</Heading>
                <HStack justify="space-between">
                  <Text fontSize="2xl" fontWeight="bold" color="red.500">
                    -{treasuryData.monthlyOutflow} AVAX
                  </Text>
                  <Badge colorScheme="red">↓ 8%</Badge>
                </HStack>
                <Progress value={45} colorScheme="red" />
                <Text fontSize="sm" color="gray.500">
                  Approved proposal funding
                </Text>
              </VStack>
            </CardBody>
          </Card>
        </GridItem>
      </Grid>

      {/* Recent Transactions */}
      <Card bg={cardBg}>
        <CardBody>
          <Heading size="md" mb={4}>Recent Transactions</Heading>
          <Box overflowX="auto">
            <Table variant="simple">
              <Thead>
                <Tr>
                  <Th>Type</Th>
                  <Th>Amount</Th>
                  <Th>Description</Th>
                  <Th>Date</Th>
                  <Th>Status</Th>
                  <Th>Transaction</Th>
                </Tr>
              </Thead>
              <Tbody>
                {transactions.map((tx) => (
                  <Tr key={tx.id}>
                    <Td>
                      <Badge 
                        colorScheme={tx.type === 'inflow' ? 'green' : 'red'}
                        textTransform="capitalize"
                      >
                        {tx.type}
                      </Badge>
                    </Td>
                    <Td>
                      <Text 
                        color={tx.type === 'inflow' ? 'green.500' : 'red.500'}
                        fontWeight="semibold"
                      >
                        {tx.type === 'inflow' ? '+' : '-'}{tx.amount} AVAX
                      </Text>
                    </Td>
                    <Td>{tx.description}</Td>
                    <Td>{tx.date}</Td>
                    <Td>
                      <Badge colorScheme="green">
                        {tx.status}
                      </Badge>
                    </Td>
                    <Td>
                      <Text fontSize="sm" color="blue.500" cursor="pointer">
                        {tx.txHash}
                      </Text>
                    </Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          </Box>
        </CardBody>
      </Card>

      {/* Chainlink Automation Status */}
      <Card bg={cardBg}>
        <CardBody>
          <Heading size="md" mb={4}>Automated Treasury Management</Heading>
          <Grid templateColumns="repeat(auto-fit, minmax(250px, 1fr))" gap={4}>
            <Box p={4} bg="green.50" borderRadius="md">
              <VStack align="start" spacing={2}>
                <Text fontWeight="semibold" color="green.700">
                  Monthly Distributions
                </Text>
                <Text fontSize="sm" color="green.600">
                  Chainlink Automation: Active
                </Text>
                <Text fontSize="xs" color="green.500">
                  Next execution: Feb 1, 2024
                </Text>
              </VStack>
            </Box>
            
            <Box p={4} bg="blue.50" borderRadius="md">
              <VStack align="start" spacing={2}>
                <Text fontWeight="semibold" color="blue.700">
                  Fund Rebalancing
                </Text>
                <Text fontSize="sm" color="blue.600">
                  Chainlink Automation: Active
                </Text>
                <Text fontSize="xs" color="blue.500">
                  Last executed: Jan 15, 2024
                </Text>
              </VStack>
            </Box>
            
            <Box p={4} bg="purple.50" borderRadius="md">
              <VStack align="start" spacing={2}>
                <Text fontWeight="semibold" color="purple.700">
                  Emergency Triggers
                </Text>
                <Text fontSize="sm" color="purple.600">
                  Chainlink Functions: Monitoring
                </Text>
                <Text fontSize="xs" color="purple.500">
                  Status: All systems normal
                </Text>
              </VStack>
            </Box>
          </Grid>
        </CardBody>
      </Card>
    </Box>
  );
};

export default Treasury;