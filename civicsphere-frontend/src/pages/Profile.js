import React, { useState, useEffect } from 'react';
import {
  Box,
  Heading,
  Text,
  VStack,
  HStack,
  Card,
  CardBody,
  Avatar,
  Badge,
  Button,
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
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
  useColorModeValue
} from '@chakra-ui/react';
import { useWeb3 } from '../contexts/Web3Context';

const Profile = () => {
  const { account, isConnected, hasSBT } = useWeb3();
  const [userStats, setUserStats] = useState(null);
  const [votingHistory, setVotingHistory] = useState([]);
  const [proposalHistory, setProposalHistory] = useState([]);
  const cardBg = useColorModeValue('white', 'gray.700');

  // Mock user data - replace with actual contract calls
  useEffect(() => {
    if (account) {
      const mockUserStats = {
        memberSince: '2023-08-15',
        totalVotes: 12,
        proposalsCreated: 3,
        proposalsPassed: 2,
        votingPower: hasSBT ? 1 : 0,
        reputationScore: 85,
        contributionAmount: '45.5'
      };

      const mockVotingHistory = [
        {
          id: 1,
          proposalTitle: 'School Infrastructure Upgrade',
          vote: 'for',
          date: '2024-01-15',
          result: 'passed'
        },
        {
          id: 2,
          proposalTitle: 'Community Garden Project',
          vote: 'for',
          date: '2024-01-10',
          result: 'passed'
        },
        {
          id: 3,
          proposalTitle: 'Road Maintenance Fund',
          vote: 'against',
          date: '2024-01-05',
          result: 'rejected'
        }
      ];

      const mockProposalHistory = [
        {
          id: 1,
          title: 'Digital Library Setup',
          status: 'passed',
          votesFor: 67,
          votesAgainst: 23,
          requestedAmount: '300',
          dateCreated: '2023-12-20'
        },
        {
          id: 2,
          title: 'Youth Sports Program',
          status: 'active',
          votesFor: 34,
          votesAgainst: 12,
          requestedAmount: '150',
          dateCreated: '2024-01-08'
        }
      ];

      setUserStats(mockUserStats);
      setVotingHistory(mockVotingHistory);
      setProposalHistory(mockProposalHistory);
    }
  }, [account, hasSBT]);

  const formatAddress = (address) => {
    if (!address) return '';
    return `${address.slice(0, 8)}...${address.slice(-6)}`;
  };

  const getVoteColor = (vote) => {
    switch (vote) {
      case 'for': return 'green';
      case 'against': return 'red';
      case 'abstain': return 'gray';
      default: return 'gray';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'blue';
      case 'passed': return 'green';
      case 'rejected': return 'red';
      default: return 'gray';
    }
  };

  if (!isConnected) {
    return (
      <Box textAlign="center" py={20}>
        <Heading mb={4}>Connect Wallet</Heading>
        <Text color="gray.600">
          Please connect your wallet to view your profile
        </Text>
      </Box>
    );
  }

  if (!userStats) {
    return (
      <Box textAlign="center" py={20}>
        <Text>Loading profile data...</Text>
      </Box>
    );
  }

  return (
    <VStack spacing={6} align="stretch">
      <Box>
        <Heading size="lg">User Profile</Heading>
        <Text color="gray.600">
          Your participation and contribution to the community
        </Text>
      </Box>

      {/* Profile Header */}
      <Card bg={cardBg}>
        <CardBody>
          <HStack spacing={6} align="start">
            <Avatar size="xl" name={account} />
            <VStack align="start" spacing={3} flex={1}>
              <VStack align="start" spacing={1}>
                <Heading size="md">{formatAddress(account)}</Heading>
                <HStack>
                  <Badge colorScheme={hasSBT ? 'green' : 'orange'} size="lg">
                    {hasSBT ? 'Verified Member' : 'Unverified'}
                  </Badge>
                  <Badge colorScheme="blue">
                    Member since {userStats.memberSince}
                  </Badge>
                </HStack>
              </VStack>
              
              {!hasSBT && (
                <Alert status="warning" size="sm">
                  <AlertIcon />
                  <AlertTitle fontSize="sm">Complete Verification</AlertTitle>
                  <AlertDescription fontSize="sm">
                    Link your Aadhaar/DigiLocker to get full governance rights
                  </AlertDescription>
                </Alert>
              )}
              
              <Button colorScheme="blue" size="sm">
                {hasSBT ? 'Update Profile' : 'Complete Verification'}
              </Button>
            </VStack>
          </HStack>
        </CardBody>
      </Card>

      {/* Stats Grid */}
      <Grid templateColumns="repeat(auto-fit, minmax(200px, 1fr))" gap={6}>
        <GridItem>
          <Card bg={cardBg}>
            <CardBody>
              <Stat>
                <StatLabel>Voting Power</StatLabel>
                <StatNumber>{userStats.votingPower}</StatNumber>
                <StatHelpText>
                  {hasSBT ? 'Full voting rights' : 'Verification required'}
                </StatHelpText>
              </Stat>
            </CardBody>
          </Card>
        </GridItem>
        
        <GridItem>
          <Card bg={cardBg}>
            <CardBody>
              <Stat>
                <StatLabel>Total Votes Cast</StatLabel>
                <StatNumber>{userStats.totalVotes}</StatNumber>
                <StatHelpText>Participation in governance</StatHelpText>
              </Stat>
            </CardBody>
          </Card>
        </GridItem>
        
        <GridItem>
          <Card bg={cardBg}>
            <CardBody>
              <Stat>
                <StatLabel>Proposals Created</StatLabel>
                <StatNumber>{userStats.proposalsCreated}</StatNumber>
                <StatHelpText>{userStats.proposalsPassed} passed</StatHelpText>
              </Stat>
            </CardBody>
          </Card>
        </GridItem>
        
        <GridItem>
          <Card bg={cardBg}>
            <CardBody>
              <Stat>
                <StatLabel>Reputation Score</StatLabel>
                <StatNumber>{userStats.reputationScore}</StatNumber>
                <StatHelpText>Community standing</StatHelpText>
              </Stat>
            </CardBody>
          </Card>
        </GridItem>
        
        <GridItem>
          <Card bg={cardBg}>
            <CardBody>
              <Stat>
                <StatLabel>Total Contributions</StatLabel>
                <StatNumber>{userStats.contributionAmount} AVAX</StatNumber>
                <StatHelpText>To community treasury</StatHelpText>
              </Stat>
            </CardBody>
          </Card>
        </GridItem>
      </Grid>

      {/* Activity Tabs */}
      <Card bg={cardBg}>
        <CardBody>
          <Tabs variant="enclosed">
            <TabList>
              <Tab>Voting History</Tab>
              <Tab>My Proposals</Tab>
              <Tab>SBT Details</Tab>
            </TabList>

            <TabPanels>
              {/* Voting History */}
              <TabPanel px={0}>
                <VStack align="stretch" spacing={4}>
                  <Heading size="md">Voting History</Heading>
                  <Box overflowX="auto">
                    <Table variant="simple">
                      <Thead>
                        <Tr>
                          <Th>Proposal</Th>
                          <Th>Your Vote</Th>
                          <Th>Date</Th>
                          <Th>Result</Th>
                        </Tr>
                      </Thead>
                      <Tbody>
                        {votingHistory.map((vote) => (
                          <Tr key={vote.id}>
                            <Td>{vote.proposalTitle}</Td>
                            <Td>
                              <Badge colorScheme={getVoteColor(vote.vote)}>
                                {vote.vote}
                              </Badge>
                            </Td>
                            <Td>{vote.date}</Td>
                            <Td>
                              <Badge colorScheme={getStatusColor(vote.result)}>
                                {vote.result}
                              </Badge>
                            </Td>
                          </Tr>
                        ))}
                      </Tbody>
                    </Table>
                  </Box>
                </VStack>
              </TabPanel>

              {/* My Proposals */}
              <TabPanel px={0}>
                <VStack align="stretch" spacing={4}>
                  <Heading size="md">My Proposals</Heading>
                  <Box overflowX="auto">
                    <Table variant="simple">
                      <Thead>
                        <Tr>
                          <Th>Title</Th>
                          <Th>Status</Th>
                          <Th>Votes For/Against</Th>
                          <Th>Amount</Th>
                          <Th>Date Created</Th>
                        </Tr>
                      </Thead>
                      <Tbody>
                        {proposalHistory.map((proposal) => (
                          <Tr key={proposal.id}>
                            <Td>{proposal.title}</Td>
                            <Td>
                              <Badge colorScheme={getStatusColor(proposal.status)}>
                                {proposal.status}
                              </Badge>
                            </Td>
                            <Td>
                              <Text fontSize="sm">
                                {proposal.votesFor} / {proposal.votesAgainst}
                              </Text>
                            </Td>
                            <Td>{proposal.requestedAmount} AVAX</Td>
                            <Td>{proposal.dateCreated}</Td>
                          </Tr>
                        ))}
                      </Tbody>
                    </Table>
                  </Box>
                </VStack>
              </TabPanel>

              {/* SBT Details */}
              <TabPanel px={0}>
                <VStack align="stretch" spacing={4}>
                  <Heading size="md">Soulbound Token (SBT) Details</Heading>
                  {hasSBT ? (
                    <VStack align="stretch" spacing={4}>
                      <Box p={4} bg="green.50" borderRadius="md">
                        <Text fontWeight="semibold" color="green.700" mb={2}>
                          ✅ Identity Verified
                        </Text>
                        <VStack align="start" spacing={1} fontSize="sm" color="green.600">
                          <Text>Token ID: SBT_001234567</Text>
                          <Text>Issued: {userStats.memberSince}</Text>
                          <Text>Verification Method: Aadhaar + DigiLocker</Text>
                          <Text>Status: Active</Text>
                        </VStack>
                      </Box>
                      
                      <Box p={4} bg="blue.50" borderRadius="md">
                        <Text fontWeight="semibold" color="blue.700" mb={2}>
                          Governance Rights
                        </Text>
                        <VStack align="start" spacing={1} fontSize="sm" color="blue.600">
                          <Text>• Create proposals: ✅ Enabled</Text>
                          <Text>• Vote on proposals: ✅ Enabled</Text>
                          <Text>• Participate in treasury decisions: ✅ Enabled</Text>
                          <Text>• Access to member-only features: ✅ Enabled</Text>
                        </VStack>
                      </Box>
                    </VStack>
                  ) : (
                    <Alert status="warning">
                      <AlertIcon />
                      <AlertTitle>Identity Verification Pending</AlertTitle>
                      <AlertDescription>
                        Complete your identity verification to receive your Soulbound Token and unlock full governance rights.
                      </AlertDescription>
                    </Alert>
                  )}
                </VStack>
              </TabPanel>
            </TabPanels>
          </Tabs>
        </CardBody>
      </Card>

      {/* Chainlink Integration Status */}
      <Card bg={cardBg}>
        <CardBody>
          <Heading size="md" mb={4}>Blockchain Integration Status</Heading>
          <Grid templateColumns="repeat(auto-fit, minmax(250px, 1fr))" gap={4}>
            <Box p={4} bg="green.50" borderRadius="md">
              <VStack align="start" spacing={2}>
                <Text fontWeight="semibold" color="green.700">
                  Chainlink VRF
                </Text>
                <Text fontSize="sm" color="green.600">
                  Random selection verified for all your votes
                </Text>
                <Text fontSize="xs" color="green.500">
                  Last verification: Jan 15, 2024
                </Text>
              </VStack>
            </Box>
            
            <Box p={4} bg="blue.50" borderRadius="md">
              <VStack align="start" spacing={2}>
                <Text fontWeight="semibold" color="blue.700">
                  Identity Verification
                </Text>
                <Text fontSize="sm" color="blue.600">
                  {hasSBT ? 'Chainlink Functions: Verified' : 'Pending verification'}
                </Text>
                <Text fontSize="xs" color="blue.500">
                  Status: {hasSBT ? 'Active' : 'Incomplete'}
                </Text>
              </VStack>
            </Box>
            
            <Box p={4} bg="purple.50" borderRadius="md">
              <VStack align="start" spacing={2}>
                <Text fontWeight="semibold" color="purple.700">
                  Automated Actions
                </Text>
                <Text fontSize="sm" color="purple.600">
                  Chainlink Automation: 3 scheduled tasks
                </Text>
                <Text fontSize="xs" color="purple.500">
                  Next execution: Feb 1, 2024
                </Text>
              </VStack>
            </Box>
          </Grid>
        </CardBody>
      </Card>
    </VStack>
  );
};

export default Profile;