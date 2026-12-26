import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import { setPassword } from '../../api/authApi.js';
import { getApiError } from '../../api/apiClient.js';
import Logo from '../../components/common/Logo.jsx';

const schema = z.object({
  password: z.string().min(8, 'Use at least 8 characters.'),
  confirmation: z.string(),
}).refine((data) => data.password === data.confirmation, {
  message: 'Fjalëkalimet nuk përputhen.',
  path: ['confirmation'],
});

export default function SetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  });
  const mutation = useMutation({
    mutationFn: ({ password }) => setPassword({ token, password }),
  });

  return (
    <div className="simple-auth">
      <div className="simple-auth-card">
        <Logo official />
        {mutation.isSuccess ? (
          <>
            <span className="success-mark">✓</span>
            <h1>Llogaria juaj është gati</h1>
            <p>Fjalëkalimi juaj u krijua. Tani mund të hyni në SkyLab.</p>
            <Link className="primary-button wide" to="/login">Continue to sign in</Link>
          </>
        ) : (
          <>
            <span className="eyebrow">Invitation</span>
            <h1>Krijoni fjalëkalimin tuaj</h1>
            <p>Zgjidhni një fjalëkalim të sigurt për të aktivizuar llogarinë SkyLab.</p>
            {!token && <div className="form-error">Kjo lidhje e ftesës nuk është e plotë.</div>}
            {mutation.isError && <div className="form-error">{getApiError(mutation.error)}</div>}
            <form onSubmit={handleSubmit((data) => mutation.mutate(data))}>
              <label>Fjalëkalimi i ri<input type="password" {...register('password')} />{errors.password && <span className="field-error">{errors.password.message}</span>}</label>
              <label>Konfirmoni fjalëkalimin<input type="password" {...register('confirmation')} />{errors.confirmation && <span className="field-error">{errors.confirmation.message}</span>}</label>
              <button className="primary-button wide" disabled={!token || mutation.isPending}>Activate account</button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
