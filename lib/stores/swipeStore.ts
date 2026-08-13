import { create } from 'zustand';

export interface SwipeCard {
  id: string;
  title: string;
  description: string;
  // Add other fields like salary, location, skills, etc.
  [key: string]: any;
}

interface SwipeState {
  cards: SwipeCard[];
  currentIndex: number;
  lastDirection: 'left' | 'right' | 'up' | 'down' | null;
  
  setCards: (cards: SwipeCard[]) => void;
  removeTopCard: () => void;
  setLastDirection: (dir: 'left' | 'right' | 'up' | 'down') => void;
  resetDeck: () => void;
}

export const useSwipeStore = create<SwipeState>((set) => ({
  cards: [],
  currentIndex: 0,
  lastDirection: null,

  setCards: (cards) => set({ cards, currentIndex: 0 }),
  
  removeTopCard: () => set((state) => ({ 
    currentIndex: state.currentIndex + 1,
    lastDirection: null 
  })),
  
  setLastDirection: (dir) => set({ lastDirection: dir }),
  resetDeck: () => set({ currentIndex: 0, lastDirection: null }),
}));