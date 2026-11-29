'use client';

import { useState, useTransition } from 'react';
import {
  createBlock,
  getBlocks,
  getTables,
  removeBlock,
  toggleTableActive,
  updateFloorStatus,
  updateTableConfig,
  type BlockItem,
  type BlockScope,
  type DiningTableItem,
  type FloorStatus,
  type TableArea,
} from '@/actions/admin-tables';
import type { StaffRole } from '@/lib/auth/guards';
import {
  AREA_LABELS,
  FLOOR_STATUS_LABELS,
  formatDateTimeBo,
  getLaPazTimeHHMM,
  getTodayLaPazISO,
} from '@/lib/admin-constants';
import { laPazToUtc } from '@/lib/time';
import { FloorStatusBadge } from './StatusBadge';
import {
  IconAlertTriangle,
  IconCheckCircle,
  IconClose,
  IconLock,
  IconPlus,
} from './Icons';

interface TablesClientProps {
  initialTables: DiningTableItem[];
  initialBlocks: BlockItem[];
  userRole: StaffRole;
}

const NEXT_FLOOR_STATUS: Record<FloorStatus, FloorStatus> = {
  libre: 'ocupada',
  ocupada: 'pendiente_preparacion',
  pendiente_preparacion: 'libre',
};

export function TablesClient({
  initialTables,
  initialBlocks,
  userRole,
}: TablesClientProps) {
  const isGeneralAdmin = userRole === 'admin_general';

  const [tables, setTables] = useState<DiningTableItem[]>(initialTables);
  const [blocks, setBlocks] = useState<BlockItem[]>(initialBlocks);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  // Modal de bloqueo (solo admin_general)
  const [showBlockModal, setShowBlockModal] = useState(false);
  const [blockScope, setBlockScope] = useState<BlockScope>('mesa');
  const [blockArea, setBlockArea] = useState<TableArea>('salon');
  const [blockTableId, setBlockTableId] = useState<string>('');
  const [blockDate, setBlockDate] = useState<string>(getTodayLaPazISO());
  const [blockStartTime, setBlockStartTime] = useState('12:00');
  const [blockEndTime, setBlockEndTime] = useState('23:30');
  const [blockReason, setBlockReason] = useState('');

  // Modal editar capacidad/ambiente (solo admin_general)
  const [editTableModal, setEditTableModal] = useState<DiningTableItem | null>(null);
  const [editTableArea, setEditTableArea] = useState<TableArea>('salon');
  const [editTableCapacity, setEditTableCapacity] = useState<2 | 4 | 6>(2);

  async function refreshAll() {
    const [tRes, bRes] = await Promise.all([getTables(), getBlocks()]);
    if (tRes.success && tRes.data) setTables(tRes.data);
    if (bRes.success && bRes.data) setBlocks(bRes.data);
  }

  function handleCycleFloorStatus(table: DiningTableItem) {
    const nextStatus = NEXT_FLOOR_STATUS[table.floorStatus];
    startTransition(async () => {
      const res = await updateFloorStatus(table.id, nextStatus);
      if (!res.success) {
        setFeedback({ type: 'error', text: res.error ?? 'Error al actualizar mesa.' });
        return;
      }
      setTables((prev) =>
        prev.map((t) => (t.id === table.id ? { ...t, floorStatus: nextStatus } : t))
      );
      setFeedback({
        type: 'ok',
        text: `Mesa ${table.code} marcada como ${FLOOR_STATUS_LABELS[nextStatus]}.`,
      });
    });
  }

  function handleToggleActive(table: DiningTableItem) {
    startTransition(async () => {
      const res = await toggleTableActive(table.id);
      if (!res.success || !res.data) {
        setFeedback({ type: 'error', text: res.error ?? 'No se pudo cambiar disponibilidad.' });
        return;
      }
      const nextActive = res.data.isActive;
      setTables((prev) =>
        prev.map((t) => (t.id === table.id ? { ...t, isActive: nextActive } : t))
      );
      setFeedback({
        type: 'ok',
        text: `Mesa ${table.code} ${nextActive ? 'habilitada' : 'deshabilitada'}.`,
      });
    });
  }

  function openBlockForTable(table: DiningTableItem) {
    setBlockScope('mesa');
    setBlockTableId(String(table.id));
    setBlockReason('');
    setShowBlockModal(true);
  }

  function openEditTable(table: DiningTableItem) {
    setEditTableArea(table.area);
    setEditTableCapacity((table.capacity === 4 || table.capacity === 6 ? table.capacity : 2));
    setEditTableModal(table);
  }

  function handleSaveTableConfig(e: React.FormEvent) {
    e.preventDefault();
    if (!editTableModal) return;

    startTransition(async () => {
      const res = await updateTableConfig(editTableModal.id, {
        area: editTableArea,
        capacity: editTableCapacity,
      });
      if (!res.success) {
        setFeedback({
          type: 'error',
          text: res.error ?? 'No se pudo actualizar la mesa.',
        });
        return;
      }
      setEditTableModal(null);
      await refreshAll();
      setFeedback({
        type: 'ok',
        text: `Configuración de mesa ${editTableModal.code} actualizada.`,
      });
    });
  }

  function handleCreateBlock(e: React.FormEvent) {
    e.preventDefault();
    const startUtc = laPazToUtc(blockDate, blockStartTime).toISOString();
    const endUtc = laPazToUtc(blockDate, blockEndTime).toISOString();

    startTransition(async () => {
      const res = await createBlock(
        blockScope,
        blockScope === 'area' ? blockArea : null,
        blockScope === 'mesa' ? Number(blockTableId) : null,
        { start: startUtc, end: endUtc },
        blockReason
      );

      if (!res.success) {
        setFeedback({ type: 'error', text: res.error ?? 'No se pudo crear el bloqueo.' });
        return;
      }

      setShowBlockModal(false);
      setBlockReason('');
      await refreshAll();
      setFeedback({ type: 'ok', text: 'Bloqueo registrado correctamente.' });
    });
  }

  function handleRemoveBlock(blockId: number) {
    startTransition(async () => {
      const res = await removeBlock(blockId);
      if (!res.success) {
        setFeedback({ type: 'error', text: res.error ?? 'No se pudo quitar el bloqueo.' });
        return;
      }
      setBlocks((prev) => prev.filter((b) => b.id !== blockId));
      setFeedback({ type: 'ok', text: 'Bloqueo eliminado.' });
    });
  }

  const areas: TableArea[] = ['salon', 'terraza'];

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 border-b border-ink/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink">Mesas y bloqueos</h1>
          <p className="text-sm text-stone">
            Estado operativo en piso ({tables.filter((t) => t.isActive).length} mesas activas). Toca una mesa para rotar Libre → Ocupada → Por preparar.
          </p>
        </div>

        {isGeneralAdmin && (
          <button
            type="button"
            onClick={() => {
              setBlockScope('mesa');
              setBlockTableId(tables[0] ? String(tables[0].id) : '');
              setShowBlockModal(true);
            }}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-ember px-4 py-2 text-sm font-semibold text-white hover:bg-ember/90"
          >
            <IconPlus className="h-4 w-4" />
            <span>Crear bloqueo</span>
          </button>
        )}
      </header>

      {feedback && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-sm font-medium ${
            feedback.type === 'error'
              ? 'border-danger/35 bg-danger/10 text-danger'
              : 'border-ok/35 bg-ok/10 text-ok'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'error' ? (
              <IconAlertTriangle className="h-4 w-4 shrink-0" />
            ) : (
              <IconCheckCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Cerrar notificación"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md hover:bg-black/5"
          >
            <IconClose className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Mesas agrupadas por área */}
      {areas.map((area) => {
        const areaTables = tables.filter((t) => t.area === area);
        return (
          <section key={area} aria-labelledby={`area-${area}`} className="space-y-3">
            <h2 id={`area-${area}`} className="text-base font-semibold text-ink">
              {AREA_LABELS[area]} ({areaTables.length} mesas)
            </h2>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {areaTables.map((table) => {
                const nextStatus = NEXT_FLOOR_STATUS[table.floorStatus];
                return (
                  <article
                    key={table.id}
                    className={`flex flex-col justify-between rounded-xl border p-4 transition-colors ${
                      table.isActive
                        ? 'border-ink/15 bg-white'
                        : 'border-stone/30 bg-paper-warm/60 opacity-75'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-lg font-semibold tabular-nums text-ink">
                          {table.code}
                        </h3>
                        <p className="text-xs text-stone">
                          Capacidad: <strong className="text-ink">{table.capacity} pers.</strong>
                        </p>
                      </div>
                      <FloorStatusBadge status={table.effectiveStatus} />
                    </div>

                    {table.effectiveStatus === 'reservada' && table.upcomingReservationAt && (
                      <p className="mt-2 rounded bg-ember/10 px-2 py-1 text-xs font-semibold tabular-nums text-ember">
                        Reserva próxima a las {getLaPazTimeHHMM(table.upcomingReservationAt)}
                      </p>
                    )}

                    {!table.isActive && (
                      <p className="mt-2 rounded bg-stone/15 px-2 py-1 text-xs font-semibold text-stone">
                        Mesa deshabilitada
                      </p>
                    )}

                    <div className="mt-4 space-y-2">
                      <button
                        type="button"
                        disabled={isPending || !table.isActive}
                        onClick={() => handleCycleFloorStatus(table)}
                        className="flex min-h-[44px] w-full items-center justify-center rounded-lg bg-night px-3 py-2 text-xs font-semibold text-paper transition-colors hover:bg-night/90 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Pasar a {FLOOR_STATUS_LABELS[nextStatus]}
                      </button>

                      {isGeneralAdmin && (
                        <div className="grid grid-cols-3 gap-1.5">
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => openBlockForTable(table)}
                            className="flex min-h-[44px] items-center justify-center gap-1 rounded-lg border border-ink/20 px-2 text-xs font-semibold text-ink hover:bg-paper"
                          >
                            <IconLock className="h-3.5 w-3.5" />
                            <span>Bloquear</span>
                          </button>
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => openEditTable(table)}
                            className="flex min-h-[44px] items-center justify-center rounded-lg border border-ink/20 px-2 text-xs font-semibold text-ink hover:bg-paper"
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => handleToggleActive(table)}
                            className="flex min-h-[44px] items-center justify-center rounded-lg border border-ink/20 px-2 text-xs font-semibold text-stone hover:bg-paper"
                          >
                            {table.isActive ? 'Desact.' : 'Activar'}
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}

      {/* Bloqueos activos */}
      <section aria-labelledby="bloqueos-heading" className="rounded-xl border border-ink/12 bg-white p-4 sm:p-5">
        <h2 id="bloqueos-heading" className="mb-3 text-base font-semibold text-ink">
          Bloqueos vigentes y próximos ({blocks.length})
        </h2>

        {blocks.length === 0 ? (
          <p className="rounded-lg bg-paper px-4 py-6 text-center text-sm text-stone">
            No hay bloqueos programados actualmente.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <caption className="sr-only">Lista de bloqueos activos</caption>
              <thead className="border-b border-ink/10 text-xs uppercase text-stone">
                <tr>
                  <th scope="col" className="py-2 pr-3 font-semibold">Alcance</th>
                  <th scope="col" className="py-2 pr-3 font-semibold">Inicio</th>
                  <th scope="col" className="py-2 pr-3 font-semibold">Fin</th>
                  <th scope="col" className="py-2 pr-3 font-semibold">Motivo</th>
                  {isGeneralAdmin && (
                    <th scope="col" className="py-2 text-right font-semibold">Acción</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                {blocks.map((b) => (
                  <tr key={b.id}>
                    <td className="py-2.5 pr-3 font-semibold text-ink">
                      {b.scope === 'restaurante' && 'Todo el restaurante'}
                      {b.scope === 'area' && b.area && AREA_LABELS[b.area]}
                      {b.scope === 'mesa' && `Mesa ${b.tableCode ?? b.tableId}`}
                    </td>
                    <td className="py-2.5 pr-3 tabular-nums text-xs text-stone">
                      {b.startsAt ? formatDateTimeBo(b.startsAt) : '—'}
                    </td>
                    <td className="py-2.5 pr-3 tabular-nums text-xs text-stone">
                      {b.endsAt ? formatDateTimeBo(b.endsAt) : '—'}
                    </td>
                    <td className="py-2.5 pr-3 text-xs text-ink">
                      {b.reason || 'Sin motivo especificado'}
                    </td>
                    {isGeneralAdmin && (
                      <td className="py-2.5 text-right">
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleRemoveBlock(b.id)}
                          className="min-h-[44px] rounded-lg border border-danger/30 bg-danger/10 px-3 text-xs font-semibold text-danger hover:bg-danger/20"
                        >
                          Desbloquear
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Modal crear bloqueo */}
      {showBlockModal && isGeneralAdmin && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-block-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-night/60 p-4"
        >
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-ink/10 pb-3">
              <h2 id="modal-block-title" className="text-lg font-semibold text-ink">
                Programar bloqueo
              </h2>
              <button
                type="button"
                onClick={() => setShowBlockModal(false)}
                aria-label="Cerrar modal"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg hover:bg-paper"
              >
                <IconClose className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateBlock} className="space-y-3.5">
              <div>
                <label htmlFor="b-scope" className="block text-xs font-semibold uppercase text-stone">
                  Alcance
                </label>
                <select
                  id="b-scope"
                  value={blockScope}
                  onChange={(e) => setBlockScope(e.target.value as BlockScope)}
                  className="mt-1 min-h-[44px] w-full rounded-lg border border-ink/20 bg-white px-3 text-sm"
                >
                  <option value="mesa">Mesa específica</option>
                  <option value="area">Área completa</option>
                  <option value="restaurante">Todo el restaurante</option>
                </select>
              </div>

              {blockScope === 'area' && (
                <div>
                  <label htmlFor="b-area" className="block text-xs font-semibold uppercase text-stone">
                    Área
                  </label>
                  <select
                    id="b-area"
                    value={blockArea}
                    onChange={(e) => setBlockArea(e.target.value as TableArea)}
                    className="mt-1 min-h-[44px] w-full rounded-lg border border-ink/20 bg-white px-3 text-sm"
                  >
                    <option value="salon">Salón principal</option>
                    <option value="terraza">Terraza</option>
                  </select>
                </div>
              )}

              {blockScope === 'mesa' && (
                <div>
                  <label htmlFor="b-table" className="block text-xs font-semibold uppercase text-stone">
                    Mesa
                  </label>
                  <select
                    id="b-table"
                    required
                    value={blockTableId}
                    onChange={(e) => setBlockTableId(e.target.value)}
                    className="mt-1 min-h-[44px] w-full rounded-lg border border-ink/20 bg-white px-3 text-sm"
                  >
                    {tables.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.code} · {AREA_LABELS[t.area]} ({t.capacity}p)
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label htmlFor="b-date" className="block text-xs font-semibold uppercase text-stone">
                  Fecha
                </label>
                <input
                  id="b-date"
                  type="date"
                  required
                  value={blockDate}
                  onChange={(e) => setBlockDate(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-lg border border-ink/20 px-3 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="b-start" className="block text-xs font-semibold uppercase text-stone">
                    Hora inicio
                  </label>
                  <input
                    id="b-start"
                    type="time"
                    required
                    value={blockStartTime}
                    onChange={(e) => setBlockStartTime(e.target.value)}
                    className="mt-1 min-h-[44px] w-full rounded-lg border border-ink/20 px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="b-end" className="block text-xs font-semibold uppercase text-stone">
                    Hora fin
                  </label>
                  <input
                    id="b-end"
                    type="time"
                    required
                    value={blockEndTime}
                    onChange={(e) => setBlockEndTime(e.target.value)}
                    className="mt-1 min-h-[44px] w-full rounded-lg border border-ink/20 px-3 text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="b-reason" className="block text-xs font-semibold uppercase text-stone">
                  Motivo
                </label>
                <input
                  id="b-reason"
                  type="text"
                  maxLength={300}
                  value={blockReason}
                  onChange={(e) => setBlockReason(e.target.value)}
                  placeholder="Ej. Evento privado o mantenimiento"
                  className="mt-1 min-h-[44px] w-full rounded-lg border border-ink/20 px-3 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowBlockModal(false)}
                  className="min-h-[44px] rounded-lg border border-ink/20 px-4 text-sm font-semibold text-ink hover:bg-paper"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="min-h-[44px] rounded-lg bg-ember px-5 text-sm font-semibold text-white hover:bg-ember/90 disabled:opacity-60"
                >
                  {isPending ? 'Guardando...' : 'Guardar bloqueo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Modal editar capacidad y ambiente */}
      {editTableModal && isGeneralAdmin && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-edit-table-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-night/60 p-4"
        >
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-ink/10 pb-3">
              <h2 id="modal-edit-table-title" className="text-lg font-semibold text-ink">
                Editar mesa {editTableModal.code}
              </h2>
              <button
                type="button"
                onClick={() => setEditTableModal(null)}
                aria-label="Cerrar modal"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg hover:bg-paper"
              >
                <IconClose className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveTableConfig} className="space-y-4">
              <div>
                <label htmlFor="et-area" className="block text-xs font-semibold uppercase text-stone">
                  Ambiente
                </label>
                <select
                  id="et-area"
                  value={editTableArea}
                  onChange={(e) => setEditTableArea(e.target.value as TableArea)}
                  className="mt-1 min-h-[44px] w-full rounded-lg border border-ink/20 bg-white px-3 text-sm"
                >
                  <option value="salon">Salón principal</option>
                  <option value="terraza">Terraza</option>
                </select>
              </div>

              <div>
                <label htmlFor="et-capacity" className="block text-xs font-semibold uppercase text-stone">
                  Capacidad (comensales)
                </label>
                <select
                  id="et-capacity"
                  value={editTableCapacity}
                  onChange={(e) => setEditTableCapacity(Number(e.target.value) as 2 | 4 | 6)}
                  className="mt-1 min-h-[44px] w-full rounded-lg border border-ink/20 bg-white px-3 text-sm"
                >
                  <option value={2}>2 personas</option>
                  <option value={4}>4 personas</option>
                  <option value={6}>6 personas</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditTableModal(null)}
                  className="min-h-[44px] rounded-lg border border-ink/20 px-4 text-sm font-semibold text-ink hover:bg-paper"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="min-h-[44px] rounded-lg bg-ember px-5 text-sm font-semibold text-white hover:bg-ember/90 disabled:opacity-60"
                >
                  {isPending ? 'Guardando...' : 'Guardar cambios'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
