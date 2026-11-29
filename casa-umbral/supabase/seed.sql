-- ============================================================
-- Casa Umbral — Seed Data
-- 38 mesas, periodos de servicio, settings, 5 categorías, platos DEMO
-- ============================================================

-- ── Settings (single row) ──
insert into public.settings (id, min_advance_minutes, max_advance_days, arrival_tolerance_minutes, change_cutoff_minutes, manual_confirm_over, max_party_online, restaurant_name)
  values (1, 120, 60, 15, 120, 6, 12, 'Casa Umbral');

-- ── Service Periods (martes=2 a domingo=7, almuerzo y cena) ──
insert into public.service_periods (weekday, kind, opens_at, closes_at, last_seating_at, turn_minutes, prep_minutes) values
  -- Martes
  (2, 'almuerzo', '12:00', '15:30', '14:30', 105, 15),
  (2, 'cena',     '19:00', '23:00', '22:00', 120, 15),
  -- Miércoles
  (3, 'almuerzo', '12:00', '15:30', '14:30', 105, 15),
  (3, 'cena',     '19:00', '23:00', '22:00', 120, 15),
  -- Jueves
  (4, 'almuerzo', '12:00', '15:30', '14:30', 105, 15),
  (4, 'cena',     '19:00', '23:00', '22:00', 120, 15),
  -- Viernes
  (5, 'almuerzo', '12:00', '15:30', '14:30', 105, 15),
  (5, 'cena',     '19:00', '23:00', '22:00', 120, 15),
  -- Sábado
  (6, 'almuerzo', '12:00', '15:30', '14:30', 105, 15),
  (6, 'cena',     '19:00', '23:00', '22:00', 120, 15),
  -- Domingo
  (7, 'almuerzo', '12:00', '15:30', '14:30', 105, 15),
  (7, 'cena',     '19:00', '23:00', '22:00', 120, 15);

-- ── Dining Tables ──
-- Salón principal: S01-S12 (cap 2), S13-S21 (cap 4), S22 (cap 6) = 22 mesas / 66 personas
insert into public.dining_tables (code, area, capacity) values
  ('S01', 'salon', 2), ('S02', 'salon', 2), ('S03', 'salon', 2), ('S04', 'salon', 2),
  ('S05', 'salon', 2), ('S06', 'salon', 2), ('S07', 'salon', 2), ('S08', 'salon', 2),
  ('S09', 'salon', 2), ('S10', 'salon', 2), ('S11', 'salon', 2), ('S12', 'salon', 2),
  ('S13', 'salon', 4), ('S14', 'salon', 4), ('S15', 'salon', 4), ('S16', 'salon', 4),
  ('S17', 'salon', 4), ('S18', 'salon', 4), ('S19', 'salon', 4), ('S20', 'salon', 4),
  ('S21', 'salon', 4),
  ('S22', 'salon', 6);

-- Terraza: T01-T08 (cap 2), T09-T15 (cap 4), T16 (cap 6) = 16 mesas / 50 personas
insert into public.dining_tables (code, area, capacity) values
  ('T01', 'terraza', 2), ('T02', 'terraza', 2), ('T03', 'terraza', 2), ('T04', 'terraza', 2),
  ('T05', 'terraza', 2), ('T06', 'terraza', 2), ('T07', 'terraza', 2), ('T08', 'terraza', 2),
  ('T09', 'terraza', 4), ('T10', 'terraza', 4), ('T11', 'terraza', 4), ('T12', 'terraza', 4),
  ('T13', 'terraza', 4), ('T14', 'terraza', 4), ('T15', 'terraza', 4),
  ('T16', 'terraza', 6);

-- ── Menu Categories ──
insert into public.menu_categories (name, slug, sort_order, is_visible) values
  ('Entradas',             'entradas',           1, true),
  ('Platos principales',   'platos-principales', 2, true),
  ('Pastas y risottos',    'pastas-y-risottos',  3, true),
  ('Postres',              'postres',            4, true),
  ('Bebidas',              'bebidas',            5, true);

-- ── Dishes (DEMO — precios referenciales, coherentes con Bs 120-180/persona) ──
-- Categoría: Entradas
insert into public.dishes (category_id, name, description, price_bs, is_featured, sort_order) values
  ((select id from public.menu_categories where slug = 'entradas'),
   'Empanadas de charque', 'Masa crocante rellena de charque desmenuzado con ají de locoto y huevo', 48.00, false, 1),
  ((select id from public.menu_categories where slug = 'entradas'),
   'Carpaccio de trucha', 'Láminas finas de trucha del Titicaca con alcaparras, rúcula y aceite de oliva', 62.00, true, 2),
  ((select id from public.menu_categories where slug = 'entradas'),
   'Humitas al plato', 'Tamales de choclo fresco con queso de cabra y salsa de ají amarillo', 45.00, false, 3),
  ((select id from public.menu_categories where slug = 'entradas'),
   'Tabla de quesos bolivianos', 'Selección de quesos artesanales con miel de altura y tostadas de quinua', 72.00, false, 4);

-- Categoría: Platos principales
insert into public.dishes (category_id, name, description, price_bs, is_featured, sort_order) values
  ((select id from public.menu_categories where slug = 'platos-principales'),
   'Lomo de llama a la parrilla', 'Corte premium de llama con puré de camote, vegetales de estación y reducción de vino tinto', 128.00, true, 1),
  ((select id from public.menu_categories where slug = 'platos-principales'),
   'Trucha a la plancha', 'Filete de trucha del lago con papas andinas, ensalada fresca y salsa de hierbas', 98.00, true, 2),
  ((select id from public.menu_categories where slug = 'platos-principales'),
   'Costillas de cordero', 'Costillas glaseadas con miel de caña y ají, acompañadas de chuño phuti', 115.00, false, 3),
  ((select id from public.menu_categories where slug = 'platos-principales'),
   'Pechuga de pato confitada', 'Pato confitado con quinua crocante, salsa de tumbo y vegetales asados', 118.00, false, 4);

-- Categoría: Pastas y risottos
insert into public.dishes (category_id, name, description, price_bs, is_featured, sort_order) values
  ((select id from public.menu_categories where slug = 'pastas-y-risottos'),
   'Risotto de quinua', 'Quinua real cocinada al estilo risotto con hongos silvestres y queso parmesano', 88.00, true, 1),
  ((select id from public.menu_categories where slug = 'pastas-y-risottos'),
   'Fettuccine con lomo', 'Pasta fresca con tiras de lomo saltado, tomate y albahaca', 95.00, false, 2),
  ((select id from public.menu_categories where slug = 'pastas-y-risottos'),
   'Ñoquis de papa morada', 'Ñoquis artesanales con salsa de queso y nueces tostadas', 82.00, false, 3);

-- Categoría: Postres
insert into public.dishes (category_id, name, description, price_bs, is_featured, sort_order) values
  ((select id from public.menu_categories where slug = 'postres'),
   'Cheesecake de tumbo', 'Cheesecake cremoso con coulis de tumbo y galleta de canela', 52.00, true, 1),
  ((select id from public.menu_categories where slug = 'postres'),
   'Helado de canela y api', 'Tres bolas artesanales con galleta de quinua', 38.00, false, 2),
  ((select id from public.menu_categories where slug = 'postres'),
   'Brownie de chocolate', 'Brownie tibio con helado de vainilla y salsa de chocolate amargo', 48.00, false, 3);

-- Categoría: Bebidas
insert into public.dishes (category_id, name, description, price_bs, is_featured, sort_order) values
  ((select id from public.menu_categories where slug = 'bebidas'),
   'Limonada de cedrón', 'Limonada fresca con hierba cedrón y menta', 28.00, false, 1),
  ((select id from public.menu_categories where slug = 'bebidas'),
   'Jugo de tumbo', 'Jugo natural de tumbo con toque de miel', 25.00, false, 2),
  ((select id from public.menu_categories where slug = 'bebidas'),
   'Api caliente', 'Bebida tradicional de maíz morado con canela', 22.00, false, 3),
  ((select id from public.menu_categories where slug = 'bebidas'),
   'Copa de vino tinto boliviano', 'Vino tinto de altura, valle de Tarija', 45.00, false, 4),
  ((select id from public.menu_categories where slug = 'bebidas'),
   'Singani sour', 'Cóctel clásico con singani, limón y clara de huevo', 42.00, false, 5);

