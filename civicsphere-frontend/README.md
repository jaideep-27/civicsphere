# CivicSphere Frontend

A decentralized autonomous organization (DAO) platform for transparent community governance in Indian villages, schools, housing societies, and NGOs. Built on Avalanche blockchain with Chainlink oracles integration.

## Features

### 🔐 Identity & Authentication
- MetaMask/Avalanche Wallet integration
- Soulbound Token (SBT) based identity verification
- Aadhaar/DigiLocker integration (simulated)
- Verified member governance rights

### 🗳️ Governance & Voting
- Create and view community proposals
- Transparent on-chain voting system
- Real-time vote tracking and results
- Chainlink VRF for verifiable randomness
- Automated proposal lifecycle management

### 💰 Treasury Management
- Community fund tracking and visualization
- Transparent transaction history
- Fund allocation charts and analytics
- Automated treasury operations via Chainlink

### 🔗 Chainlink Integration
- **VRF (Verifiable Random Function)**: Fair random selection and tie-breaking
- **Automation**: Scheduled blockchain actions (proposal deadlines, fund releases)
- **Functions**: Off-chain data validation and identity verification

## Tech Stack

- **Frontend**: React.js with functional components and hooks
- **UI Library**: Chakra UI for accessible, responsive components
- **Web3**: ethers.js for blockchain interaction
- **Routing**: React Router for SPA navigation
- **Charts**: Recharts for data visualization
- **Icons**: React Icons
- **Blockchain**: Avalanche C-Chain
- **Oracles**: Chainlink (VRF, Automation, Functions)

## Project Structure

```
src/
├── components/
│   └── Layout/
│       ├── Layout.js      # Main layout wrapper
│       ├── Header.js      # Navigation header with wallet connection
│       └── Sidebar.js     # Navigation sidebar
├── contexts/
│   └── Web3Context.js     # Web3 provider and wallet management
├── pages/
│   ├── Home.js           # Dashboard with stats and activity
│   ├── Proposals.js      # View all proposals
│   ├── Voting.js         # Active voting interface
│   ├── Treasury.js       # Treasury dashboard with charts
│   ├── CreateProposal.js # Proposal creation form
│   └── Profile.js        # User profile and history
└── App.js               # Main app component with routing
```

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- MetaMask or Avalanche Wallet browser extension

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd civicsphere-frontend
```

2. Install frontend dependencies:
```bash
npm install
```

3. Install backend dependencies:
```bash
npm run setup
```

4. Configure environment variables:
```bash
# Copy and edit backend environment file
cp backend/.env.example backend/.env

# Add your DigiLocker credentials (after partner registration)
# DIGILOCKER_CLIENT_ID=your_client_id
# DIGILOCKER_CLIENT_SECRET=your_client_secret
```

5. Start both frontend and backend:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser

### Alternative: Start Services Separately
```bash
# Terminal 1: Backend
npm run backend

# Terminal 2: Frontend  
npm start
```

### Wallet Setup

1. Install MetaMask or Avalanche Wallet
2. Add Avalanche C-Chain network:
   - Network Name: Avalanche C-Chain
   - RPC URL: https://api.avax.network/ext/bc/C/rpc
   - Chain ID: 43114
   - Symbol: AVAX
   - Explorer: https://snowtrace.io/

## 🔐 Authentication & Identity Verification

### DigiLocker Integration
CivicSphere uses **Government of India's DigiLocker** for secure identity verification:

- **OAuth 2.0 Flow**: Secure authorization without storing sensitive data
- **Government Verification**: Official identity verification through UIDAI
- **Privacy First**: Only stores Aadhaar reference, never full numbers
- **Blockchain Integration**: Verified identity linked to Soulbound Tokens (SBTs)

### Authentication Flow
1. **Signup**: Multi-step registration with personal and community details
2. **DigiLocker Verification**: OAuth 2.0 flow with Government of India
3. **Identity Confirmation**: Secure profile data fetch and verification
4. **Blockchain Integration**: SBT issuance for verified governance rights

## Key Components

### AuthContext
Manages user authentication, DigiLocker verification status, and user profile data.

### Web3Context
Manages wallet connection, network switching, and blockchain interactions.

### Dashboard (Home)
- Community statistics
- Recent activity feed
- Identity verification status
- Chainlink oracle status indicators

### Proposals
- Grid view of all proposals
- Filtering by status and category
- Proposal details with voting progress
- Create new proposal button (verified members only)

### Voting
- Active proposals eligible for voting
- Real-time vote casting with blockchain transactions
- Chainlink VRF verification display
- Vote history and restrictions

### Treasury
- Balance and fund allocation visualization
- Transaction history table
- Monthly inflow/outflow tracking
- Automated treasury management status

### Profile
- User statistics and reputation
- Voting and proposal history
- SBT details and governance rights
- Chainlink integration status

## Mock Data

The application currently uses mock data for demonstration purposes. In production, replace with actual smart contract calls:

- Proposal data from DAO contract
- Voting results from governance contract
- Treasury balances from treasury contract
- SBT verification from identity contract
- Chainlink oracle data from respective services

## Smart Contract Integration

To integrate with actual smart contracts:

1. Deploy CivicSphere contracts on Avalanche
2. Update contract addresses in Web3Context
3. Replace mock data with contract calls using ethers.js
4. Implement proper error handling for blockchain transactions
5. Add transaction confirmation UI

## Chainlink Integration Points

### VRF (Verifiable Random Function)
- Random voter selection for large proposals
- Tie-breaking in close votes
- Fair ordering of proposals

### Automation
- Automatic proposal deadline enforcement
- Scheduled fund releases
- Treasury rebalancing

### Functions
- Identity verification with external APIs
- Off-chain data validation
- Emergency response triggers

## Development Guidelines

### Code Style
- Use functional components with hooks
- Implement proper error handling
- Add loading states for async operations
- Follow accessibility best practices
- Use TypeScript for type safety (recommended)

### Testing
- Unit tests for components
- Integration tests for Web3 functionality
- E2E tests for user workflows

### Security
- Validate all user inputs
- Implement proper access controls
- Use secure random number generation
- Audit smart contract interactions

## Deployment

### Build for Production
```bash
npm run build
```

### Deploy to IPFS
For decentralized hosting:
```bash
# Build the app
npm run build

# Deploy to IPFS
ipfs add -r build/
```

### Environment Variables
Create `.env` file for configuration:
```
REACT_APP_AVALANCHE_RPC=https://api.avax.network/ext/bc/C/rpc
REACT_APP_DAO_CONTRACT_ADDRESS=0x...
REACT_APP_SBT_CONTRACT_ADDRESS=0x...
REACT_APP_TREASURY_CONTRACT_ADDRESS=0x...
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is licensed under the MIT License.

## Support

For support and questions:
- Create an issue on GitHub
- Join our community Discord
- Check the documentation wiki

---

Built with ❤️ for transparent community governance