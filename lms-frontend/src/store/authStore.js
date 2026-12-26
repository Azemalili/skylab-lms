import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const contextKey = (item) => `${item.role}:${item.location_id ?? 'global'}`;

export const useAuthStore = create(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      activeContext: null,
      setSession: ({ token, user }) => {
        const contexts = user?.roles || [];
        set({
          token,
          user,
          activeContext: contexts.length === 1 ? contexts[0] : null,
        });
      },
      setUser: (user) => set((state) => {
        const roles = user?.roles || [];
        const activeContext = state.activeContext
          ? roles.find((item) => contextKey(item) === contextKey(state.activeContext)) || null
          : null;
        return { user, activeContext };
      }),
      setActiveContext: (context) => set({ activeContext: context }),
      hasContext: () => {
        const { user, activeContext } = get();
        if (!activeContext) return false;
        return (user?.roles || []).some(
          (item) => contextKey(item) === contextKey(activeContext)
        );
      },
      clearSession: () =>
        set({ token: null, user: null, activeContext: null }),
    }),
    {
      name: 'skylab-session',
      partialize: ({ token, user, activeContext }) => ({
        token,
        user,
        activeContext,
      }),
    }
  )
);
