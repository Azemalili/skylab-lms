import { useEffect, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { getCurrentUser } from '../../api/authApi.js';
import { useAuthStore } from '../../store/authStore.js';

const contextKey = (item) => `${item?.role}:${item?.location_id ?? 'global'}`;

export default function SessionRoleSync() {
  const token = useAuthStore((state) => state.token);
  const activeContext = useAuthStore((state) => state.activeContext);
  const setUser = useAuthStore((state) => state.setUser);
  const previousRoles = useRef('');
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ['session-user'],
    queryFn: getCurrentUser,
    enabled: Boolean(token),
    staleTime: 0,
    refetchInterval: 10_000,
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });

  useEffect(() => {
    if (!query.data?.user) return;
    const roles = query.data.user.roles || [];
    const roleSignature = roles.map(contextKey).sort().join('|');
    if (roleSignature === previousRoles.current) return;

    const activeStillExists = !activeContext || roles.some(
      (item) => contextKey(item) === contextKey(activeContext)
    );
    previousRoles.current = roleSignature;
    setUser(query.data.user);

    if (!activeStillExists) {
      queryClient.removeQueries({
        predicate: (item) => item.queryKey[0] !== 'session-user',
      });
      navigate('/choose-context', { replace: true });
    }
  }, [activeContext, navigate, query.data, queryClient, setUser]);

  return null;
}
