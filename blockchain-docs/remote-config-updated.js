// Configuration for your other PC's frontend/backend
// Use this after setting up SSH tunnel

export const LOCAL_BLOCKCHAIN_CONFIG = {
  chainId: 43113,
  name: 'MyBlockchain Local (Remote)',
  rpcUrl: 'http://localhost:45681/ext/bc/fDjmnK1pyKUGDXW381fbtwBVuuCFUsRqMkpS62TnDv3ZgELNQ/rpc',
  
  nativeCurrency: {
    name: 'Avalanche',
    symbol: 'AVAX',
    decimals: 18,
  },
  
  // Pre-funded development account
  devAccount: {
    address: '0x8db97C7cEcE249c2b98bDC0226Cc4C2A57BF52FC',
    privateKey: '0x56289e99c94b6912bfc12adc093c9b51124f0dc54ac7a766b2bc5ccf558d8027',
    balance: '1000000000000000000000000' // 1M AVAX in wei
  },
  
  // Smart contracts
  contracts: {
    icmRegistry: '0x4073Ea8312D4A4Be6f36BF1AB441ee5c0E129018',
    icmMessenger: '0x253b2784c75e510dD0fF1da844684a1aC0aa5fcf',
    validatorManager: '0x0Feedc0de0000000000000000000000000000000',
  }
};

// SSH Tunnel Commands:
// 
// On your other PC, run:
// ssh -L 45681:127.0.0.1:45681 admindeb@10.10.11.71
//
// Test connection:
// curl -X POST http://localhost:45681/ext/bc/fDjmnK1pyKUGDXW381fbtwBVuuCFUsRqMkpS62TnDv3ZgELNQ/rpc \
//   -H "Content-Type: application/json" \
//   -d '{"jsonrpc":"2.0","method":"eth_chainId","params":[],"id":1}'
