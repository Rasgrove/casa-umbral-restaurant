'use client';

import { useState, useTransition } from 'react';
import Image from 'next/image';
import {
  createCategory,
  createDish,
  deleteCategory,
  deleteDish,
  getCategories,
  getDishes,
  reorderCategories,
  toggleDishFeatured,
  toggleDishVisibility,
  updateCategory,
  updateDish,
  updateDishAvailability,
  uploadDishPhoto,
  type DishAvailability,
  type DishItem,
  type MenuCategoryItem,
} from '@/actions/admin-menu';
import type { StaffRole } from '@/lib/auth/guards';
import {
  DISH_AVAILABILITY_LABELS,
  formatBs,
  getDishPhotoUrl,
} from '@/lib/admin-constants';
import { DishAvailabilityBadge } from './StatusBadge';
import {
  IconAlertTriangle,
  IconCheckCircle,
  IconClose,
  IconPlus,
  IconStar,
  IconUtensils,
} from './Icons';

interface MenuClientProps {
  initialCategories: MenuCategoryItem[];
  initialDishes: DishItem[];
  userRole: StaffRole;
}

const AVAILABILITY_OPTIONS: DishAvailability[] = [
  'disponible',
  'agotado_hoy',
  'no_disponible_temporalmente',
];

async function compressImageToWebP(file: File): Promise<File> {
  if (typeof window === 'undefined' || !file.type.startsWith('image/')) {
    return file;
  }

  return new Promise((resolve) => {
    const img = new window.Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const maxEdge = 1600;
      const scale = Math.min(1, maxEdge / Math.max(img.width, img.height));
      const targetWidth = Math.max(1, Math.round(img.width * scale));
      const targetHeight = Math.max(1, Math.round(img.height * scale));

      const canvas = document.createElement('canvas');
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(file);
            return;
          }
          const baseName = file.name.replace(/\.[^.]+$/, '') || 'dish';
          resolve(new File([blob], `${baseName}.webp`, { type: 'image/webp' }));
        },
        'image/webp',
        0.85
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}

export function MenuClient({
  initialCategories,
  initialDishes,
  userRole,
}: MenuClientProps) {
  const isGeneralAdmin = userRole === 'admin_general';

  const [categories, setCategories] = useState<MenuCategoryItem[]>(initialCategories);
  const [dishes, setDishes] = useState<DishItem[]>(initialDishes);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | 'all'>('all');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  // Modal categoría
  const [categoryModal, setCategoryModal] = useState<{
    mode: 'create' | 'edit';
    category?: MenuCategoryItem;
  } | null>(null);
  const [catName, setCatName] = useState('');
  const [catVisible, setCatVisible] = useState(true);

  // Modal plato
  const [dishModal, setDishModal] = useState<{
    mode: 'create' | 'edit';
    dish?: DishItem;
  } | null>(null);
  const [dishName, setDishName] = useState('');
  const [dishDesc, setDishDesc] = useState('');
  const [dishPrice, setDishPrice] = useState('45');
  const [dishCategoryId, setDishCategoryId] = useState<number>(initialCategories[0]?.id ?? 1);
  const [dishAvailability, setDishAvailability] = useState<DishAvailability>('disponible');
  const [dishFeatured, setDishFeatured] = useState(false);
  const [dishVisible, setDishVisible] = useState(true);
  const [dishSortOrder, setDishSortOrder] = useState(0);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);

  async function refreshMenu() {
    const [catRes, dishRes] = await Promise.all([getCategories(), getDishes()]);
    if (catRes.success && catRes.data) setCategories(catRes.data);
    if (dishRes.success && dishRes.data) setDishes(dishRes.data);
  }

  function handleMoveCategory(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= categories.length) return;
    const reordered = [...categories];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(target, 0, moved);
    setCategories(reordered);

    startTransition(async () => {
      const res = await reorderCategories(reordered.map((c) => c.id));
      if (!res.success) {
        setFeedback({ type: 'error', text: res.error ?? 'No se pudo reordenar.' });
        await refreshMenu();
        return;
      }
      setFeedback({ type: 'ok', text: 'Orden de categorías guardado.' });
    });
  }

  function openCreateCategory() {
    setCatName('');
    setCatVisible(true);
    setCategoryModal({ mode: 'create' });
  }

  function openEditCategory(cat: MenuCategoryItem) {
    setCatName(cat.name);
    setCatVisible(cat.isVisible);
    setCategoryModal({ mode: 'edit', category: cat });
  }

  function handleSaveCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!categoryModal) return;

    startTransition(async () => {
      const res =
        categoryModal.mode === 'create'
          ? await createCategory({
              name: catName,
              sortOrder: categories.length + 1,
              isVisible: catVisible,
            })
          : await updateCategory(categoryModal.category!.id, {
              name: catName,
              slug: categoryModal.category!.slug,
              sortOrder: categoryModal.category!.sortOrder,
              isVisible: catVisible,
            });

      if (!res.success) {
        setFeedback({ type: 'error', text: res.error ?? 'Error al guardar categoría.' });
        return;
      }

      setCategoryModal(null);
      await refreshMenu();
      setFeedback({ type: 'ok', text: 'Categoría guardada.' });
    });
  }

  function handleDeleteCategory(cat: MenuCategoryItem) {
    startTransition(async () => {
      const res = await deleteCategory(cat.id);
      if (!res.success) {
        setFeedback({ type: 'error', text: res.error ?? 'No se pudo eliminar.' });
        return;
      }
      await refreshMenu();
      setFeedback({ type: 'ok', text: `Categoría "${cat.name}" eliminada.` });
    });
  }

  function openCreateDish() {
    setDishName('');
    setDishDesc('');
    setDishPrice('50');
    setDishCategoryId(
      selectedCategoryId === 'all' ? (categories[0]?.id ?? 1) : selectedCategoryId
    );
    setDishAvailability('disponible');
    setDishFeatured(false);
    setDishVisible(true);
    setDishSortOrder(dishes.length + 1);
    setPhotoFile(null);
    setPhotoPreviewUrl(null);
    setDishModal({ mode: 'create' });
  }

  function openEditDish(dish: DishItem) {
    setDishName(dish.name);
    setDishDesc(dish.description ?? '');
    setDishPrice(String(dish.priceBs));
    setDishCategoryId(dish.categoryId);
    setDishAvailability(dish.availability);
    setDishFeatured(dish.isFeatured);
    setDishVisible(dish.isVisible);
    setDishSortOrder(dish.sortOrder);
    setPhotoFile(null);
    setPhotoPreviewUrl(getDishPhotoUrl(dish.photoPath));
    setDishModal({ mode: 'edit', dish });
  }

  async function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const rawFile = e.target.files?.[0] ?? null;
    if (!rawFile) {
      setPhotoFile(null);
      return;
    }
    const compressed = await compressImageToWebP(rawFile);
    setPhotoFile(compressed);
    setPhotoPreviewUrl(URL.createObjectURL(compressed));
  }

  function handleSaveDish(e: React.FormEvent) {
    e.preventDefault();
    if (!dishModal) return;

    startTransition(async () => {
      let targetDishId = dishModal.dish?.id;
      const payload = {
        name: dishName,
        description: dishDesc || undefined,
        priceBs: Number(dishPrice),
        categoryId: Number(dishCategoryId),
        availability: dishAvailability,
        isFeatured: dishFeatured,
        isVisible: dishVisible,
        sortOrder: Number(dishSortOrder),
      };

      if (dishModal.mode === 'create') {
        const res = await createDish(payload);
        if (!res.success || !res.data) {
          setFeedback({ type: 'error', text: res.error ?? 'No se pudo crear el plato.' });
          return;
        }
        targetDishId = res.data.id;
      } else if (targetDishId) {
        const res = await updateDish(targetDishId, payload);
        if (!res.success) {
          setFeedback({ type: 'error', text: res.error ?? 'No se pudo actualizar el plato.' });
          return;
        }
      }

      if (photoFile && targetDishId) {
        const fd = new FormData();
        fd.append('file', photoFile);
        const uploadRes = await uploadDishPhoto(targetDishId, fd);
        if (!uploadRes.success) {
          setFeedback({
            type: 'error',
            text: uploadRes.error ?? 'El plato se guardó pero falló la subida de foto.',
          });
          await refreshMenu();
          setDishModal(null);
          return;
        }
      }

      setDishModal(null);
      await refreshMenu();
      setFeedback({ type: 'ok', text: 'Plato guardado correctamente.' });
    });
  }

  function handleQuickAvailability(dishId: number, availability: DishAvailability) {
    startTransition(async () => {
      const res = await updateDishAvailability(dishId, availability);
      if (!res.success) {
        setFeedback({ type: 'error', text: res.error ?? 'Error al cambiar disponibilidad.' });
        return;
      }
      setDishes((prev) =>
        prev.map((d) => (d.id === dishId ? { ...d, availability } : d))
      );
      setFeedback({
        type: 'ok',
        text: `Disponibilidad actualizada a "${DISH_AVAILABILITY_LABELS[availability]}".`,
      });
    });
  }

  function handleToggleFeatured(dishId: number) {
    startTransition(async () => {
      const res = await toggleDishFeatured(dishId);
      if (!res.success || !res.data) {
        setFeedback({ type: 'error', text: res.error ?? 'Error al destacar plato.' });
        return;
      }
      setDishes((prev) =>
        prev.map((d) => (d.id === dishId ? { ...d, isFeatured: res.data!.isFeatured } : d))
      );
    });
  }

  function handleToggleVisible(dishId: number) {
    startTransition(async () => {
      const res = await toggleDishVisibility(dishId);
      if (!res.success || !res.data) {
        setFeedback({ type: 'error', text: res.error ?? 'Error al cambiar visibilidad.' });
        return;
      }
      setDishes((prev) =>
        prev.map((d) => (d.id === dishId ? { ...d, isVisible: res.data!.isVisible } : d))
      );
    });
  }

  function handleDeleteDish(dish: DishItem) {
    startTransition(async () => {
      const res = await deleteDish(dish.id);
      if (!res.success) {
        setFeedback({ type: 'error', text: res.error ?? 'No se pudo eliminar el plato.' });
        return;
      }
      setDishes((prev) => prev.filter((d) => d.id !== dish.id));
      setFeedback({ type: 'ok', text: `Plato "${dish.name}" eliminado.` });
    });
  }

  const visibleCategories =
    selectedCategoryId === 'all'
      ? categories
      : categories.filter((c) => c.id === selectedCategoryId);

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 border-b border-ink/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink">Gestión del menú</h1>
          <p className="text-sm text-stone">
            Administra categorías, platos, fotos, destacados y disponibilidad diaria (Bs).
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={openCreateCategory}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-ink/20 bg-white px-4 py-2 text-sm font-semibold text-ink hover:bg-paper-warm"
          >
            <IconPlus className="h-4 w-4" />
            <span>Nueva categoría</span>
          </button>
          <button
            type="button"
            onClick={openCreateDish}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-ember px-4 py-2 text-sm font-semibold text-white hover:bg-ember/90"
          >
            <IconPlus className="h-4 w-4" />
            <span>Nuevo plato</span>
          </button>
        </div>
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

      {/* Categorías reordenables */}
      <section aria-labelledby="categorias-heading" className="rounded-xl border border-ink/12 bg-white p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 id="categorias-heading" className="text-base font-semibold text-ink">
            Categorías ({categories.length})
          </h2>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedCategoryId('all')}
              className={`min-h-[44px] rounded-lg px-3 text-xs font-semibold ${
                selectedCategoryId === 'all'
                  ? 'bg-night text-paper'
                  : 'border border-ink/15 text-ink hover:bg-paper'
              }`}
            >
              Todas
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategoryId(cat.id)}
                className={`min-h-[44px] rounded-lg px-3 text-xs font-semibold ${
                  selectedCategoryId === cat.id
                    ? 'bg-night text-paper'
                    : 'border border-ink/15 text-ink hover:bg-paper'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-ink/10 border-t border-ink/10">
          {categories.map((cat, idx) => (
            <div
              key={cat.id}
              className="flex flex-wrap items-center justify-between gap-2 py-2.5"
            >
              <div>
                <span className="font-semibold text-ink">{cat.name}</span>
                <span className="ml-2 text-xs text-stone">
                  ({dishes.filter((d) => d.categoryId === cat.id).length} platos)
                </span>
                {!cat.isVisible && (
                  <span className="ml-2 rounded bg-stone/15 px-2 py-0.5 text-xs font-medium text-stone">
                    Oculta en la web
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  disabled={idx === 0 || isPending}
                  onClick={() => handleMoveCategory(idx, -1)}
                  aria-label={`Subir categoría ${cat.name}`}
                  className="min-h-[44px] rounded-lg border border-ink/20 px-3 text-xs font-semibold text-ink hover:bg-paper disabled:opacity-40"
                >
                  Subir
                </button>
                <button
                  type="button"
                  disabled={idx === categories.length - 1 || isPending}
                  onClick={() => handleMoveCategory(idx, 1)}
                  aria-label={`Bajar categoría ${cat.name}`}
                  className="min-h-[44px] rounded-lg border border-ink/20 px-3 text-xs font-semibold text-ink hover:bg-paper disabled:opacity-40"
                >
                  Bajar
                </button>
                <button
                  type="button"
                  onClick={() => openEditCategory(cat)}
                  className="min-h-[44px] rounded-lg border border-ink/20 px-3 text-xs font-semibold text-ink hover:bg-paper"
                >
                  Editar
                </button>
                {isGeneralAdmin && (
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleDeleteCategory(cat)}
                    className="min-h-[44px] rounded-lg border border-danger/30 bg-danger/10 px-3 text-xs font-semibold text-danger hover:bg-danger/20"
                  >
                    Eliminar
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Platos por categoría */}
      {visibleCategories.map((cat) => {
        const catDishes = dishes.filter((d) => d.categoryId === cat.id);
        return (
          <section
            key={cat.id}
            aria-labelledby={`cat-dishes-${cat.id}`}
            className="rounded-xl border border-ink/12 bg-white overflow-hidden"
          >
            <div className="border-b border-ink/10 bg-paper-warm/70 px-4 py-3 flex items-center justify-between">
              <h2 id={`cat-dishes-${cat.id}`} className="text-base font-semibold text-ink">
                {cat.name} ({catDishes.length})
              </h2>
            </div>

            {catDishes.length === 0 ? (
              <p className="px-4 py-6 text-center text-sm text-stone">
                No hay platos en esta categoría.
              </p>
            ) : (
              <div className="divide-y divide-ink/10">
                {catDishes.map((dish) => {
                  const photoUrl = getDishPhotoUrl(dish.photoPath);
                  return (
                    <div
                      key={dish.id}
                      className="flex flex-col gap-4 p-4 lg:flex-row lg:items-center lg:justify-between"
                    >
                      <div className="flex items-start gap-3.5">
                        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-ink/15 bg-paper flex items-center justify-center">
                          {photoUrl ? (
                            <Image
                              src={photoUrl}
                              alt={dish.name}
                              width={64}
                              height={64}
                              unoptimized
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <IconUtensils className="h-6 w-6 text-stone/60" />
                          )}
                        </div>

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm font-semibold text-ink">{dish.name}</h3>
                            <span className="text-sm font-semibold tabular-nums text-ember">
                              {formatBs(dish.priceBs)}
                            </span>
                            <DishAvailabilityBadge availability={dish.availability} />
                            {!dish.isVisible && (
                              <span className="rounded bg-stone/15 px-2 py-0.5 text-xs font-medium text-stone">
                                Oculto
                              </span>
                            )}
                          </div>
                          {dish.description && (
                            <p className="mt-1 text-xs text-stone line-clamp-2">
                              {dish.description}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {/* Cambio rápido de disponibilidad */}
                        <div
                          role="group"
                          aria-label={`Disponibilidad de ${dish.name}`}
                          className="flex flex-wrap gap-1 rounded-lg border border-ink/15 bg-paper/50 p-1"
                        >
                          {AVAILABILITY_OPTIONS.map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              disabled={isPending}
                              onClick={() => handleQuickAvailability(dish.id, opt)}
                              className={`min-h-[38px] rounded-md px-2.5 text-xs font-semibold transition-colors ${
                                dish.availability === opt
                                  ? opt === 'disponible'
                                    ? 'bg-ok text-white'
                                    : opt === 'agotado_hoy'
                                      ? 'bg-warn text-white'
                                      : 'bg-danger text-white'
                                  : 'text-ink hover:bg-white'
                              }`}
                            >
                              {DISH_AVAILABILITY_LABELS[opt]}
                            </button>
                          ))}
                        </div>

                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleToggleFeatured(dish.id)}
                          aria-pressed={dish.isFeatured}
                          aria-label={dish.isFeatured ? `Quitar destacado a ${dish.name}` : `Destacar ${dish.name}`}
                          className={`inline-flex min-h-[44px] items-center gap-1 rounded-lg border px-3 text-xs font-semibold ${
                            dish.isFeatured
                              ? 'border-brass bg-brass/15 text-ink'
                              : 'border-ink/20 bg-white text-stone hover:bg-paper'
                          }`}
                        >
                          <IconStar className={`h-4 w-4 ${dish.isFeatured ? 'text-warn' : 'text-stone'}`} />
                          <span>{dish.isFeatured ? 'Destacado' : 'Destacar'}</span>
                        </button>

                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleToggleVisible(dish.id)}
                          className="min-h-[44px] rounded-lg border border-ink/20 bg-white px-3 text-xs font-semibold text-ink hover:bg-paper"
                        >
                          {dish.isVisible ? 'Ocultar' : 'Mostrar'}
                        </button>

                        <button
                          type="button"
                          onClick={() => openEditDish(dish)}
                          className="min-h-[44px] rounded-lg bg-night px-3 text-xs font-semibold text-paper hover:bg-night/90"
                        >
                          Editar
                        </button>

                        {isGeneralAdmin && (
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => handleDeleteDish(dish)}
                            className="min-h-[44px] rounded-lg border border-danger/30 bg-danger/10 px-3 text-xs font-semibold text-danger hover:bg-danger/20"
                          >
                            Eliminar
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        );
      })}

      {/* MODAL CATEGORÍA */}
      {categoryModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cat-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-night/60 p-4"
        >
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-ink/10 pb-3">
              <h2 id="cat-modal-title" className="text-lg font-semibold text-ink">
                {categoryModal.mode === 'create' ? 'Nueva categoría' : 'Editar categoría'}
              </h2>
              <button
                type="button"
                onClick={() => setCategoryModal(null)}
                aria-label="Cerrar modal"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg hover:bg-paper"
              >
                <IconClose className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCategory} className="space-y-4">
              <div>
                <label htmlFor="cat-name" className="block text-xs font-semibold uppercase text-stone">
                  Nombre *
                </label>
                <input
                  id="cat-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-lg border border-ink/20 px-3 text-sm"
                />
              </div>

              <label className="flex min-h-[44px] items-center gap-2.5 text-sm font-medium text-ink">
                <input
                  type="checkbox"
                  checked={catVisible}
                  onChange={(e) => setCatVisible(e.target.checked)}
                  className="h-5 w-5 accent-ember"
                />
                <span>Visible en la carta pública</span>
              </label>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCategoryModal(null)}
                  className="min-h-[44px] rounded-lg border border-ink/20 px-4 text-sm font-semibold text-ink hover:bg-paper"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="min-h-[44px] rounded-lg bg-ember px-5 text-sm font-semibold text-white hover:bg-ember/90 disabled:opacity-60"
                >
                  {isPending ? 'Guardando...' : 'Guardar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL PLATO */}
      {dishModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="dish-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-night/60 p-4"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-ink/10 pb-3">
              <h2 id="dish-modal-title" className="text-lg font-semibold text-ink">
                {dishModal.mode === 'create' ? 'Nuevo plato' : `Editar: ${dishModal.dish?.name}`}
              </h2>
              <button
                type="button"
                onClick={() => setDishModal(null)}
                aria-label="Cerrar modal"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg hover:bg-paper"
              >
                <IconClose className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveDish} className="space-y-3.5">
              <div>
                <label htmlFor="d-name" className="block text-xs font-semibold uppercase text-stone">
                  Nombre del plato *
                </label>
                <input
                  id="d-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  value={dishName}
                  onChange={(e) => setDishName(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-lg border border-ink/20 px-3 text-sm"
                />
              </div>

              <div>
                <label htmlFor="d-desc" className="block text-xs font-semibold uppercase text-stone">
                  Descripción
                </label>
                <textarea
                  id="d-desc"
                  rows={2}
                  maxLength={500}
                  value={dishDesc}
                  onChange={(e) => setDishDesc(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-ink/20 p-2.5 text-sm"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label htmlFor="d-price" className="block text-xs font-semibold uppercase text-stone">
                    Precio (Bs) *
                  </label>
                  <input
                    id="d-price"
                    type="number"
                    step="0.50"
                    min="1"
                    required
                    value={dishPrice}
                    onChange={(e) => setDishPrice(e.target.value)}
                    className="mt-1 min-h-[44px] w-full rounded-lg border border-ink/20 px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="d-cat" className="block text-xs font-semibold uppercase text-stone">
                    Categoría *
                  </label>
                  <select
                    id="d-cat"
                    value={dishCategoryId}
                    onChange={(e) => setDishCategoryId(Number(e.target.value))}
                    className="mt-1 min-h-[44px] w-full rounded-lg border border-ink/20 bg-white px-3 text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="d-sort" className="block text-xs font-semibold uppercase text-stone">
                    Orden
                  </label>
                  <input
                    id="d-sort"
                    type="number"
                    value={dishSortOrder}
                    onChange={(e) => setDishSortOrder(Number(e.target.value))}
                    className="mt-1 min-h-[44px] w-full rounded-lg border border-ink/20 px-3 text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="d-avail" className="block text-xs font-semibold uppercase text-stone">
                  Disponibilidad
                </label>
                <select
                  id="d-avail"
                  value={dishAvailability}
                  onChange={(e) => setDishAvailability(e.target.value as DishAvailability)}
                  className="mt-1 min-h-[44px] w-full rounded-lg border border-ink/20 bg-white px-3 text-sm"
                >
                  {AVAILABILITY_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {DISH_AVAILABILITY_LABELS[opt]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2 rounded-lg border border-ink/15 bg-paper/40 p-3">
                <label htmlFor="d-photo" className="block text-xs font-semibold uppercase text-stone">
                  Foto del plato (JPG, PNG o WebP, se optimiza a WebP ≤ 1600px, máx. 5 MB)
                </label>
                <input
                  id="d-photo"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoChange}
                  className="block w-full text-xs text-stone file:mr-3 file:min-h-[44px] file:rounded-lg file:border-0 file:bg-night file:px-3 file:text-xs file:font-semibold file:text-paper hover:file:bg-night/90"
                />
                {photoPreviewUrl && (
                  <div className="mt-2 flex items-center gap-3">
                    <Image
                      src={photoPreviewUrl}
                      alt="Vista previa del plato"
                      width={80}
                      height={80}
                      unoptimized
                      className="h-20 w-20 rounded-lg border border-ink/15 object-cover"
                    />
                    <span className="text-xs text-stone">
                      {photoFile ? `Nuevo archivo: ${photoFile.name}` : 'Foto actual'}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-4">
                <label className="flex min-h-[44px] items-center gap-2 text-sm font-medium text-ink">
                  <input
                    type="checkbox"
                    checked={dishFeatured}
                    onChange={(e) => setDishFeatured(e.target.checked)}
                    className="h-5 w-5 accent-ember"
                  />
                  <span>Plato destacado</span>
                </label>
                <label className="flex min-h-[44px] items-center gap-2 text-sm font-medium text-ink">
                  <input
                    type="checkbox"
                    checked={dishVisible}
                    onChange={(e) => setDishVisible(e.target.checked)}
                    className="h-5 w-5 accent-ember"
                  />
                  <span>Visible en la carta pública</span>
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDishModal(null)}
                  className="min-h-[44px] rounded-lg border border-ink/20 px-4 text-sm font-semibold text-ink hover:bg-paper"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="min-h-[44px] rounded-lg bg-ember px-5 text-sm font-semibold text-white hover:bg-ember/90 disabled:opacity-60"
                >
                  {isPending ? 'Guardando...' : 'Guardar plato'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
