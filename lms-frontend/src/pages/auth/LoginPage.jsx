import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { getApiError } from '../../api/apiClient.js';
import { getCurrentUser, login } from '../../api/authApi.js';
import { useAuthStore } from '../../store/authStore.js';
import Logo from '../../components/common/Logo.jsx';
import Spinner from '../../components/common/Spinner.jsx';

const schema = z.object({
  email: z.string().email('Shkruani një adresë të vlefshme emaili.'),
  password: z.string().min(1, 'Fjalëkalimi është i detyrueshëm.'),
});

export default function LoginPage() {
  const token = useAuthStore((state) => state.token);
  const setSession = useAuthStore((state) => state.setSession);
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  });

  const mutation = useMutation({
    mutationFn: async (credentials) => {
      const result = await login(credentials);
      useAuthStore.setState({ token: result.token });
      const me = await getCurrentUser();
      return { token: result.token, user: me.user };
    },
    onSuccess: (session) => {
      setSession(session);
      const next = session.user.roles.length === 1
        ? location.state?.from || '/overview'
        : '/choose-context';
      navigate(next, { replace: true });
    },
  });

  useEffect(() => {
    document.title = 'Hyrja · SkyLab LMS';
  }, []);

  if (token) return <Navigate to="/overview" replace />;

  return (
    <div className="auth-page">
      <section className="auth-story">
        <Logo official onDark />
        <div className="story-copy">
          <span className="eyebrow light">Mësimi, i organizuar bukur</span>
          <h1>Një vend për çdo degë që t’i ndihmojë nxënësit të përparojnë.</h1>
          <p>Menaxhoni qartë nxënësit, mësimdhënien, vijueshmërinë, pagesat dhe përparimin në të gjithë komunitetin SkyLab.</p>
        </div>
        <div className="story-stat">
          <strong>Çdo degë. Çdo rol.</strong>
          <span>Një përvojë e lidhur arsimore.</span>
        </div>
      </section>

      <section className="auth-form-panel">
        <div className="auth-form-wrap">
          <span className="mobile-logo"><Logo official /></span>
          <span className="eyebrow">Mirë se u kthyet</span>
          <h2>Hyni në SkyLab</h2>
          <p className="form-intro">Përdorni llogarinë e krijuar nga administratori i SkyLab.</p>

          {searchParams.get('reason') === 'session-expired' && (
            <div className="notice">Sesioni juaj skadoi. Ju lutemi hyni përsëri.</div>
          )}
          {mutation.isError && (
            <div className="form-error" role="alert">
              {getApiError(mutation.error, 'Nuk mundëm t’ju kyçnim.')}
            </div>
          )}

          <form onSubmit={handleSubmit((data) => mutation.mutate(data))} noValidate>
            <label>
              Adresa e emailit
              <input type="email" autoComplete="email" placeholder="emri@skylab.mk" {...register('email')} />
              {errors.email && <span className="field-error">{errors.email.message}</span>}
            </label>
            <label>
              Fjalëkalimi
              <input type="password" autoComplete="current-password" placeholder="Shkruani fjalëkalimin" {...register('password')} />
              {errors.password && <span className="field-error">{errors.password.message}</span>}
            </label>
            <button className="primary-button wide" type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? <><Spinner /> Duke hyrë…</> : 'Hyr'}
            </button>
          </form>
          <p className="auth-help">Keni vështirësi me hyrjen? <a href="mailto:lms@skylab.mk">Kontaktoni mbështetjen</a></p>
        </div>
      </section>
    </div>
  );
}
