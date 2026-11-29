'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { z } from 'zod/v4';
import { changeOwnPasswordAction } from '@/actions/admin-auth';
import { IconAlertTriangle, IconCheckCircle } from './Icons';

const schema = z
  .object({
    password: z
      .string()
      .min(12, 'La nueva contraseña debe tener al menos 12 caracteres')
      .max(128, 'Contraseña demasiado larga'),
    confirmPassword: z.string(),
  })
  .refine((val) => val.password === val.confirmPassword, {
    message: 'Las contraseñas no coinciden.',
    path: ['confirmPassword'],
  });

export function ChangePasswordForm() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const parsed = schema.safeParse({ password, confirmPassword });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Verifica los datos ingresados.');
      return;
    }

    startTransition(async () => {
      const res = await changeOwnPasswordAction(parsed.data);
      if (!res.success) {
        setError(res.error ?? 'No se pudo actualizar la contraseña.');
        return;
      }
      router.replace('/admin');
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-danger/35 bg-danger/10 px-3.5 py-3 text-sm text-danger"
        >
          <IconAlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div>
        <label htmlFor="new-password" className="block text-sm font-semibold text-ink">
          Nueva contraseña
        </label>
        <input
          id="new-password"
          type="password"
          required
          minLength={12}
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Mínimo 12 caracteres"
          className="mt-1.5 block min-h-[44px] w-full rounded-lg border border-ink/20 bg-white px-3.5 py-2 text-sm text-ink focus:border-ember focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="confirm-password" className="block text-sm font-semibold text-ink">
          Confirmar nueva contraseña
        </label>
        <input
          id="confirm-password"
          type="password"
          required
          minLength={12}
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Repite tu contraseña"
          className="mt-1.5 block min-h-[44px] w-full rounded-lg border border-ink/20 bg-white px-3.5 py-2 text-sm text-ink focus:border-ember focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-ember px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-ember/90 disabled:opacity-60"
      >
        <IconCheckCircle className="h-4 w-4" />
        <span>{isPending ? 'Guardando...' : 'Guardar contraseña y continuar'}</span>
      </button>
    </form>
  );
}
