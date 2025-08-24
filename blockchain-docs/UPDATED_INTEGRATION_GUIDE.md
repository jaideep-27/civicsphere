# 🎯 QUICK TEST - Your Blockchain is Ready!

## ✅ **Current Working Configuration:**

- **Blockchain ID**: `fDjmnK1pyKUGDXW381fbtwBVuuCFUsRqMkpS62TnDv3ZgELNQ`
- **Local Port**: `45681`  
- **Chain ID**: `43113`
- **Pre-funded Account**: `0x8db97C7cEcE249c2b98bDC0226Cc4C2A57BF52FC`
- **Private Key**: `0x56289e99c94b6912bfc12adc093c9b51124f0dc54ac7a766b2bc5ccf558d8027`

---

## 🚀 **FOR YOUR OTHER PC - SSH Tunnel Method:**

### Step 1: Create SSH Tunnel
```bash
ssh -L 45681:127.0.0.1:45681 admindeb@10.10.11.71
```

### Step 2: Test Connection
```bash
curl -X POST http://localhost:45681/ext/bc/fDjmnK1pyKUGDXW381fbtwBVuuCFUsRqMkpS62TnDv3ZgELNQ/rpc \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"eth_chainId","params":[],"id":1}'

# Expected response: {"jsonrpc":"2.0","id":1,"result":"0xa869"}
```

### Step 3: Frontend/Backend Configuration
```javascript
const blockchainConfig = {
  rpcUrl: 'http://localhost:45681/ext/bc/fDjmnK1pyKUGDXW381fbtwBVuuCFUsRqMkpS62TnDv3ZgELNQ/rpc',
  chainId: 43113,
  devAccount: {
    address: '0x8db97C7cEcE249c2b98bDC0226Cc4C2A57BF52FC',
    privateKey: '0x56289e99c94b6912bfc12adc093c9b51124f0dc54ac7a766b2bc5ccf558d8027'
  }
};
```

---

## 🌐 **ALTERNATIVE - ngrok Method:**

Your ngrok tunnel: `https://84a750802b13.ngrok-free.app`

**RPC URL**: `https://84a750802b13.ngrok-free.app/ext/bc/fDjmnK1pyKUGDXW381fbtwBVuuCFUsRqMkpS62TnDv3ZgELNQ/rpc`

*(Note: ngrok free tier may have connection issues, SSH tunnel is more reliable)*

---

## 📱 **MetaMask Setup:**

1. **Add Network:**
   - Network Name: `MyBlockchain Local`
   - RPC URL: `http://localhost:45681/ext/bc/fDjmnK1pyKUGDXW381fbtwBVuuCFUsRqMkpS62TnDv3ZgELNQ/rpc` (after SSH tunnel)
   - Chain ID: `43113`
   - Currency Symbol: `AVAX`

2. **Import Account:**
   - Private Key: `0x56289e99c94b6912bfc12adc093c9b51124f0dc54ac7a766b2bc5ccf558d8027`
   - Balance: 1,000,000 AVAX

---

## 🔧 **Deploy Contracts:**

```bash
# Update foundry.toml with correct RPC
forge create YourContract --rpc-url http://localhost:45681/ext/bc/fDjmnK1pyKUGDXW381fbtwBVuuCFUsRqMkpS62TnDv3ZgELNQ/rpc --private-key 0x56289e99c94b6912bfc12adc093c9b51124f0dc54ac7a766b2bc5ccf558d8027
```

Your blockchain is fully operational! 🎉
