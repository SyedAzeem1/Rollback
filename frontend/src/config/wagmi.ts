import { http, createConfig } from 'wagmi'
import { mainnet, bsc, polygon, arbitrum, sepolia } from 'wagmi/chains'
import { injected, walletConnect, coinbaseWallet } from 'wagmi/connectors'
import { createClient } from 'viem'

// Add TRON-like config (we'll handle TRON separately)
export const tronNetwork = {
  id: 728126428,
  name: 'TRON Mainnet',
  nativeCurrency: { name: 'TRX', symbol: 'TRX', decimals: 6 },
  rpcUrls: {
    default: { http: ['https://api.tronstack.io'] },
    public: { http: ['https://api.tronstack.io'] },
  },
  blockExplorers: {
    default: { name: 'Tronscan', url: 'https://tronscan.org' },
  },
}

const projectId = import.meta.env.VITE_WALLETCONNECT_PROJECT_ID || 'YOUR_PROJECT_ID'

export const wagmiConfig = createConfig({
  chains: [mainnet, bsc, polygon, arbitrum, sepolia],
  connectors: [
    injected({ shimDisconnect: true }),
    walletConnect({ projectId }),
    coinbaseWallet({
      appName: 'RollBack Crypto Gaming',
      appLogoUrl: '/logo.png',
    }),
  ],
  client({ chain }) {
    return createClient({ chain, transport: http() })
  },
})

export const USDT_CONTRACTS: Record<number, { address: `0x${string}`; decimals: number }> = {
  [mainnet.id]: { address: '0xdac17f958d2ee523a2206206994597c13d831ec7', decimals: 6 },
  [bsc.id]: { address: '0x55d398326f99059fF775485246999027B3197955', decimals: 18 },
  [polygon.id]: { address: '0xc2132d05d31c914a87c6611c10748aeb04b58e8f', decimals: 6 },
  [arbitrum.id]: { address: '0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9', decimals: 6 },
  [sepolia.id]: { address: '0x7169D38820dfd117C3FA1f22a697dBA58d90BA06', decimals: 6 },
}

export const CHAIN_NAMES: Record<number, string> = {
  [mainnet.id]: 'Ethereum',
  [bsc.id]: 'BNB Chain',
  [polygon.id]: 'Polygon',
  [arbitrum.id]: 'Arbitrum',
  [sepolia.id]: 'Sepolia',
}