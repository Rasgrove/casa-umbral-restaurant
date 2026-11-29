'use client';

import { useState, useTransition } from 'react';
import { z } from 'zod/v4';
import {
  createStaffUser,
  getStaffUsers,
  resetStaffPassword,
  toggleStaffActive,
  updateStaffRole,
  type StaffUserItem,
} from '@/actions/admin-users';
import type { StaffRole } from '@/lib/auth/guards';
import { ROLE_LABELS, formatDateTimeBo } from '@/lib/admin-constants';
import {
  IconAlertTriangle,
  IconCheckCircle,
  IconClock,
  IconClose,
  IconLock,
  IconPlus,
  IconShield,
  IconXCircle,
} from './Icons';

interface UsersClientProps {
  initialUsers: StaffUserItem[];
  currentUserId: string;
}

const createStaffFormSchema = z.object({
  fullName: z.string().trim().min(2, 'Ingresa el nombre completo (mín. 2 caracteres).').max(100),
  email: z.string().trim().email('Ingresa un correo electrónico válido.'),
  role: z.enum(['admin_general', 'admin_menu_reservas']),
});

interface TempPasswordNotice {
  title: string;
  email: string;
  tempPassword: string;
}

export function UsersClient({ initialUsers, currentUserId }: UsersClientProps) {
  const [users, setUsers] = useState<StaffUserItem[]>(initialUsers);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);
  const [tempPasswordNotice, setTempPasswordNotice] = useState<TempPasswordNotice | null>(null);
  const [copied, setCopied] = useState(false);
  const [isPending, startTransition] = useTransition();

  // Modal nuevo usuario
  const [createOpen, setCreateOpen] = useState(false);
  const [fullNameInput, setFullNameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [roleInput, setRoleInput] = useState<StaffRole>('admin_menu_reservas');
  const [formError, setFormError] = useState<string | null>(null);

  // Confirmación restablecer contraseña
  const [resetTarget, setResetTarget] = useState<StaffUserItem | null>(null);

  async function reloadUsers() {
    const res = await getStaffUsers();
    if (res.success && res.data) {
      setUsers(res.data);
    }
  }

  function openCreateModal() {
    setFullNameInput('');
    setEmailInput('');
    setRoleInput('admin_menu_reservas');
    setFormError(null);
    setCreateOpen(true);
  }

  function handleCreateUser(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    const parsed = createStaffFormSchema.safeParse({
      fullName: fullNameInput,
      email: emailInput,
      role: roleInput,
    });

    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? 'Revisa los datos ingresados.');
      return;
    }

    startTransition(async () => {
      const res = await createStaffUser(parsed.data);
      if (!res.success || !res.data) {
        setFormError(res.error ?? 'No se pudo crear el usuario.');
        return;
      }

      setCreateOpen(false);
      setCopied(false);
      setTempPasswordNotice({
        title: `Usuario ${parsed.data.fullName} creado`,
        email: parsed.data.email,
        tempPassword: res.data.tempPassword,
      });
      setFeedback({
        type: 'ok',
        text: `Cuenta creada para ${parsed.data.fullName}. Comparte la contraseña temporal de forma segura.`,
      });
      await reloadUsers();
    });
  }

  function handleRoleChange(user: StaffUserItem, nextRole: StaffRole) {
    if (nextRole === user.role) return;
    setFeedback(null);

    startTransition(async () => {
      const res = await updateStaffRole(user.userId, nextRole);
      if (!res.success) {
        setFeedback({ type: 'error', text: res.error ?? 'No se pudo actualizar el rol.' });
        return;
      }
      setUsers((prev) =>
        prev.map((u) => (u.userId === user.userId ? { ...u, role: nextRole } : u))
      );
      setFeedback({
        type: 'ok',
        text: `Rol de ${user.fullName} actualizado a ${ROLE_LABELS[nextRole]}.`,
      });
    });
  }

  function handleToggleActive(user: StaffUserItem) {
    setFeedback(null);
    startTransition(async () => {
      const res = await toggleStaffActive(user.userId);
      if (!res.success || !res.data) {
        setFeedback({ type: 'error', text: res.error ?? 'No se pudo cambiar el estado.' });
        return;
      }
      const nextActive = res.data.isActive;
      setUsers((prev) =>
        prev.map((u) => (u.userId === user.userId ? { ...u, isActive: nextActive } : u))
      );
      setFeedback({
        type: 'ok',
        text: `${user.fullName} ${nextActive ? 'habilitado' : 'desactivado'}.`,
      });
    });
  }

  function handleConfirmResetPassword() {
    if (!resetTarget) return;
    const target = resetTarget;

    startTransition(async () => {
      const res = await resetStaffPassword(target.userId);
      setResetTarget(null);

      if (!res.success || !res.data) {
        setFeedback({
          type: 'error',
          text: res.error ?? 'No se pudo restablecer la contraseña.',
        });
        return;
      }

      setCopied(false);
      setTempPasswordNotice({
        title: `Nueva contraseña temporal para ${target.fullName}`,
        email: target.email,
        tempPassword: res.data.tempPassword,
      });
      setUsers((prev) =>
        prev.map((u) => (u.userId === target.userId ? { ...u, mustChangePassword: true } : u))
      );
      setFeedback({
        type: 'ok',
        text: `Se generó una nueva contraseña temporal para ${target.fullName}.`,
      });
    });
  }

  async function handleCopyTempPassword() {
    if (!tempPasswordNotice) return;
    try {
      await navigator.clipboard.writeText(tempPasswordNotice.tempPassword);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  const activeCount = users.filter((u) => u.isActive).length;

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-3 border-b border-ink/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink">Usuarios del personal</h1>
          <p className="text-sm text-stone">
            Gestión de cuentas y permisos de acceso ({users.length} registrados · {activeCount} activos)
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-ember px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-ember/90"
        >
          <IconPlus className="h-4 w-4" />
          <span>Nuevo usuario</span>
        </button>
      </header>

      {/* Banner de contraseña temporal mostrada una sola vez */}
      {tempPasswordNotice && (
        <section
          aria-live="polite"
          className="rounded-xl border-2 border-warn/45 bg-warn/10 p-4 text-ink"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-semibold text-warn">
                <IconLock className="h-4 w-4 shrink-0" />
                <span>{tempPasswordNotice.title} (se muestra una sola vez)</span>
              </div>
              <p className="text-xs text-stone">
                Correo: <strong className="text-ink">{tempPasswordNotice.email}</strong>. El
                usuario deberá cambiar esta contraseña en su próximo inicio de sesión.
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <code className="rounded-lg border border-ink/20 bg-white px-3 py-2 font-mono text-base font-bold tracking-wider text-ink select-all">
                  {tempPasswordNotice.tempPassword}
                </code>
                <button
                  type="button"
                  onClick={handleCopyTempPassword}
                  className="min-h-[44px] rounded-lg border border-ink/20 bg-white px-3 py-2 text-xs font-semibold text-ink hover:bg-paper-warm"
                >
                  {copied ? 'Copiada' : 'Copiar contraseña'}
                </button>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setTempPasswordNotice(null)}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-stone hover:bg-black/5"
              aria-label="Ocultar contraseña temporal"
            >
              <IconClose className="h-4 w-4" />
            </button>
          </div>
        </section>
      )}

      {feedback && (
        <div
          role="status"
          className={`flex items-center justify-between gap-2 rounded-lg border px-4 py-3 text-sm ${
            feedback.type === 'ok'
              ? 'border-ok/30 bg-ok/10 text-ok'
              : 'border-danger/30 bg-danger/10 text-danger'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'ok' ? (
              <IconCheckCircle className="h-4 w-4 shrink-0" />
            ) : (
              <IconAlertTriangle className="h-4 w-4 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md hover:bg-black/5"
            aria-label="Cerrar aviso"
          >
            <IconClose className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Tabla de personal */}
      <div className="overflow-hidden rounded-xl border border-ink/10 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <caption className="sr-only">Personal autorizado del panel de Casa Umbral</caption>
            <thead className="border-b border-ink/10 bg-paper-warm text-xs font-semibold uppercase tracking-wide text-stone">
              <tr>
                <th scope="col" className="px-4 py-3">Nombre</th>
                <th scope="col" className="px-4 py-3">Correo</th>
                <th scope="col" className="px-4 py-3">Rol</th>
                <th scope="col" className="px-4 py-3">Estado</th>
                <th scope="col" className="px-4 py-3">Seguridad / Último acceso</th>
                <th scope="col" className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {users.map((user) => {
                const isSelf = user.userId === currentUserId;

                return (
                  <tr key={user.userId} className="hover:bg-paper/40">
                    <td className="px-4 py-3 font-medium text-ink">
                      <div className="flex items-center gap-2">
                        <IconShield className="h-4 w-4 shrink-0 text-stone" />
                        <span>{user.fullName}</span>
                        {isSelf && (
                          <span className="rounded bg-ink/10 px-1.5 py-0.5 text-[11px] font-semibold text-ink">
                            Tú
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-stone">{user.email}</td>
                    <td className="px-4 py-3">
                      <label htmlFor={`role-${user.userId}`} className="sr-only">
                        Rol de {user.fullName}
                      </label>
                      <select
                        id={`role-${user.userId}`}
                        value={user.role}
                        disabled={isPending}
                        onChange={(e) => handleRoleChange(user, e.target.value as StaffRole)}
                        className="min-h-[44px] rounded-lg border border-ink/20 bg-white px-2.5 py-1.5 text-xs font-medium text-ink focus:border-ember focus:outline-none"
                      >
                        <option value="admin_general">{ROLE_LABELS.admin_general}</option>
                        <option value="admin_menu_reservas">{ROLE_LABELS.admin_menu_reservas}</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {user.isActive ? (
                        <span className="inline-flex items-center gap-1.5 rounded-md border border-ok/30 bg-ok/12 px-2 py-0.5 text-xs font-semibold text-ok">
                          <IconCheckCircle className="h-3.5 w-3.5" />
                          <span>Activo</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-md border border-danger/30 bg-danger/12 px-2 py-0.5 text-xs font-semibold text-danger">
                          <IconXCircle className="h-3.5 w-3.5" />
                          <span>Inactivo</span>
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-stone">
                      <div className="space-y-1">
                        {user.mustChangePassword && (
                          <span className="inline-flex items-center gap-1 rounded border border-warn/35 bg-warn/10 px-1.5 py-0.5 text-[11px] font-semibold text-warn">
                            <IconClock className="h-3 w-3" />
                            <span>Cambio de clave pendiente</span>
                          </span>
                        )}
                        <div>
                          {user.lastSignInAt
                            ? `Acceso: ${formatDateTimeBo(user.lastSignInAt)}`
                            : 'Sin ingresos registrados'}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setResetTarget(user)}
                          disabled={isPending}
                          className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-ink/20 bg-white px-3 py-1.5 text-xs font-semibold text-ink hover:bg-paper-warm"
                        >
                          <IconLock className="h-3.5 w-3.5" />
                          <span>Nueva clave</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleActive(user)}
                          disabled={isPending || isSelf}
                          title={
                            isSelf
                              ? 'No puedes desactivar tu propia cuenta'
                              : undefined
                          }
                          className={`min-h-[44px] rounded-lg border px-3 py-1.5 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-45 ${
                            user.isActive
                              ? 'border-danger/30 bg-danger/10 text-danger hover:bg-danger/20'
                              : 'border-ok/30 bg-ok/10 text-ok hover:bg-ok/20'
                          }`}
                        >
                          {user.isActive ? 'Desactivar' : 'Activar'}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal crear usuario */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-user-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-ink/15 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-ink/10 pb-3">
              <h2 id="create-user-title" className="text-lg font-semibold text-ink">
                Crear usuario del personal
              </h2>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-stone hover:bg-paper-warm"
                aria-label="Cerrar formulario"
              >
                <IconClose className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="mt-4 space-y-4">
              {formError && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger"
                >
                  <IconAlertTriangle className="h-4 w-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div>
                <label htmlFor="staff-name" className="mb-1 block text-xs font-semibold text-ink">
                  Nombre completo
                </label>
                <input
                  id="staff-name"
                  type="text"
                  required
                  value={fullNameInput}
                  onChange={(e) => setFullNameInput(e.target.value)}
                  placeholder="Ej. Carlos Paredes"
                  className="min-h-[44px] w-full rounded-lg border border-ink/20 px-3 py-2 text-sm text-ink focus:border-ember focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="staff-email" className="mb-1 block text-xs font-semibold text-ink">
                  Correo electrónico
                </label>
                <input
                  id="staff-email"
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="personal@casaumbral.bo"
                  className="min-h-[44px] w-full rounded-lg border border-ink/20 px-3 py-2 text-sm text-ink focus:border-ember focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="staff-role" className="mb-1 block text-xs font-semibold text-ink">
                  Rol asignado
                </label>
                <select
                  id="staff-role"
                  value={roleInput}
                  onChange={(e) => setRoleInput(e.target.value as StaffRole)}
                  className="min-h-[44px] w-full rounded-lg border border-ink/20 bg-white px-3 py-2 text-sm text-ink focus:border-ember focus:outline-none"
                >
                  <option value="admin_menu_reservas">{ROLE_LABELS.admin_menu_reservas}</option>
                  <option value="admin_general">{ROLE_LABELS.admin_general}</option>
                </select>
                <p className="mt-1 text-xs text-stone">
                  Se generará una contraseña temporal segura que se mostrará una única vez.
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="min-h-[44px] rounded-lg border border-ink/20 px-4 py-2 text-sm font-medium text-ink hover:bg-paper-warm"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="min-h-[44px] rounded-lg bg-ember px-5 py-2 text-sm font-semibold text-white hover:bg-ember/90 disabled:opacity-60"
                >
                  {isPending ? 'Creando...' : 'Crear usuario'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal confirmar reset de contraseña */}
      {resetTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-pass-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-ink/15 bg-white p-6 shadow-xl">
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-warn/15 p-2 text-warn">
                <IconLock className="h-5 w-5" />
              </div>
              <div>
                <h2 id="reset-pass-title" className="text-base font-semibold text-ink">
                  Restablecer contraseña
                </h2>
                <p className="mt-1 text-sm text-stone">
                  Se generará una nueva contraseña temporal para{' '}
                  <strong>{resetTarget.fullName}</strong> ({resetTarget.email}) y se le pedirá
                  cambiarla al ingresar.
                </p>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="min-h-[44px] rounded-lg border border-ink/20 px-4 py-2 text-sm font-medium text-ink hover:bg-paper-warm"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmResetPassword}
                disabled={isPending}
                className="min-h-[44px] rounded-lg bg-ember px-4 py-2 text-sm font-semibold text-white hover:bg-ember/90 disabled:opacity-60"
              >
                {isPending ? 'Generando...' : 'Generar contraseña'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
