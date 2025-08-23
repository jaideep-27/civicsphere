import React, { useState, useEffect } from 'react';
import {
  Box,
  Heading,
  Text,
  VStack,
  HStack,
  Card,
  CardBody,
  Badge,
  Button,
  Grid,
  GridItem,
  Progress,
  Divider,
  useColorModeValue
} from '@chakra-ui/react';
import { Link as RouterLink } from 'react-router-dom';
import { useWeb3 } from '../contexts/Web3Context';

const Proposals = () => {
  const { isConnected, hasSBT } = useWeb3();
  const [proposals, setProposals] = useState([]);
  const cardBg = useColorModeValue('white', 'gray.700');

  // Mock proposals data - replace with actual contract calls
  useEffect(() => {
    const mockProposals = [
      {
        id: 1,
        title: 'School Infrastructure Upgrade',
        description: 'Renovate classrooms and install new computers for the village school',
        requestedAmount: '500',
        status: 'active',
        votesFor: 45,
        votesAgainst: 12,
        totalVotes: 57,
        deadline: '2024-02-15',
        proposer: '0x1234...5678',
        category: 'Education'
      },
      {
        id: 2,
        title: 'Community Garden Project',
        description: 'Create a shared garden space for organic vegetable cultivation',
        requestedAmount: '200',
        status: 'passed',
        votesFor: 78,
        votesAgainst: 15,
        totalVotes: 93,
        deadline: '2024-01-30',
        proposer: '0x9876...4321',
        category: 'Environment'
      },
      {
        id: 3,
        title: 'Emergency Relief Fund',
        description: 'Establish emergency fund for natural disaster response',
        requestedAmount: '1000',
        status: 'pending',
        votesFor: 0,
        votesAgainst: 0,
        totalVotes: 0,
        deadline: '2024-03-01',
        proposer: '0x5555...7777',
        category: 'Emergency'
      }
    ];
    setProposals(mockProposals);
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'blue';
      case 'passed': return 'green';
      case 'rejected': return 'red';
      case 'pending': return 'orange';
      default: return 'gray';
    }
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'Education': return 'purple';
      case 'Environment': return 'green';
      case 'Emergency': return 'red';
      case 'Infrastructure': return 'blue';
      default: return 'gray';
    }
  };

  if (!isConnected) {
    return (
      <Box textAlign="center" py={20}>
        <Heading mb={4}>Connect Wallet</Heading>
        <Text color="gray.600">
          Please connect your wallet to view proposals
        </Text>
      </Box>
    );
  }

  return (
    <VStack spacing={6} align="stretch">
      <HStack justify="space-between">
        <Box>
          <Heading size="lg">Community Proposals</Heading>
          <Text color="gray.600">
            Review and participate in community governance decisions
          </Text>
        </Box>
        <Button 
          as={RouterLink} 
          to="/create-proposal" 
          colorScheme="blue"
          isDisabled={!hasSBT}
        >
          Create Proposal
        </Button>
      </HStack>

      {!hasSBT && (
        <Card bg="orange.50" borderColor="orange.200" borderWidth={1}>
          <CardBody>
            <Text color="orange.700">
              You need to complete identity verification to create proposals and vote.
            </Text>
          </CardBody>
        </Card>
      )}

      <Grid templateColumns="repeat(auto-fill, minmax(400px, 1fr))" gap={6}>
        {proposals.map((proposal) => (
          <GridItem key={proposal.id}>
            <Card bg={cardBg} h="full">
              <CardBody>
                <VStack align="stretch" spacing={4}>
                  <HStack justify="space-between">
                    <Badge colorScheme={getCategoryColor(proposal.category)}>
                      {proposal.category}
                    </Badge>
                    <Badge colorScheme={getStatusColor(proposal.status)}>
                      {proposal.status}
                    </Badge>
                  </HStack>

                  <Box>
                    <Heading size="md" mb={2}>{proposal.title}</Heading>
                    <Text fontSize="sm" color="gray.600" noOfLines={3}>
                      {proposal.description}
                    </Text>
                  </Box>

                  <HStack justify="space-between">
                    <Text fontSize="sm" color="gray.500">
                      Requested: {proposal.requestedAmount} AVAX
                    </Text>
                    <Text fontSize="sm" color="gray.500">
                      Deadline: {proposal.deadline}
                    </Text>
                  </HStack>

                  {proposal.status === 'active' && (
                    <Box>
                      <HStack justify="space-between" mb={2}>
                        <Text fontSize="sm" fontWeight="medium">
                          Votes: {proposal.totalVotes}
                        </Text>
                        <Text fontSize="sm" color="gray.500">
                          For: {proposal.votesFor} | Against: {proposal.votesAgainst}
                        </Text>
                      </HStack>
                      <Progress 
                        value={(proposal.votesFor / (proposal.votesFor + proposal.votesAgainst)) * 100} 
                        colorScheme="green"
                        size="sm"
                      />
                    </Box>
                  )}

                  <Divider />

                  <HStack justify="space-between">
                    <Text fontSize="xs" color="gray.500">
                      By: {proposal.proposer}
                    </Text>
                    <HStack spacing={2}>
                      <Button size="sm" variant="outline">
                        View Details
                      </Button>
                      {proposal.status === 'active' && hasSBT && (
                        <Button 
                          size="sm" 
                          colorScheme="blue"
                          as={RouterLink}
                          to={`/voting?proposal=${proposal.id}`}
                        >
                          Vote
                        </Button>
                      )}
                    </HStack>
                  </HStack>
                </VStack>
              </CardBody>
            </Card>
          </GridItem>
        ))}
      </Grid>

      {proposals.length === 0 && (
        <Card bg={cardBg}>
          <CardBody textAlign="center" py={10}>
            <Text color="gray.500">No proposals found</Text>
            <Text fontSize="sm" color="gray.400" mt={2}>
              Be the first to create a proposal for your community
            </Text>
          </CardBody>
        </Card>
      )}
    </VStack>
  );
};

export default Proposals;