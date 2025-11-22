import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

interface DemoState {
  isDemoMode: boolean
  demoUSDT: number
  demoRBC: number
  gamesPlayed: number
  totalWins: number
  totalLosses: number
  vaultLocked: number
  setDemoMode: (enabled: boolean) => void
  addDemoUSDT: (amount: number) => void
  deductDemoUSDT: (amount: number) => void
  addDemoRBC: (amount: number) => void
  recordWin: (amount: number) => void
  recordLoss: (amount: number) => void
  resetDemo: () => void
}

export const useDemo = create<DemoState>()((
  persist(
    (set) => ({
      isDemoMode: true, // Always start in demo mode
      demoUSDT: 1000, // Start with 1000 test USDT
      demoRBC: 0,
      gamesPlayed: 0,
      totalWins: 0,
      totalLosses: 0,
      vaultLocked: 0,
      setDemoMode: (enabled) => set({ isDemoMode: enabled }),
      addDemoUSDT: (amount) => set((state) => ({ demoUSDT: state.demoUSDT + amount })),
      deductDemoUSDT: (amount) => set((state) => ({ demoUSDT: Math.max(0, state.demoUSDT - amount) })),
      addDemoRBC: (amount) => set((state) => ({ demoRBC: state.demoRBC + amount, vaultLocked: state.vaultLocked + amount })),
      recordWin: (amount) => set((state) => ({ 
        demoUSDT: state.demoUSDT + amount,
        gamesPlayed: state.gamesPlayed + 1,
        totalWins: state.totalWins + 1
      })),
      recordLoss: (amount) => set((state) => ({ 
        gamesPlayed: state.gamesPlayed + 1,
        totalLosses: state.totalLosses + 1,
        demoRBC: state.demoRBC + amount,
        vaultLocked: state.vaultLocked + amount
      })),
      resetDemo: () => set({ 
        demoUSDT: 1000, 
        demoRBC: 0, 
        gamesPlayed: 0, 
        totalWins: 0, 
        totalLosses: 0,
        vaultLocked: 0
      }),
    }),
    {
      name: 'demo-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
))