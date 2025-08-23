import React, { useState, useEffect } from 'react';
import {
  Box,
  Heading,
  Text,
  VStack,
  HStack,
  Card,
  CardBody,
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
  useColorModeValue
} from '@chakra-ui/react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useWeb3 } from '../contexts/Web3Context';

const Treasury = () => {
  const { isConnected } = useWeb3();
  const [treasuryData, setTreasuryData] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [fundAllocation, setFundAllocation] = useState([]);
  const cardBg = useColorModeValue('white', 'gray.700');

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

  if (!isConnected) {
    return (
      <Box textAlign="center" py={20}>
        <Heading mb={4}>Connect Wallet</Heading>
        <Text color="gray.600">
          Please connect your wallet to view treasury information
        </Text>
      </Box>
    );
  }

  if (!treasuryData) {
    return (
      <Box textAlign="center" py={20}>
        <Text>Loading treasury data...</Text>
      </Box>
    );
  }

  return (
    <VStack spacing={6} align="stretch">
      <Box>
        <Heading size="lg">Community Treasury</Heading>
        <Text color="gray.600">
          Transparent fund management and allocation tracking
        </Text>
      </Box>

      {/* Treasury Stats */}
      <Grid templateColumns="repeat(auto-fit, minmax(200px, 1fr))" gap={6}>
        <GridItem>
          <Card bg={cardBg}>
            <CardBody>
              <Stat>
                <StatLabel>Total Balance</StatLabel>
                <StatNumber>{treasuryData.totalBalance} AVAX</StatNumber>
                <StatHelpText>Community treasury</StatHelpText>
              </Stat>
            </CardBody>
          </Card>
        </GridItem>
        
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
    </VStack>
  );
};

export default Treasury;