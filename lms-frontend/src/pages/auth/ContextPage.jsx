import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { roleLabels } from '../../config/navigation.js';
import { queryClient } from '../../lib/queryClient.js';
import { useAuthStore } from '../../store/authStore.js';
import Logo from '../../components/common/Logo.jsx';

export default function ContextPage() {
  const { user, activeContext, setActiveContext } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    queryClient.invalidateQueries({ queryKey: ['session-user'] });
  }, []);

  const choose = (context) => {
    if (
      context.role !== activeContext?.role ||
      context.location_id !== activeContext?.location_id
    ) {
      queryClient.clear();
    }
    setActiveContext(context);
    navigate('/overview', { replace: true });
  };

  return (
    <div className="context-page">
      <Logo official />
      <div className="context-card">
        <span className="eyebrow">Zgjidhni hapësirën e punës</span>
        <h1>How are you working today?</h1>
        <p>Mjetet dhe informacionet do të përshtaten me degën dhe rolin që zgjidhni.</p>
        <div className="context-list">
          {(user?.roles || []).map((context) => (
            <button key={`${context.role}-${context.location_id}`} onClick={() => choose(context)}>
              <span className="context-orb">{context.role.charAt(0).toUpperCase()}</span>
              <span><strong>{roleLabels[context.role]}</strong><small>{context.location_id ? `Branch #${context.location_id}` : 'Të gjitha degët e SkyLab'}</small></span>
              <b>→</b>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
