# 🚀 COMPLETE MyBlockchain Integration Guide
## Everything You Need to Connect Your Frontend to the Local Avalanche Blockchain

---

## 📋 **TABLE OF CONTENTS**
1. [What Is This?](#what-is-this)
2. [System Requirements](#system-requirements)
3. [Understanding the Setup](#understanding-the-setup)
4. [Before You Start](#before-you-start)
5. [Step-by-Step Setup](#step-by-step-setup)
6. [Troubleshooting](#troubleshooting)
7. [Frontend Integration Examples](#frontend-integration-examples)
8. [Backend Integration Examples](#backend-integration-examples)
9. [MetaMask Setup](#metamask-setup)
10. [Smart Contract Deployment](#smart-contract-deployment)
11. [Testing & Verification](#testing--verification)

---

## 🤔 **WHAT IS THIS?**

You have a **local Avalanche L1 blockchain** running on another computer (10.10.11.71). This guide helps you connect your frontend/backend applications to that blockchain from a different machine.

### **Key Facts:**
- **Blockchain Name**: MyBlockchain  
- **Type**: Avalanche L1 (Layer 1) 
- **Consensus**: Proof of Stake
- **VM**: Subnet-EVM (Ethereum-compatible)
- **Network**: Private/Local (not public internet)

---

## 💻 **SYSTEM REQUIREMENTS**

### **Your Other PC (Frontend Machine) Needs:**
- **OS**: Linux, macOS, or Windows with WSL2
- **Node.js**: Version 16+ (for Web3 libraries)
- **SSH Client**: OpenSSH or PuTTY
- **Network**: Same network as blockchain PC OR internet access to blockchain PC
- **Ports**: Ability to create local port forwards

### **Blockchain PC (Source Machine) Has:**
- **IP Address**: 10.10.11.71
- **User**: admindeb
- **Blockchain Port**: 45681
- **SSH Access**: Required

---

## 🔍 **UNDERSTANDING THE SETUP**

### **The Problem:**
Your blockchain runs on `127.0.0.1:45681` (localhost only) on the blockchain PC. Other machines cannot directly access localhost addresses.

### **The Solution:**
Create a **tunnel** to forward traffic from your PC to the blockchain PC.

### **Network Diagram:**
```
Your PC (Frontend)          Blockchain PC (10.10.11.71)
┌─────────────────┐        ┌──────────────────────────┐
│ localhost:45681 │◄──SSH──│ 127.0.0.1:45681          │
│ (tunneled)      │ tunnel │ (actual blockchain)      │
└─────────────────┘        └──────────────────────────┘
```

---

## ⚠️ **BEFORE YOU START**

### **1. Verify SSH Access:**
Test that you can SSH to the blockchain PC:
```bash
ssh admindeb@10.10.11.71
```
**Expected**: You should be able to log in without errors.

### **2. Check Network Connectivity:**
```bash
ping 10.10.11.71
```
**Expected**: Should respond with ping times.

### **3. Verify Blockchain is Running:**
Ask someone on the blockchain PC to run:
```bash
curl -X POST http://127.0.0.1:45681/ext/bc/fDjmnK1pyKUGDXW381fbtwBVuuCFUsRqMkpS62TnDv3ZgELNQ/rpc \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"eth_chainId","params":[],"id":1}'
```
**Expected Response**: `{"jsonrpc":"2.0","id":1,"result":"0xa869"}`

---

## 🚀 **STEP-BY-STEP SETUP**

### **STEP 1: Create Project Directory**
```bash
mkdir myblockchain-frontend
cd myblockchain-frontend
```

### **STEP 2: Copy Required Files**
Extract the `blockchain-package.tar.gz` you received:
```bash
tar -xzf blockchain-package.tar.gz
```

**You should now have:**
- `setup-tunnel.sh` - SSH tunnel automation
- `test-connection.sh` - Connection tester  
- `blockchain-integration.js` - Web3 integration
- `remote-config-updated.js` - Configuration
- This README file

### **STEP 3: Make Scripts Executable**
```bash
chmod +x setup-tunnel.sh test-connection.sh
```

### **STEP 4: Set Up SSH Tunnel**

**IMPORTANT**: This must stay running while you work!

**Terminal 1 (SSH Tunnel - Keep Open):**
```bash
./setup-tunnel.sh
```

**Expected Output:**
```
🚀 Setting up SSH tunnel to MyBlockchain...
📡 Creating SSH tunnel...
   Local port: 45681
   Remote host: 10.10.11.71:45681

🔐 Testing SSH connection...
✅ SSH connection successful

🔗 Starting SSH tunnel...
   Keep this terminal open while working with the blockchain
   Press Ctrl+C to stop the tunnel
```

**❗ CRITICAL**: Keep this terminal window open. If you close it, the tunnel stops!

### **STEP 5: Test Connection**

**Terminal 2 (Testing):**
```bash
./test-connection.sh
```

**Expected Output:**
```
🧪 Testing MyBlockchain connection...
📡 RPC URL: http://localhost:45681/ext/bc/fDjmnK1pyKUGDXW381fbtwBVuuCFUsRqMkpS62TnDv3ZgELNQ/rpc

1️⃣ Testing port connectivity...
✅ Port 45681 is accessible

2️⃣ Testing blockchain RPC...
✅ Blockchain RPC is working
   Response: {"jsonrpc":"2.0","id":1,"result":"0xa869"}

3️⃣ Getting latest block...
✅ Latest block info retrieved
   Response: {"jsonrpc":"2.0","id":1,"result":"0x..."}

4️⃣ Checking dev account balance...
✅ Account balance retrieved
   Response: {"jsonrpc":"2.0","id":1,"result":"0xc9f2c9cd04674edea40000000"}

🎉 All tests completed!
```

**❗ If any test fails, DO NOT PROCEED. Fix the issue first!**

---

## 🛠️ **TROUBLESHOOTING**

### **Problem 1: SSH Connection Fails**
**Symptoms:** `Connection refused` or `Host unreachable`

**Solutions:**
```bash
# Test basic connectivity
ping 10.10.11.71

# Test SSH with verbose output
ssh -v admindeb@10.10.11.71

# Check if you have the right IP (ask blockchain PC owner)
ip addr show  # (run on blockchain PC)
```

### **Problem 2: SSH Tunnel Fails**
**Symptoms:** Tunnel script exits or port 45681 not accessible

**Solutions:**
```bash
# Manual tunnel creation
ssh -L 45681:127.0.0.1:45681 admindeb@10.10.11.71 -N -v

# Check if tunnel is working
netstat -tlnp | grep 45681  # Should show LISTEN
```

### **Problem 3: RPC Connection Fails**
**Symptoms:** `Connection refused` on localhost:45681

**Solutions:**
```bash
# Verify tunnel is running
ps aux | grep ssh

# Test tunnel manually
curl http://localhost:45681
# Should respond (even with 404)

# Verify blockchain is running on source PC
ssh admindeb@10.10.11.71 "curl http://127.0.0.1:45681"
```

### **Problem 4: Wrong Response from RPC**
**Symptoms:** Getting HTML instead of JSON

**Solutions:**
- Check if blockchain is actually running
- Verify the blockchain ID in the URL is correct
- Ask blockchain PC owner to restart: `avalanche network restart`

---

## 🌐 **FRONTEND INTEGRATION EXAMPLES**

### **React + Ethers.js Example:**

**1. Install Dependencies:**
```bash
npm install ethers
```

**2. Create Connection Hook:**
```javascript
// hooks/useBlockchain.js
import { useState, useEffect } from 'react';
import { ethers } from 'ethers';

const BLOCKCHAIN_CONFIG = {
  rpcUrl: 'http://localhost:45681/ext/bc/fDjmnK1pyKUGDXW381fbtwBVuuCFUsRqMkpS62TnDv3ZgELNQ/rpc',
  chainId: 43113,
  devAccount: {
    address: '0x8db97C7cEcE249c2b98bDC0226Cc4C2A57BF52FC',
    privateKey: '0x56289e99c94b6912bfc12adc093c9b51124f0dc54ac7a766b2bc5ccf558d8027'
  }
};

export function useBlockchain() {
  const [provider, setProvider] = useState(null);
  const [wallet, setWallet] = useState(null);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function connect() {
      try {
        const newProvider = new ethers.JsonRpcProvider(BLOCKCHAIN_CONFIG.rpcUrl);
        const newWallet = new ethers.Wallet(BLOCKCHAIN_CONFIG.devAccount.privateKey, newProvider);
        
        // Test connection
        await newProvider.getNetwork();
        
        setProvider(newProvider);
        setWallet(newWallet);
        setConnected(true);
        setError(null);
      } catch (err) {
        setError(err.message);
        setConnected(false);
      }
    }
    
    connect();
  }, []);

  return { provider, wallet, connected, error };
}
```

**3. Use in Component:**
```javascript
// components/BlockchainStatus.js
import { useBlockchain } from '../hooks/useBlockchain';
import { useState, useEffect } from 'react';
import { ethers } from 'ethers';

export function BlockchainStatus() {
  const { provider, wallet, connected, error } = useBlockchain();
  const [balance, setBalance] = useState('0');
  const [blockNumber, setBlockNumber] = useState(0);

  useEffect(() => {
    if (!connected || !wallet) return;

    async function fetchData() {
      try {
        const bal = await wallet.getBalance();
        const block = await provider.getBlockNumber();
        
        setBalance(ethers.formatEther(bal));
        setBlockNumber(block);
      } catch (err) {
        console.error('Error fetching data:', err);
      }
    }

    fetchData();
    
    // Refresh every 10 seconds
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, [connected, wallet, provider]);

  if (error) {
    return (
      <div className="p-4 bg-red-100 border border-red-400 rounded">
        <h3 className="text-red-800 font-bold">Blockchain Connection Error</h3>
        <p className="text-red-600">{error}</p>
        <div className="mt-2 text-sm text-red-500">
          <p>Troubleshooting:</p>
          <ul className="list-disc list-inside">
            <li>Is SSH tunnel running?</li>
            <li>Is blockchain PC online?</li>
            <li>Check network connectivity</li>
          </ul>
        </div>
      </div>
    );
  }

  if (!connected) {
    return (
      <div className="p-4 bg-yellow-100 border border-yellow-400 rounded">
        <p className="text-yellow-800">Connecting to blockchain...</p>
      </div>
    );
  }

  return (
    <div className="p-4 bg-green-100 border border-green-400 rounded">
      <h3 className="text-green-800 font-bold">✅ Connected to MyBlockchain</h3>
      <div className="mt-2 space-y-1 text-sm text-green-700">
        <p><strong>Chain ID:</strong> 43113</p>
        <p><strong>Latest Block:</strong> {blockNumber}</p>
        <p><strong>Account:</strong> {wallet?.address}</p>
        <p><strong>Balance:</strong> {balance} AVAX</p>
      </div>
    </div>
  );
}
```

### **Vue.js + Ethers.js Example:**

```javascript
// composables/useBlockchain.js
import { ref, onMounted } from 'vue';
import { ethers } from 'ethers';

export function useBlockchain() {
  const provider = ref(null);
  const wallet = ref(null);
  const connected = ref(false);
  const error = ref(null);
  const balance = ref('0');

  const connect = async () => {
    try {
      const rpcUrl = 'http://localhost:45681/ext/bc/fDjmnK1pyKUGDXW381fbtwBVuuCFUsRqMkpS62TnDv3ZgELNQ/rpc';
      const privateKey = '0x56289e99c94b6912bfc12adc093c9b51124f0dc54ac7a766b2bc5ccf558d8027';
      
      provider.value = new ethers.JsonRpcProvider(rpcUrl);
      wallet.value = new ethers.Wallet(privateKey, provider.value);
      
      // Test connection
      await provider.value.getNetwork();
      
      const bal = await wallet.value.getBalance();
      balance.value = ethers.formatEther(bal);
      
      connected.value = true;
      error.value = null;
    } catch (err) {
      error.value = err.message;
      connected.value = false;
    }
  };

  onMounted(connect);

  return {
    provider,
    wallet,
    connected,
    error,
    balance,
    connect
  };
}
```

### **Vanilla JavaScript Example:**

```javascript
// blockchain.js
class BlockchainConnection {
  constructor() {
    this.rpcUrl = 'http://localhost:45681/ext/bc/fDjmnK1pyKUGDXW381fbtwBVuuCFUsRqMkpS62TnDv3ZgELNQ/rpc';
    this.provider = null;
    this.wallet = null;
  }

  async connect() {
    try {
      // Import ethers from CDN or bundler
      const { ethers } = window; // If using CDN
      // OR: import { ethers } from 'ethers'; // If using bundler
      
      this.provider = new ethers.JsonRpcProvider(this.rpcUrl);
      this.wallet = new ethers.Wallet(
        '0x56289e99c94b6912bfc12adc093c9b51124f0dc54ac7a766b2bc5ccf558d8027',
        this.provider
      );

      // Test connection
      const network = await this.provider.getNetwork();
      console.log('Connected to chain:', network.chainId.toString());

      return true;
    } catch (error) {
      console.error('Connection failed:', error);
      return false;
    }
  }

  async getBalance() {
    if (!this.wallet) throw new Error('Not connected');
    const balance = await this.wallet.getBalance();
    return ethers.formatEther(balance);
  }

  async sendTransaction(to, amount) {
    if (!this.wallet) throw new Error('Not connected');
    
    const tx = await this.wallet.sendTransaction({
      to: to,
      value: ethers.parseEther(amount.toString())
    });

    return tx.hash;
  }
}

// Usage
const blockchain = new BlockchainConnection();
blockchain.connect().then(success => {
  if (success) {
    console.log('Blockchain connected!');
    
    blockchain.getBalance().then(balance => {
      console.log('Balance:', balance, 'AVAX');
    });
  }
});
```

---

## 🖥️ **BACKEND INTEGRATION EXAMPLES**

### **Node.js + Express Example:**

**1. Install Dependencies:**
```bash
npm install express ethers cors
```

**2. Create Server:**
```javascript
// server.js
import express from 'express';
import cors from 'cors';
import { ethers } from 'ethers';

const app = express();
app.use(cors());
app.use(express.json());

// Blockchain configuration
const BLOCKCHAIN_CONFIG = {
  rpcUrl: 'http://localhost:45681/ext/bc/fDjmnK1pyKUGDXW381fbtwBVuuCFUsRqMkpS62TnDv3ZgELNQ/rpc',
  privateKey: '0x56289e99c94b6912bfc12adc093c9b51124f0dc54ac7a766b2bc5ccf558d8027'
};

// Initialize blockchain connection
const provider = new ethers.JsonRpcProvider(BLOCKCHAIN_CONFIG.rpcUrl);
const wallet = new ethers.Wallet(BLOCKCHAIN_CONFIG.privateKey, provider);

// Health check endpoint
app.get('/health', async (req, res) => {
  try {
    const network = await provider.getNetwork();
    const blockNumber = await provider.getBlockNumber();
    
    res.json({
      status: 'healthy',
      chainId: network.chainId.toString(),
      blockNumber: blockNumber
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// Get account balance
app.get('/balance/:address?', async (req, res) => {
  try {
    const address = req.params.address || wallet.address;
    const balance = await provider.getBalance(address);
    
    res.json({
      address: address,
      balance: ethers.formatEther(balance),
      balanceWei: balance.toString()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Send transaction
app.post('/send', async (req, res) => {
  try {
    const { to, amount } = req.body;
    
    if (!to || !amount) {
      return res.status(400).json({ error: 'Missing to or amount' });
    }

    const tx = await wallet.sendTransaction({
      to: to,
      value: ethers.parseEther(amount.toString())
    });

    const receipt = await tx.wait();

    res.json({
      success: true,
      txHash: tx.hash,
      blockNumber: receipt.blockNumber
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Start server
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 Connected to blockchain at ${BLOCKCHAIN_CONFIG.rpcUrl}`);
});
```

**3. Test the API:**
```bash
# Health check
curl http://localhost:3001/health

# Get balance
curl http://localhost:3001/balance

# Send transaction
curl -X POST http://localhost:3001/send \
  -H "Content-Type: application/json" \
  -d '{"to":"0x742d35Cc6Dbf8E4D2307Deb7B4B2E9b41e6f8A33","amount":"0.1"}'
```

---

## 🦊 **METAMASK SETUP**

### **Add Custom Network:**

1. **Open MetaMask** → Networks → Add Network → Add Manually

2. **Fill in Details:**
   ```
   Network Name: MyBlockchain Local
   New RPC URL: http://localhost:45681/ext/bc/fDjmnK1pyKUGDXW381fbtwBVuuCFUsRqMkpS62TnDv3ZgELNQ/rpc
   Chain ID: 43113
   Currency Symbol: AVAX
   Block Explorer URL: (leave empty)
   ```

3. **Save and Switch** to the new network

### **Import Development Account:**

1. **MetaMask** → Account → Import Account
2. **Select Type:** Private Key
3. **Enter Private Key:** `56289e99c94b6912bfc12adc093c9b51124f0dc54ac7a766b2bc5ccf558d8027`
4. **Import**

**⚠️ WARNING: This is a development account. Never use this private key on mainnet!**

### **Test MetaMask Connection:**

```javascript
// Check if MetaMask is connected to your blockchain
async function checkMetaMaskConnection() {
  if (typeof window.ethereum !== 'undefined') {
    try {
      const chainId = await window.ethereum.request({ 
        method: 'eth_chainId' 
      });
      
      if (parseInt(chainId, 16) === 43113) {
        console.log('✅ MetaMask connected to MyBlockchain');
        return true;
      } else {
        console.log('❌ MetaMask on wrong network:', parseInt(chainId, 16));
        
        // Request network switch
        await window.ethereum.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: '0xa869' }], // 43113 in hex
        });
        
        return true;
      }
    } catch (error) {
      console.error('MetaMask error:', error);
      return false;
    }
  } else {
    console.log('❌ MetaMask not installed');
    return false;
  }
}
```

---

## 📦 **SMART CONTRACT DEPLOYMENT**

### **Using Hardhat:**

**1. Install Hardhat:**
```bash
npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox
```

**2. Configure Hardhat:**
```javascript
// hardhat.config.js
require("@nomicfoundation/hardhat-toolbox");

module.exports = {
  solidity: "0.8.19",
  networks: {
    myblockchain: {
      url: "http://localhost:45681/ext/bc/fDjmnK1pyKUGDXW381fbtwBVuuCFUsRqMkpS62TnDv3ZgELNQ/rpc",
      accounts: ["0x56289e99c94b6912bfc12adc093c9b51124f0dc54ac7a766b2bc5ccf558d8027"]
    }
  }
};
```

**3. Deploy Contract:**
```bash
npx hardhat compile
npx hardhat run scripts/deploy.js --network myblockchain
```

### **Using Foundry:**

**1. Create foundry.toml:**
```toml
[profile.default]
src = "src"
out = "out"
libs = ["lib"]

[rpc_endpoints]
myblockchain = "http://localhost:45681/ext/bc/fDjmnK1pyKUGDXW381fbtwBVuuCFUsRqMkpS62TnDv3ZgELNQ/rpc"
```

**2. Deploy Contract:**
```bash
forge create src/MyContract.sol:MyContract \
  --rpc-url myblockchain \
  --private-key 0x56289e99c94b6912bfc12adc093c9b51124f0dc54ac7a766b2bc5ccf558d8027
```

---

## ✅ **TESTING & VERIFICATION**

### **Connection Health Check Script:**

```bash
#!/bin/bash
# save as health-check.sh

echo "🏥 Blockchain Health Check"
echo "========================="

RPC_URL="http://localhost:45681/ext/bc/fDjmnK1pyKUGDXW381fbtwBVuuCFUsRqMkpS62TnDv3ZgELNQ/rpc"

# Test 1: Port accessibility
echo "1. Testing port..."
timeout 3 bash -c "</dev/tcp/localhost/45681" 2>/dev/null
if [ $? -eq 0 ]; then
    echo "   ✅ Port accessible"
else
    echo "   ❌ Port not accessible - Check SSH tunnel!"
    exit 1
fi

# Test 2: Chain ID
echo "2. Testing chain ID..."
RESPONSE=$(curl -s -m 10 -X POST "$RPC_URL" \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"eth_chainId","params":[],"id":1}')

if echo "$RESPONSE" | grep -q "0xa869"; then
    echo "   ✅ Correct chain ID (43113)"
else
    echo "   ❌ Wrong or no response: $RESPONSE"
    exit 1
fi

# Test 3: Latest block
echo "3. Getting latest block..."
BLOCK_RESPONSE=$(curl -s -m 10 -X POST "$RPC_URL" \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}')

if echo "$BLOCK_RESPONSE" | grep -q "result"; then
    BLOCK_HEX=$(echo "$BLOCK_RESPONSE" | grep -o '"result":"[^"]*"' | cut -d'"' -f4)
    BLOCK_NUM=$((16#${BLOCK_HEX#0x}))
    echo "   ✅ Latest block: $BLOCK_NUM"
else
    echo "   ❌ Could not get block number: $BLOCK_RESPONSE"
    exit 1
fi

# Test 4: Account balance
echo "4. Checking dev account..."
BALANCE_RESPONSE=$(curl -s -m 10 -X POST "$RPC_URL" \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"eth_getBalance","params":["0x8db97C7cEcE249c2b98bDC0226Cc4C2A57BF52FC","latest"],"id":1}')

if echo "$BALANCE_RESPONSE" | grep -q "result"; then
    echo "   ✅ Dev account accessible"
else
    echo "   ❌ Could not get balance: $BALANCE_RESPONSE"
    exit 1
fi

echo ""
echo "🎉 All health checks passed!"
echo "📊 Your blockchain connection is working perfectly!"
```

### **Performance Monitoring:**

```javascript
// performance-monitor.js
import { ethers } from 'ethers';

const provider = new ethers.JsonRpcProvider(
  'http://localhost:45681/ext/bc/fDjmnK1pyKUGDXW381fbtwBVuuCFUsRqMkpS62TnDv3ZgELNQ/rpc'
);

async function monitorPerformance() {
  console.log('📊 Starting performance monitoring...');
  
  const startTime = Date.now();
  
  try {
    // Test 1: Network latency
    const networkStart = Date.now();
    await provider.getNetwork();
    const networkTime = Date.now() - networkStart;
    console.log(`🌐 Network call latency: ${networkTime}ms`);
    
    // Test 2: Block retrieval speed
    const blockStart = Date.now();
    await provider.getBlockNumber();
    const blockTime = Date.now() - blockStart;
    console.log(`📦 Block retrieval time: ${blockTime}ms`);
    
    // Test 3: Balance query speed
    const balanceStart = Date.now();
    await provider.getBalance('0x8db97C7cEcE249c2b98bDC0226Cc4C2A57BF52FC');
    const balanceTime = Date.now() - balanceStart;
    console.log(`💰 Balance query time: ${balanceTime}ms`);
    
    const totalTime = Date.now() - startTime;
    console.log(`⏱️ Total test time: ${totalTime}ms`);
    
    // Performance assessment
    if (totalTime < 1000) {
      console.log('🚀 Excellent performance!');
    } else if (totalTime < 3000) {
      console.log('✅ Good performance');
    } else {
      console.log('⚠️ Slow performance - check network connection');
    }
    
  } catch (error) {
    console.error('❌ Performance test failed:', error.message);
  }
}

// Run monitoring every 30 seconds
setInterval(monitorPerformance, 30000);
monitorPerformance(); // Run once immediately
```

---

## 🚨 **COMMON ISSUES & SOLUTIONS**

### **Issue 1: "NETWORK ERROR" or "CONNECTION REFUSED"**

**Cause**: SSH tunnel is down or blockchain is offline

**Solution**:
```bash
# Check if tunnel is running
ps aux | grep "ssh.*45681"

# Restart tunnel
./setup-tunnel.sh

# Verify blockchain is running (ask blockchain PC owner)
ssh admindeb@10.10.11.71 "curl http://127.0.0.1:45681/ext/health"
```

### **Issue 2: "WRONG NETWORK" in MetaMask**

**Cause**: MetaMask connected to different network

**Solution**:
```javascript
// Programmatically switch network
await window.ethereum.request({
  method: 'wallet_switchEthereumChain',
  params: [{ chainId: '0xa869' }]
});
```

### **Issue 3: "INSUFFICIENT FUNDS" Errors**

**Cause**: Using wrong account or account has no balance

**Solution**:
```bash
# Check dev account balance
curl -X POST http://localhost:45681/ext/bc/fDjmnK1pyKUGDXW381fbtwBVuuCFUsRqMkpS62TnDv3ZgELNQ/rpc \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"eth_getBalance","params":["0x8db97C7cEcE249c2b98bDC0226Cc4C2A57BF52FC","latest"],"id":1}'

# Should return a large balance (1M AVAX)
```

### **Issue 4: "NONCE TOO HIGH" or "NONCE TOO LOW"**

**Cause**: Transaction nonce mismatch

**Solution**:
```javascript
// Reset nonce in your wallet
const nonce = await provider.getTransactionCount(wallet.address, 'pending');
const tx = await wallet.sendTransaction({
  to: recipient,
  value: amount,
  nonce: nonce
});
```

### **Issue 5: Slow Performance**

**Cause**: Network latency or overloaded blockchain

**Solution**:
```bash
# Test network latency
ping 10.10.11.71

# Check if blockchain is overloaded (ask blockchain PC owner)
ssh admindeb@10.10.11.71 "top | grep avalanchego"
```

---

## 📝 **FINAL CHECKLIST**

Before declaring success, verify all these items:

### **✅ Infrastructure Checklist:**
- [ ] SSH access to 10.10.11.71 works
- [ ] SSH tunnel script runs without errors
- [ ] Port 45681 accessible on localhost
- [ ] test-connection.sh passes all tests

### **✅ Blockchain Checklist:**
- [ ] Chain ID returns 43113 (0xa869)
- [ ] Latest block number increases over time
- [ ] Dev account has ~1M AVAX balance
- [ ] Can send test transactions

### **✅ Frontend Checklist:**
- [ ] Web3 library connects successfully
- [ ] Can read blockchain data
- [ ] Can send transactions
- [ ] MetaMask shows correct network

### **✅ Development Checklist:**
- [ ] Can deploy smart contracts
- [ ] Contracts deploy to correct addresses
- [ ] Can interact with deployed contracts
- [ ] Error handling works properly

---

## 🎯 **FINAL NOTES**

### **Important Reminders:**
1. **Keep SSH tunnel running** - close it and everything breaks
2. **This is a development setup** - not for production use
3. **Private key is PUBLIC** - never use on mainnet
4. **IP address might change** - update scripts if blockchain PC IP changes

### **Getting Help:**
- Check all troubleshooting sections first
- Verify the blockchain PC is running and accessible
- Test each component individually (SSH, tunnel, RPC)
- Contact the blockchain PC owner if blockchain is down

### **Performance Tips:**
- Keep SSH connection stable with persistent SSH config
- Use connection pooling for high-frequency requests
- Cache blockchain data when possible
- Monitor for network issues

---

**🎉 You now have everything needed to integrate your frontend with the MyBlockchain L1!**

Good luck with your development! 🚀
