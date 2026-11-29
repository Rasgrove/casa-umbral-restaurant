# Casa Umbral — Caso práctico de restaurante

**Ubicación:** Sopocachi, La Paz, Bolivia  
**Tipo:** Restaurante de cocina contemporánea, categoría media-alta  
**Capacidad:** 116 personas en 38 mesas  
**Prioridad del proyecto:** Reservas, disponibilidad de mesas y administración sencilla del menú.

> Casa Umbral es un restaurante ficticio. Los datos, precios y procesos de este caso son referenciales y sirven para practicar el desarrollo de una web y su panel administrativo.

## 1. El restaurante

Casa Umbral ofrece cocina contemporánea boliviana: combina ingredientes locales con preparaciones de inspiración internacional. Entre sus especialidades están el lomo de llama, la trucha, los risottos de quinua y los postres con productos bolivianos.

Tiene un ambiente cálido y elegante, un salón principal y una terraza. Atiende principalmente parejas, familias pequeñas, grupos de amigos, profesionales y turistas. El consumo promedio estimado es de **Bs 120 a Bs 180 por persona**.

El restaurante recibe clientes de forma constante, especialmente los viernes y sábados. Las reservas llegan por WhatsApp, llamadas, Instagram y directamente en el local. Actualmente se anotan en libretas y hojas de cálculo, por lo que a veces se duplican, se pierden o se aceptan cuando ya no hay mesas apropiadas.

El dueño quiere centralizar la información y permitir que los clientes consulten el menú y reserven desde una web rápida, sobre todo desde el celular.

## 2. Mesas, capacidad y horarios

El local tiene dos ambientes y 38 mesas. La mayoría son para dos o cuatro personas, porque son los grupos más habituales.

| Ambiente | Mesas para 2 | Mesas para 4 | Mesas para 6 | Total |
|---|---:|---:|---:|---:|
| Salón principal | 12 | 9 | 1 | 22 mesas / 66 personas |
| Terraza | 8 | 7 | 1 | 16 mesas / 50 personas |
| **Total** | **20** | **16** | **2** | **38 mesas / 116 personas** |

Cada mesa tiene un código, por ejemplo, S01 para el salón y T01 para la terraza. Algunas pueden unirse para grupos grandes, pero solo cuando el encargado lo autorice.

**Horario de atención:**
- Martes a domingo: almuerzo de 12:00 a 15:30.
- Martes a domingo: cena de 19:00 a 23:00.
- Lunes: cerrado.

Las reservas se ofrecen en intervalos de 30 minutos. Como referencia, una mesa suele ocuparse durante 1 hora y 45 minutos en el almuerzo y 2 horas en la cena, más el tiempo necesario para dejarla lista. El administrador puede cambiar horarios, duración estimada, anticipación mínima o bloquear un ambiente completo, por ejemplo, si la terraza está cerrada por lluvia o mantenimiento.

## 3. Reservas: la función más importante

El cliente debe poder reservar sin crear una cuenta y sin esperar que un empleado responda. El proceso será:

1. Pulsa **«Hacer una reserva»**.
2. Elige fecha, cantidad de personas y almuerzo o cena.
3. Consulta los horarios que realmente tienen una mesa adecuada.
4. Selecciona un horario y completa sus datos.
5. Revisa y confirma. Recibe los detalles y un código de reserva.

**Datos solicitados al cliente:** nombre y apellido, celular obligatorio, correo opcional, cantidad de personas, fecha, hora, preferencia de salón o terraza y observaciones (cumpleaños, aniversario u otra necesidad).

### Reglas de disponibilidad

- El sistema debe considerar las mesas reales, su capacidad, ambiente, reservas existentes, duración estimada y tiempo de preparación.
- Debe priorizar mesas para dos cuando reserva una pareja y mesas para cuatro cuando reserva un grupo de cuatro, evitando ocupar mesas grandes innecesariamente.
- No basta con que queden sillas libres: si dos lugares están en mesas distintas, no sirven como disponibilidad para un grupo de cuatro.
- Una mesa no puede asignarse a reservas que se superpongan ni a horarios que no dejen tiempo suficiente para preparar el lugar.
- Si no hay mesa adecuada, se muestran otros horarios o fechas y se ofrece una lista de espera.
- Los grupos de más de seis personas requieren confirmación manual del encargado.
- La reserva puede confirmarse automáticamente cuando hay disponibilidad. Las solicitudes especiales pueden quedar pendientes.
- Si dos personas intentan reservar la última mesa al mismo tiempo, solo una debe recibir la confirmación.

La lista de espera guarda nombre, celular, cantidad de personas, fecha, horario preferido y observaciones. Si alguien cancela, el encargado revisa la lista y contacta a quien pueda ocupar el espacio. Estar en la lista no significa tener una reserva confirmada.

El cliente puede solicitar cambios o cancelaciones indicando su código de reserva o contactando al restaurante. El sistema debe comprobar la disponibilidad antes de aceptar un cambio y liberar la mesa cuando se confirme una cancelación. La política propuesta es pedir que los cambios se comuniquen con al menos dos horas de anticipación. Hay 15 minutos de tolerancia para llegadas tardías; después, el encargado puede marcar la reserva como «No presentado» y liberar la mesa según la situación.

Las reservas que llegan por teléfono, WhatsApp, Instagram o presencialmente también deben registrarse desde el panel. Cada registro indicará su canal de origen para que no existan agendas separadas.

## 4. Mesas durante el servicio

El personal debe poder consultar el estado de cada mesa:

- **Libre:** disponible y no comprometida para otra reserva.
- **Reservada:** asignada a una reserva futura.
- **Ocupada:** clientes sentados.
- **Pendiente de preparación:** los clientes se retiraron y falta limpiar o preparar.
- **Fuera de servicio:** bloqueada por mantenimiento u otro motivo.

La recepcionista registra la llegada y el momento en que los clientes se sientan. Al retirarse, la mesa pasa a pendiente de preparación y vuelve a estar libre cuando esté lista. El encargado también puede bloquear mesas, cambiar su ambiente o capacidad, registrar visitas sin reserva y unir mesas autorizadas.

## 5. Menú digital

La web tendrá un menú dividido en **Entradas, Platos principales, Pastas y risottos, Postres y Bebidas**. Algunos ejemplos son empanadas de charque, carpaccio de trucha, lomo de llama, risotto de quinua, cheesecake de tumbo y limonadas.

Cada platillo tendrá **fotografía propia, nombre, descripción breve, precio en bolivianos, categoría y disponibilidad**. El administrador podrá crear, editar, ocultar o eliminar platos y categorías, cambiar precios, reemplazar fotos y ordenar cómo aparecen.

La disponibilidad se podrá cambiar cada día con estados sencillos: **Disponible**, **Agotado por hoy** y **No disponible temporalmente**. También se podrán destacar platos especiales. Si un plato se agota, debe dejar de mostrarse como disponible en la web; no se elimina del menú y podrá volver a habilitarse después.

## 6. Página web pública

El dueño quiere una **landing page de una sola página**, elegante, moderna y muy rápida. Sus dos acciones principales serán **«Hacer una reserva»** y **«Ver menú»**. La página incluirá:

1. Portada con nombre, fotografía y botones principales.
2. Presentación breve del restaurante.
3. Platos destacados.
4. Menú completo con fotos, precios y disponibilidad.
5. Sección o formulario de reservas conectado a la disponibilidad real.
6. Fotografías del salón y la terraza.
7. Dirección, horarios, mapa y contacto.

Debe ser **mobile first**: fácil de usar desde el celular, con botones cómodos y un formulario corto. La web debe mostrar rápidamente nombres, precios y disponibilidad del menú, sin obligar al cliente a esperar a que carguen todas las fotos. Las imágenes deben estar optimizadas y cargarse a medida que el visitante avanza por la página. Se deben evitar videos de fondo, animaciones pesadas y elementos innecesarios que ralenticen la carga.

En la landing habrá un enlace discreto **«Admin»** que lleva al inicio de sesión del panel privado. No habrá registro público de administradores.

## 7. Panel privado y sus dos perfiles

El panel se utilizará para administrar reservas, mesas, clientes y menú. Habrá solamente **dos perfiles de acceso**:

### Administrador general

Es el dueño o encargado principal. Tiene acceso a toda la administración y puede:

- Crear, editar, desactivar y eliminar registros generales.
- Gestionar reservas, mesas, menú, categorías y clientes.
- Modificar horarios, políticas y datos del restaurante.
- Crear, editar y desactivar cuentas de otros administradores, asignándoles uno de los dos perfiles disponibles.
- Consultar el resumen y los reportes básicos.

### Administrador de menú y reservas

Tiene permisos únicamente para:

- Crear y modificar platos, fotos, categorías, precios y disponibilidad.
- Consultar, crear, editar, confirmar y cancelar reservas.
- Revisar la disponibilidad de mesas y actualizar su estado durante el servicio.
- Consultar los datos del cliente necesarios para atender una reserva.

No puede administrar cuentas de administradores, cambiar permisos ni modificar la configuración general del negocio.

### Resumen del panel

Al ingresar, se muestran las reservas del día, próximas reservas, solicitudes pendientes, cancelaciones y estado de las mesas. Debe existir una vista de calendario y otra de lista, con filtros por fecha, horario y estado. No hace falta crear muchos módulos: el panel debe ser claro y centrarse en las tareas que el restaurante realiza todos los días.

## 8. Datos de clientes

Cada reserva debe quedar asociada a un registro de cliente. Se guardarán nombre, celular, correo si lo proporciona, fecha de registro e historial de reservas. Para evitar duplicados, se debe comprobar si el teléfono ya pertenece a un cliente antes de crear otro registro.

El administrador general puede crear, buscar, editar, desactivar o eliminar registros de clientes y consultar su historial. El administrador de menú y reservas solo necesita ver los datos relevantes para gestionar una reserva. No se exigirá que el cliente cree una cuenta ni que recuerde una contraseña para reservar.

Se deben guardar únicamente los datos necesarios para atender las reservas y proteger el acceso a esa información. Las observaciones deben limitarse a cuestiones útiles para la visita, como celebraciones o preferencias de ubicación.

## 9. WhatsApp sin gastos iniciales

El restaurante utiliza WhatsApp como canal habitual. Para comenzar sin pagar una API ni servicios externos, la web tendrá botones que abran un chat de WhatsApp con el número del restaurante y un mensaje preparado. Por ejemplo, después de reservar, el cliente podrá abrir WhatsApp con su código, fecha, hora y cantidad de personas para enviar la información al local.

El panel también podrá ofrecer un acceso directo para que el encargado contacte al cliente desde su número registrado. Esta opción **no envía mensajes automáticamente**: abre WhatsApp y la persona decide enviarlos. La automatización oficial de mensajes se deja para una etapa futura, porque puede implicar requisitos y costos. La prioridad inicial es registrar correctamente la reserva, no pagar por automatizaciones.

## 10. Reportes básicos y resultado esperado

El gerente podrá consultar reservas por día o período, cantidad de clientes, horarios y días de mayor demanda, cancelaciones, ausencias y canal por el que llegaron las reservas. No necesita un sistema complejo de estadísticas ni gestión de ventas.

**Casa Umbral busca una solución sencilla y confiable:** una página atractiva que cargue rápido en celulares, un menú visual que siempre muestre la disponibilidad correcta y, sobre todo, un sistema que permita saber qué mesas están libres, reservadas u ocupadas. Todas las reservas —web, WhatsApp, llamadas o presenciales— deben quedar en un solo lugar, junto con los datos básicos y el historial de los clientes.

**Fuera del alcance:** pedidos, cocina, delivery, inventario de ingredientes, facturación, pagos en línea y aplicación móvil. El proyecto se concentra en la web pública, las reservas, las mesas, el menú y los clientes.
