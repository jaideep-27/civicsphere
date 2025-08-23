import React, { useState, useEffect } from 'react';
import {
  Box,
  Heading,
  Text,
  VStack,
  HStack,
  Card,
  CardBody,
  Button,
  Progress,
  Badge,
  Divider,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
  useToast,
  useColorModeValue
} from '@chakra-ui/react';
import { useSearchParams } from 'react-router-dom';
import { useWeb3 } from '../contexts/Web3Context';

const Voting = () => {
  const { isConnected, hasSBT, account } = useWeb3();
  const [searchParams] = useSearchParams();
  const [activeProposals, setActiveProposals] = useState([]);
  const [userVotes, setUserVotes] = useState({});
  const [isVoting, setIsVoting] = useState(false);
  const toast = useToast();
  const cardBg = useColorModeValue('white', 'gray.700');

  const proposalId = searchParams.get('proposal');

  // Mock active proposals - replace with actual contract calls
  useEffect(() => {
    const mockActiveProposals = [
      {
        id: 1,
        title: 'School Infrastructure Upgrade',
        description: 'Renovate classrooms and install new computers for the village school. This project will benefit over 200 students and improve the quality of education in our community.',
        requestedAmount: '500',
        votesFor: 45,
        votesAgainst: 12,
        totalVotes: 57,
        deadline: '2024-02-15T23:59:59',
        proposer: '0x1234...5678',
        category: 'Education',
        vrfRequestId: 'vrf_123456789',
        randomSeed: '0x9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f9a8b'
      },
      {
        id: 3,
        title: 'Emergency Relief Fund',
        description: 'Establish emergency fund for natural disaster response. This fund will ensure our community is prepared for unexpected events.',
        requestedAmount: '1000',
        votesFor: 23,
        votesAgainst: 8,
        totalVotes: 31,
        deadline: '2024-03-01T23:59:59',
        proposer: '0x5555...7777',
        category: 'Emergency',
        vrfRequestId: 'vrf_987654321',
        randomSeed: '0x1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b'
      }
    ];
    setActiveProposals(mockActiveProposals);

    // Mock user votes
    setUserVotes({
      1: null, // No vote yet
      3: 'for' // Already voted
    });
  }, []);

  const handleVote = async (proposalId, voteType) => {
    if (!hasSBT) {
      toast({
        title: 'Verification Required',
        description: 'You need to complete identity verification to vote.',
        status: 'warning',
        duration: 5000,
        isClosable: true,
      });
      return;
    }

    setIsVoting(true);
    
    try {
      // Mock voting transaction - replace with actual contract call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Update local state
      setUserVotes(prev => ({
        ...prev,
        [proposalId]: voteType
      }));

      // Update proposal vote counts
      setActiveProposals(prev => prev.map(proposal => {
        if (proposal.id === proposalId) {
          return {
            ...proposal,
            votesFor: voteType === 'for' ? proposal.votesFor + 1 : proposal.votesFor,
            votesAgainst: voteType === 'against' ? proposal.votesAgainst + 1 : proposal.votesAgainst,
            totalVotes: proposal.totalVotes + 1
          };
        }
        return proposal;
      }));

      toast({
        title: 'Vote Submitted',
        description: `Your vote "${voteType}" has been recorded on the blockchain.`,
        status: 'success',
        duration: 5000,
        isClosable: true,
      });
    } catch (error) {
      toast({
        title: 'Vote Failed',
        description: 'There was an error submitting your vote. Please try again.',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setIsVoting(false);
    }
  };

  const getTimeRemaining = (deadline) => {
    const now = new Date();
    const end = new Date(deadline);
    const diff = end - now;
    
    if (diff <= 0) return 'Voting ended';
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    
    if (days > 0) return `${days} days, ${hours} hours remaining`;
    return `${hours} hours remaining`;
  };

  if (!isConnected) {
    return (
      <Box textAlign="center" py={20}>
        <Heading mb={4}>Connect Wallet</Heading>
        <Text color="gray.600">
          Please connect your wallet to participate in voting
        </Text>
      </Box>
    );
  }

  const filteredProposals = proposalId 
    ? activeProposals.filter(p => p.id === parseInt(proposalId))
    : activeProposals;

  return (
    <VStack spacing={6} align="stretch">
      <Box>
        <Heading size="lg">Active Voting</Heading>
        <Text color="gray.600">
          Cast your vote on active community proposals
        </Text>
      </Box>

      {!hasSBT && (
        <Alert status="warning">
          <AlertIcon />
          <AlertTitle>Identity Verification Required</AlertTitle>
          <AlertDescription>
            You need to complete identity verification to participate in voting.
          </AlertDescription>
        </Alert>
      )}

      {filteredProposals.map((proposal) => (
        <Card key={proposal.id} bg={cardBg}>
          <CardBody>
            <VStack align="stretch" spacing={6}>
              <HStack justify="space-between">
                <Badge colorScheme="blue" size="lg">
                  Proposal #{proposal.id}
                </Badge>
                <Badge colorScheme="orange">
                  {getTimeRemaining(proposal.deadline)}
                </Badge>
              </HStack>

              <Box>
                <Heading size="md" mb={3}>{proposal.title}</Heading>
                <Text color="gray.600" mb={4}>
                  {proposal.description}
                </Text>
                <HStack spacing={4} fontSize="sm" color="gray.500">
                  <Text>Requested: {proposal.requestedAmount} AVAX</Text>
                  <Text>Category: {proposal.category}</Text>
                  <Text>By: {proposal.proposer}</Text>
                </HStack>
              </Box>

              <Box>
                <HStack justify="space-between" mb={3}>
                  <Text fontWeight="semibold">Current Results</Text>
                  <Text fontSize="sm" color="gray.500">
                    Total Votes: {proposal.totalVotes}
                  </Text>
                </HStack>
                
                <VStack spacing={2}>
                  <HStack w="full" justify="space-between">
                    <Text fontSize="sm">For ({proposal.votesFor})</Text>
                    <Text fontSize="sm" color="green.500">
                      {proposal.totalVotes > 0 ? Math.round((proposal.votesFor / proposal.totalVotes) * 100) : 0}%
                    </Text>
                  </HStack>
                  <Progress 
                    value={proposal.totalVotes > 0 ? (proposal.votesFor / proposal.totalVotes) * 100 : 0}
                    colorScheme="green" 
                    size="md" 
                    w="full"
                  />
                  
                  <HStack w="full" justify="space-between">
                    <Text fontSize="sm">Against ({proposal.votesAgainst})</Text>
                    <Text fontSize="sm" color="red.500">
                      {proposal.totalVotes > 0 ? Math.round((proposal.votesAgainst / proposal.totalVotes) * 100) : 0}%
                    </Text>
                  </HStack>
                  <Progress 
                    value={proposal.totalVotes > 0 ? (proposal.votesAgainst / proposal.totalVotes) * 100 : 0}
                    colorScheme="red" 
                    size="md" 
                    w="full"
                  />
                </VStack>
              </Box>

              <Divider />

              {/* Chainlink VRF Information */}
              <Box bg="blue.50" p={4} borderRadius="md">
                <Text fontWeight="semibold" color="blue.700" mb={2}>
                  Chainlink VRF Verification
                </Text>
                <VStack align="start" spacing={1} fontSize="sm" color="blue.600">
                  <Text>Request ID: {proposal.vrfRequestId}</Text>
                  <Text>Random Seed: {proposal.randomSeed.slice(0, 20)}...</Text>
                  <Text>Status: ✅ Verified Random Selection</Text>
                </VStack>
              </Box>

              {userVotes[proposal.id] ? (
                <Alert status="info">
                  <AlertIcon />
                  <AlertDescription>
                    You have already voted "{userVotes[proposal.id]}" on this proposal.
                  </AlertDescription>
                </Alert>
              ) : (
                <HStack spacing={4} justify="center">
                  <Button
                    colorScheme="green"
                    size="lg"
                    onClick={() => handleVote(proposal.id, 'for')}
                    isLoading={isVoting}
                    isDisabled={!hasSBT}
                    flex={1}
                  >
                    Vote For
                  </Button>
                  <Button
                    colorScheme="red"
                    size="lg"
                    onClick={() => handleVote(proposal.id, 'against')}
                    isLoading={isVoting}
                    isDisabled={!hasSBT}
                    flex={1}
                  >
                    Vote Against
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={() => handleVote(proposal.id, 'abstain')}
                    isLoading={isVoting}
                    isDisabled={!hasSBT}
                    flex={1}
                  >
                    Abstain
                  </Button>
                </HStack>
              )}
            </VStack>
          </CardBody>
        </Card>
      ))}

      {filteredProposals.length === 0 && (
        <Card bg={cardBg}>
          <CardBody textAlign="center" py={10}>
            <Text color="gray.500">No active proposals for voting</Text>
            <Text fontSize="sm" color="gray.400" mt={2}>
              Check back later or create a new proposal
            </Text>
          </CardBody>
        </Card>
      )}
    </VStack>
  );
};

export default Voting;