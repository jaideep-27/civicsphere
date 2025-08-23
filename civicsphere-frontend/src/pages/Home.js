import React from 'react';
import {
  Box,
  Grid,
  GridItem,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  Card,
  CardBody,
  Heading,
  Text,
  VStack,
  HStack,
  Badge,
  Button
} from '@chakra-ui/react';
import { useAuth } from '../contexts/AuthContext';
import { useWeb3 } from '../contexts/Web3Context';

const Home = () => {
  const { user } = useAuth();
  const { isConnected, account, connectWallet } = useWeb3();

  // Mock data - replace with actual contract calls
  const stats = {
    totalProposals: 24,
    activeVotes: 3,
    treasuryBalance: '1,250.5',
    memberCount: 156
  };

  const recentActivity = [
    { type: 'proposal', title: 'School Infrastructure Upgrade', status: 'active' },
    { type: 'vote', title: 'Community Garden Project', status: 'passed' },
    { type: 'funding', title: 'Emergency Relief Fund', status: 'funded' }
  ];

  return (
    <VStack spacing={8} align="stretch">
      <Box>
        <Heading size="lg" mb={2} color="gray.900">
          Welcome back, {user?.name}!
        </Heading>
        <Text color="gray.600">
          Here's what's happening in your community.
        </Text>
      </Box>

      {/* Identity & Wallet Status */}
      <Grid templateColumns={{ base: '1fr', md: '1fr 1fr' }} gap={6}>
        <Card bg="white" borderColor="gray.200">
          <CardBody>
            <HStack justify="space-between">
              <VStack align="start" spacing={1}>
                <Text fontWeight="semibold" color="gray.900">Account Status</Text>
                <Badge colorScheme="green" size="lg">
                  Active Member
                </Badge>
              </VStack>
              <Button colorScheme="brand" size="sm">
                View Profile
              </Button>
            </HStack>
          </CardBody>
        </Card>

        <Card bg="white" borderColor="gray.200">
          <CardBody>
            <HStack justify="space-between">
              <VStack align="start" spacing={1}>
                <Text fontWeight="semibold" color="gray.900">Wallet Status</Text>
                <Badge colorScheme={isConnected ? 'green' : 'red'} size="lg">
                  {isConnected ? 'Connected' : 'Not Connected'}
                </Badge>
              </VStack>
              {!isConnected && (
                <Button colorScheme="brand" size="sm" onClick={connectWallet}>
                  Connect Wallet
                </Button>
              )}
            </HStack>
          </CardBody>
        </Card>
      </Grid>

      {/* Stats Grid */}
      <Grid templateColumns="repeat(auto-fit, minmax(200px, 1fr))" gap={6}>
        <GridItem>
          <Card bg="white" borderColor="gray.200">
            <CardBody>
              <Stat>
                <StatLabel color="gray.600">Total Proposals</StatLabel>
                <StatNumber color="gray.900">{stats.totalProposals}</StatNumber>
                <StatHelpText color="gray.500">+3 this month</StatHelpText>
              </Stat>
            </CardBody>
          </Card>
        </GridItem>
        
        <GridItem>
          <Card bg="white" borderColor="gray.200">
            <CardBody>
              <Stat>
                <StatLabel color="gray.600">Active Votes</StatLabel>
                <StatNumber color="brand.500">{stats.activeVotes}</StatNumber>
                <StatHelpText color="gray.500">Awaiting your vote</StatHelpText>
              </Stat>
            </CardBody>
          </Card>
        </GridItem>
        
        <GridItem>
          <Card bg="white" borderColor="gray.200">
            <CardBody>
              <Stat>
                <StatLabel color="gray.600">Treasury Balance</StatLabel>
                <StatNumber color="gray.900">{stats.treasuryBalance} AVAX</StatNumber>
                <StatHelpText color="gray.500">Community funds</StatHelpText>
              </Stat>
            </CardBody>
          </Card>
        </GridItem>
        
        <GridItem>
          <Card bg="white" borderColor="gray.200">
            <CardBody>
              <Stat>
                <StatLabel color="gray.600">Verified Members</StatLabel>
                <StatNumber color="gray.900">{stats.memberCount}</StatNumber>
                <StatHelpText color="gray.500">Active participants</StatHelpText>
              </Stat>
            </CardBody>
          </Card>
        </GridItem>
      </Grid>

      {/* Recent Activity */}
      <Card bg="white" borderColor="gray.200">
        <CardBody>
          <Heading size="md" mb={4} color="gray.900">Recent Activity</Heading>
          <VStack spacing={3} align="stretch">
            {recentActivity.map((activity, index) => (
              <HStack key={index} justify="space-between" p={3} bg="gray.50" borderRadius="md" borderColor="gray.200" borderWidth={1}>
                <VStack align="start" spacing={1}>
                  <Text fontWeight="medium" color="gray.900">{activity.title}</Text>
                  <Text fontSize="sm" color="gray.600" textTransform="capitalize">
                    {activity.type}
                  </Text>
                </VStack>
                <Badge 
                  colorScheme={
                    activity.status === 'active' ? 'brand' :
                    activity.status === 'passed' ? 'green' : 'gray'
                  }
                >
                  {activity.status}
                </Badge>
              </HStack>
            ))}
          </VStack>
        </CardBody>
      </Card>

      {/* Chainlink Integration Status */}
      <Card bg="white" borderColor="gray.200">
        <CardBody>
          <Heading size="md" mb={4} color="gray.900">Oracle & Automation Status</Heading>
          <Grid templateColumns="repeat(auto-fit, minmax(250px, 1fr))" gap={4}>
            <Box p={3} bg="green.50" borderRadius="md" borderColor="green.200" borderWidth={1}>
              <Text fontWeight="semibold" color="green.700">Chainlink VRF</Text>
              <Text fontSize="sm" color="green.600">Random selection active</Text>
            </Box>
            <Box p={3} bg="brand.50" borderRadius="md" borderColor="brand.200" borderWidth={1}>
              <Text fontWeight="semibold" color="brand.700">Automation</Text>
              <Text fontSize="sm" color="brand.600">3 scheduled tasks running</Text>
            </Box>
            <Box p={3} bg="gray.50" borderRadius="md" borderColor="gray.200" borderWidth={1}>
              <Text fontWeight="semibold" color="gray.700">Functions</Text>
              <Text fontSize="sm" color="gray.600">Identity verification online</Text>
            </Box>
          </Grid>
        </CardBody>
      </Card>
    </VStack>
  );
};

export default Home;