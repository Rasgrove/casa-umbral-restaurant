'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { loginSchema } from '@/lib/validators/schemas';
import { loginAdminAction } from '@/actions/admin-auth';
import { IconAlertTriangle, IconLock } from './Icons';

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);
    setFieldErrors({});

    const parsed = loginSchema.safeParse({
      email: email.trim().toLowerCase(),
      password,
    });

    if (!parsed.success) {
      const nextErrors: { email?: string; password?: string } = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key === 'email' && !nextErrors.email) nextErrors.email = issue.message;
        if (key === 'password' && !nextErrors.password) nextErrors.password = issue.message;
      }
      setFieldErrors(nextErrors);
      return;
    }

    startTransition(async () => {
      const result = await loginAdminAction({
        email: parsed.data.email,
        password: parsed.data.password,
      });

      if (!result.success) {
        setFormError(result.error ?? 'Correo o contraseña incorrectos.');
        return;
      }

      if (result.data?.mustChangePassword) {
        router.replace('/admin/cambiar-contrasena');
      } else {
        router.replace('/admin');
      }
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {formError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-danger/35 bg-danger/10 px-3.5 py-3 text-sm text-danger"
        >
          <IconAlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      <div>
        <label htmlFor="admin-email" className="block text-sm font-semibold text-ink">
          Correo electrónico
        </label>
        <input
          id="admin-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="equipo@casaumbral.bo"
          aria-invalid={Boolean(fieldErrors.email)}
          className="mt-1.5 block min-h-[44px] w-full rounded-lg border border-ink/20 bg-white px-3.5 py-2 text-sm text-ink placeholder:text-stone/60 focus:border-ember focus:outline-none"
        />
        {fieldErrors.email && (
          <p className="mt-1 text-xs font-medium text-danger">{fieldErrors.email}</p>
        )}
      </div>

      <div>
        <label htmlFor="admin-password" className="block text-sm font-semibold text-ink">
          Contraseña
        </label>
        <input
          id="admin-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Mínimo 12 caracteres"
          aria-invalid={Boolean(fieldErrors.password)}
          className="mt-1.5 block min-h-[44px] w-full rounded-lg border border-ink/20 bg-white px-3.5 py-2 text-sm text-ink placeholder:text-stone/60 focus:border-ember focus:outline-none"
        />
        {fieldErrors.password && (
          <p className="mt-1 text-xs font-medium text-danger">{fieldErrors.password}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="mt-2 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-ember px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-ember/90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <IconLock className="h-4 w-4" />
        <span>{isPending ? 'Ingresando...' : 'Ingresar al panel'}</span>
      </button>
    </form>
  );
}
