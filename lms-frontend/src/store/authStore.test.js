import { beforeEach, describe, expect, it } from 'vitest';
import { useAuthStore } from './authStore.js';

describe('authStore role synchronization', () => {
  beforeEach(() => {
    useAuthStore.setState({
      token: 'token',
      user: { id: 1, roles: [{ role: 'teacher', location_id: 1 }] },
      activeContext: { role: 'teacher', location_id: 1 },
    });
  });

  it('adds newly assigned contexts without requiring a new session', () => {
    useAuthStore.getState().setUser({
      id: 1,
      roles: [
        { role: 'teacher', location_id: 1 },
        { role: 'parent', location_id: 2 },
      ],
    });

    expect(useAuthStore.getState().user.roles).toHaveLength(2);
    expect(useAuthStore.getState().activeContext).toEqual({ role: 'teacher', location_id: 1 });
  });

  it('clears an active context when that assignment is removed', () => {
    useAuthStore.getState().setUser({
      id: 1,
      roles: [{ role: 'parent', location_id: 2 }],
    });

    expect(useAuthStore.getState().activeContext).toBeNull();
  });
});
