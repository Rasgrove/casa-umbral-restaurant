'use client';

import { useState, useTransition } from 'react';
import { z } from 'zod/v4';
import {
  createCustomer,
  deleteCustomer,
  getCustomerById,
  getCustomers,
  toggleCustomerActive,
  updateCustomer,
  type CustomerDetail,
  type CustomerItem,
} from '@/actions/admin-customers';
import type { ReservationChannel, ReservationStatus } from '@/actions/admin-reservations';
import {
  CHANNEL_LABELS,
  SERVICE_LABELS,
  formatDateTimeBo,
} from '@/lib/admin-constants';
import { formatPhoneDisplay } from '@/lib/phone';
import { whatsappContactUrl } from '@/lib/whatsapp';
import { ReservationStatusBadge } from './StatusBadge';
import {
  IconAlertTriangle,
  IconCheckCircle,
  IconClose,
  IconPlus,
  IconUsers,
  IconWhatsApp,
  IconXCircle,
} from './Icons';

interface CustomersClientProps {
  initialCustomers: CustomerItem[];
}

const customerFormSchema = z.object({
  name: z.string().trim().min(2, 'El nombre debe tener al menos 2 caracteres.').max(100),
  phone: z.string().trim().min(8, 'Ingresa un número de celular válido (mín. 8 dígitos).').max(30),
  email: z
    .string()
    .trim()
    .email('Correo electrónico inválido.')
    .optional()
    .or(z.literal('')),
});

function isReservationStatus(value: string): value is ReservationStatus {
  return (
    value === 'pendiente' ||
    value === 'confirmada' ||
    value === 'sentada' ||
    value === 'finalizada' ||
    value === 'cancelada' ||
    value === 'no_presentado'
  );
}

function isChannel(value: string): value is ReservationChannel {
  return (
    value === 'web' ||
    value === 'whatsapp' ||
    value === 'telefono' ||
    value === 'instagram' ||
    value === 'presencial'
  );
}

export function CustomersClient({ initialCustomers }: CustomersClientProps) {
  const [customers, setCustomers] = useState<CustomerItem[]>(initialCustomers);
  const [search, setSearch] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  // Detalle e historial
  const [selectedDetail, setSelectedDetail] = useState<CustomerDetail | null>(null);
  const [loadingDetailId, setLoadingDetailId] = useState<number | null>(null);

  // Modal crear/editar
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<CustomerItem | null>(null);
  const [nameInput, setNameInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Confirmación de eliminación
  const [confirmDeleteCustomer, setConfirmDeleteCustomer] = useState<CustomerItem | null>(null);

  function refreshCustomers(term: string) {
    startTransition(async () => {
      const res = await getCustomers(term.trim() || undefined);
      if (!res.success || !res.data) {
        setFeedback({ type: 'error', text: res.error ?? 'Error al cargar los clientes.' });
        return;
      }
      setCustomers(res.data);
    });
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    refreshCustomers(search);
  }

  function handleClearSearch() {
    setSearch('');
    setFeedback(null);
    refreshCustomers('');
  }

  function openCreateModal() {
    setEditingCustomer(null);
    setNameInput('');
    setPhoneInput('');
    setEmailInput('');
    setFormError(null);
    setModalOpen(true);
  }

  function openEditModal(customer: CustomerItem) {
    setEditingCustomer(customer);
    setNameInput(customer.name);
    setPhoneInput(formatPhoneDisplay(customer.phoneE164));
    setEmailInput(customer.email ?? '');
    setFormError(null);
    setModalOpen(true);
  }

  function handleSaveCustomer(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    const parsed = customerFormSchema.safeParse({
      name: nameInput,
      phone: phoneInput,
      email: emailInput,
    });

    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? 'Revisa los datos del cliente.');
      return;
    }

    startTransition(async () => {
      const payload = {
        name: parsed.data.name,
        phone: parsed.data.phone,
        email: parsed.data.email || undefined,
      };

      const res = editingCustomer
        ? await updateCustomer(editingCustomer.id, payload)
        : await createCustomer(payload);

      if (!res.success) {
        setFormError(res.error ?? 'No se pudo guardar el cliente.');
        return;
      }

      setModalOpen(false);
      setFeedback({
        type: 'ok',
        text: editingCustomer
          ? 'Datos del cliente actualizados.'
          : 'Cliente registrado correctamente.',
      });

      const listRes = await getCustomers(search.trim() || undefined);
      if (listRes.success && listRes.data) {
        setCustomers(listRes.data);
      }

      if (editingCustomer && selectedDetail?.id === editingCustomer.id) {
        const detailRes = await getCustomerById(editingCustomer.id);
        if (detailRes.success && detailRes.data) {
          setSelectedDetail(detailRes.data);
        }
      }
    });
  }

  function handleViewDetail(customerId: number) {
    setLoadingDetailId(customerId);
    setFeedback(null);
    startTransition(async () => {
      const res = await getCustomerById(customerId);
      setLoadingDetailId(null);
      if (!res.success || !res.data) {
        setFeedback({ type: 'error', text: res.error ?? 'No se pudo cargar el detalle.' });
        return;
      }
      setSelectedDetail(res.data);
    });
  }

  function handleToggleActive(customer: CustomerItem) {
    startTransition(async () => {
      const res = await toggleCustomerActive(customer.id);
      if (!res.success || !res.data) {
        setFeedback({ type: 'error', text: res.error ?? 'No se pudo cambiar el estado.' });
        return;
      }
      const nextActive = res.data.isActive;
      setCustomers((prev) =>
        prev.map((c) => (c.id === customer.id ? { ...c, isActive: nextActive } : c))
      );
      if (selectedDetail?.id === customer.id) {
        setSelectedDetail((prev) => (prev ? { ...prev, isActive: nextActive } : prev));
      }
      setFeedback({
        type: 'ok',
        text: `${customer.name} marcado como ${nextActive ? 'activo' : 'inactivo'}.`,
      });
    });
  }

  function handleDeleteConfirmed() {
    if (!confirmDeleteCustomer) return;
    const target = confirmDeleteCustomer;

    startTransition(async () => {
      const res = await deleteCustomer(target.id);
      if (!res.success) {
        setFeedback({ type: 'error', text: res.error ?? 'No se pudo eliminar el cliente.' });
        setConfirmDeleteCustomer(null);
        return;
      }

      setCustomers((prev) => prev.filter((c) => c.id !== target.id));
      if (selectedDetail?.id === target.id) {
        setSelectedDetail(null);
      }
      setConfirmDeleteCustomer(null);
      setFeedback({
        type: 'ok',
        text: `Cliente ${target.name} eliminado. Sus reservas quedaron desvinculadas.`,
      });
    });
  }

  const activeCount = customers.filter((c) => c.isActive).length;

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-3 border-b border-ink/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink">Clientes</h1>
          <p className="text-sm text-stone">
            Directorio de comensales registrados ({customers.length} en vista · {activeCount} activos)
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-ember px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-ember/90"
        >
          <IconPlus className="h-4 w-4" />
          <span>Nuevo cliente</span>
        </button>
      </header>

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

      {/* Buscador */}
      <form
        onSubmit={handleSearchSubmit}
        className="flex flex-col gap-2 rounded-xl border border-ink/10 bg-white p-4 sm:flex-row sm:items-end"
      >
        <div className="flex-1">
          <label htmlFor="customer-search" className="mb-1 block text-xs font-semibold text-stone">
            Buscar por nombre, celular o correo
          </label>
          <input
            id="customer-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Ej. María, 70012345, correo@ejemplo.com"
            className="min-h-[44px] w-full rounded-lg border border-ink/20 bg-white px-3 py-2 text-sm text-ink focus:border-ember focus:outline-none"
          />
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={isPending}
            className="min-h-[44px] rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white hover:bg-ink/90 disabled:opacity-60"
          >
            Buscar
          </button>
          {search && (
            <button
              type="button"
              onClick={handleClearSearch}
              disabled={isPending}
              className="min-h-[44px] rounded-lg border border-ink/20 bg-white px-4 py-2 text-sm font-medium text-ink hover:bg-paper-warm"
            >
              Limpiar
            </button>
          )}
        </div>
      </form>

      {/* Tabla principal */}
      <div className="overflow-hidden rounded-xl border border-ink/10 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <caption className="sr-only">Listado de clientes de Casa Umbral</caption>
            <thead className="border-b border-ink/10 bg-paper-warm text-xs font-semibold uppercase tracking-wide text-stone">
              <tr>
                <th scope="col" className="px-4 py-3">Cliente</th>
                <th scope="col" className="px-4 py-3">Celular</th>
                <th scope="col" className="px-4 py-3">Correo</th>
                <th scope="col" className="px-4 py-3">Estado</th>
                <th scope="col" className="px-4 py-3">Registrado</th>
                <th scope="col" className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {customers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-stone">
                    No se encontraron clientes con el criterio indicado.
                  </td>
                </tr>
              ) : (
                customers.map((customer) => {
                  const waUrl = whatsappContactUrl(
                    customer.phoneE164,
                    `Hola ${customer.name}, te escribimos de Casa Umbral.`
                  );

                  return (
                    <tr key={customer.id} className="hover:bg-paper/40">
                      <td className="px-4 py-3 font-medium text-ink">
                        <button
                          type="button"
                          onClick={() => handleViewDetail(customer.id)}
                          className="inline-flex min-h-[44px] items-center gap-2 text-left font-semibold text-ink underline-offset-2 hover:text-ember hover:underline"
                        >
                          <IconUsers className="h-4 w-4 shrink-0 text-stone" />
                          <span>{customer.name}</span>
                        </button>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-ink">
                        {formatPhoneDisplay(customer.phoneE164)}
                      </td>
                      <td className="px-4 py-3 text-stone">
                        {customer.email ?? <span className="italic">Sin correo</span>}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {customer.isActive ? (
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
                      <td className="px-4 py-3 whitespace-nowrap text-xs text-stone">
                        {formatDateTimeBo(customer.createdAt)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleViewDetail(customer.id)}
                            disabled={isPending && loadingDetailId === customer.id}
                            className="min-h-[44px] rounded-lg border border-ink/20 bg-white px-3 py-1.5 text-xs font-semibold text-ink hover:bg-paper-warm"
                          >
                            {loadingDetailId === customer.id ? 'Cargando...' : 'Historial'}
                          </button>
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-ok/30 bg-ok/10 px-3 py-1.5 text-xs font-semibold text-ok hover:bg-ok/20"
                            aria-label={`Contactar por WhatsApp a ${customer.name}`}
                          >
                            <IconWhatsApp className="h-4 w-4" />
                            <span>WhatsApp</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => openEditModal(customer)}
                            className="min-h-[44px] rounded-lg border border-ink/20 bg-white px-3 py-1.5 text-xs font-semibold text-ink hover:bg-paper-warm"
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleActive(customer)}
                            disabled={isPending}
                            className={`min-h-[44px] rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                              customer.isActive
                                ? 'border-warn/35 bg-warn/10 text-warn hover:bg-warn/20'
                                : 'border-ok/30 bg-ok/10 text-ok hover:bg-ok/20'
                            }`}
                          >
                            {customer.isActive ? 'Desactivar' : 'Activar'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteCustomer(customer)}
                            className="min-h-[44px] rounded-lg border border-danger/30 bg-danger/10 px-3 py-1.5 text-xs font-semibold text-danger hover:bg-danger/20"
                          >
                            Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal detalle e historial de reservas */}
      {selectedDetail && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="customer-detail-title"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-ink/15 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3 border-b border-ink/10 pb-4">
              <div>
                <h2 id="customer-detail-title" className="text-lg font-semibold text-ink">
                  {selectedDetail.name}
                </h2>
                <p className="mt-1 text-sm text-stone">
                  {formatPhoneDisplay(selectedDetail.phoneE164)}
                  {selectedDetail.email ? ` · ${selectedDetail.email}` : ' · Sin correo'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDetail(null)}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-ink/15 text-stone hover:bg-paper-warm"
                aria-label="Cerrar historial"
              >
                <IconClose className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {selectedDetail.isActive ? (
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-ok/30 bg-ok/12 px-2.5 py-1 text-xs font-semibold text-ok">
                    <IconCheckCircle className="h-3.5 w-3.5" />
                    <span>Ficha activa</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-danger/30 bg-danger/12 px-2.5 py-1 text-xs font-semibold text-danger">
                    <IconXCircle className="h-3.5 w-3.5" />
                    <span>Ficha inactiva</span>
                  </span>
                )}
                <span className="text-xs text-stone">
                  {selectedDetail.reservations.length}{' '}
                  {selectedDetail.reservations.length === 1
                    ? 'reserva registrada'
                    : 'reservas registradas'}
                </span>
              </div>

              <button
                type="button"
                onClick={() => openEditModal(selectedDetail)}
                className="min-h-[44px] rounded-lg border border-ink/20 px-3 py-1.5 text-xs font-semibold text-ink hover:bg-paper-warm"
              >
                Editar datos
              </button>
            </div>

            <div className="mt-4 overflow-x-auto rounded-xl border border-ink/10">
              <table className="w-full border-collapse text-left text-sm">
                <caption className="sr-only">
                  Historial de reservas de {selectedDetail.name}
                </caption>
                <thead className="border-b border-ink/10 bg-paper-warm text-xs font-semibold uppercase tracking-wide text-stone">
                  <tr>
                    <th scope="col" className="px-3 py-2.5">Código</th>
                    <th scope="col" className="px-3 py-2.5">Fecha y hora</th>
                    <th scope="col" className="px-3 py-2.5">Servicio</th>
                    <th scope="col" className="px-3 py-2.5">Personas</th>
                    <th scope="col" className="px-3 py-2.5">Canal</th>
                    <th scope="col" className="px-3 py-2.5">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/10">
                  {selectedDetail.reservations.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-3 py-8 text-center text-stone">
                        Este cliente todavía no tiene reservas asociadas.
                      </td>
                    </tr>
                  ) : (
                    selectedDetail.reservations.map((res) => (
                      <tr key={res.id}>
                        <td className="px-3 py-2.5 font-mono text-xs font-semibold text-ink">
                          {res.code}
                        </td>
                        <td className="px-3 py-2.5 whitespace-nowrap text-xs text-ink">
                          {formatDateTimeBo(res.startsAt)}
                        </td>
                        <td className="px-3 py-2.5 text-xs text-ink">
                          {SERVICE_LABELS[res.service]}
                        </td>
                        <td className="px-3 py-2.5 text-xs font-medium text-ink">
                          {res.partySize}
                        </td>
                        <td className="px-3 py-2.5 text-xs text-stone">
                          {isChannel(res.channel) ? CHANNEL_LABELS[res.channel] : res.channel}
                        </td>
                        <td className="px-3 py-2.5">
                          {isReservationStatus(res.status) ? (
                            <ReservationStatusBadge status={res.status} />
                          ) : (
                            <span className="text-xs text-stone">{res.status}</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Modal crear / editar cliente */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="customer-modal-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-ink/15 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-ink/10 pb-3">
              <h2 id="customer-modal-title" className="text-lg font-semibold text-ink">
                {editingCustomer ? 'Editar cliente' : 'Nuevo cliente'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-stone hover:bg-paper-warm"
                aria-label="Cerrar formulario"
              >
                <IconClose className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCustomer} className="mt-4 space-y-4">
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
                <label htmlFor="cust-name" className="mb-1 block text-xs font-semibold text-ink">
                  Nombre completo
                </label>
                <input
                  id="cust-name"
                  type="text"
                  required
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="min-h-[44px] w-full rounded-lg border border-ink/20 px-3 py-2 text-sm text-ink focus:border-ember focus:outline-none"
                  placeholder="Ej. Valeria Mendoza"
                />
              </div>

              <div>
                <label htmlFor="cust-phone" className="mb-1 block text-xs font-semibold text-ink">
                  Celular (Bolivia o internacional)
                </label>
                <input
                  id="cust-phone"
                  type="tel"
                  required
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  className="min-h-[44px] w-full rounded-lg border border-ink/20 px-3 py-2 text-sm text-ink focus:border-ember focus:outline-none"
                  placeholder="Ej. 71234567 o +591 71234567"
                />
              </div>

              <div>
                <label htmlFor="cust-email" className="mb-1 block text-xs font-semibold text-ink">
                  Correo electrónico (opcional)
                </label>
                <input
                  id="cust-email"
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="min-h-[44px] w-full rounded-lg border border-ink/20 px-3 py-2 text-sm text-ink focus:border-ember focus:outline-none"
                  placeholder="cliente@correo.com"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="min-h-[44px] rounded-lg border border-ink/20 px-4 py-2 text-sm font-medium text-ink hover:bg-paper-warm"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="min-h-[44px] rounded-lg bg-ember px-5 py-2 text-sm font-semibold text-white hover:bg-ember/90 disabled:opacity-60"
                >
                  {isPending ? 'Guardando...' : editingCustomer ? 'Guardar cambios' : 'Crear cliente'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal confirmar eliminación */}
      {confirmDeleteCustomer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-customer-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-ink/15 bg-white p-6 shadow-xl">
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-danger/10 p-2 text-danger">
                <IconAlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h2 id="delete-customer-title" className="text-base font-semibold text-ink">
                  Eliminar cliente
                </h2>
                <p className="mt-1 text-sm text-stone">
                  ¿Seguro que deseas eliminar a <strong>{confirmDeleteCustomer.name}</strong>? Sus
                  reservas históricas se conservarán pero quedarán desvinculadas de esta ficha.
                </p>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteCustomer(null)}
                className="min-h-[44px] rounded-lg border border-ink/20 px-4 py-2 text-sm font-medium text-ink hover:bg-paper-warm"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirmed}
                disabled={isPending}
                className="min-h-[44px] rounded-lg bg-danger px-4 py-2 text-sm font-semibold text-white hover:bg-danger/90 disabled:opacity-60"
              >
                {isPending ? 'Eliminando...' : 'Sí, eliminar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
