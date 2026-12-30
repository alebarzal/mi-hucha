// Novedades de cada versión: se enseñan la primera vez que se abre la app tras actualizar.
// La primera entrada es la versión actual; añade una nueva arriba en cada versión.
export const CHANGELOG = [
  {
    v: '1.36',
    date: '2026-12-30',
    items: [
      ['receipt', 'Previsión de la renta más ajustada', 'Ya cuenta la deducción para sueldos bajos, que sube en 2027, y la verás en el detalle. La previsión del año que viene usa el bruto de tu última nómina de mes completo, en vez de la media de todas.'],
    ],
  },
  {
    v: '1.35',
    date: '2026-12-30',
    items: [
      ['briefcase', 'Lee las nóminas del modelo oficial', 'Además de las de Adecco, la app ya entiende el recibo de salarios que usan la mayoría de empresas y gestorías: rellena la empresa, las fechas, el bruto, la Seguridad Social, el IRPF y el neto, con el detalle de cada concepto. Esas nóminas traen los días y no las horas, así que las horas las pones tú si quieres ver el neto por hora.'],
    ],
  },
  {
    v: '1.34',
    date: '2026-12-26',
    items: [
      ['piggy', 'Tu gasto real, descontando los bizums', 'En Gastos, lo que te entra aparte de la nómina (bizums, devoluciones…) se resta de lo pagado. Si pagas 1.700 € y te entran 600 €, verás 1.100 € gastados. Las categorías siguen mostrando lo que pagaste en cada una.'],
    ],
  },  {
    v: '1.33',
    date: '2026-12-15',
    items: [
      ['bell', 'Recupera un gasto que borraste', 'Si borras un gasto que vino de un aviso del banco y luego lo quieres otra vez, ve a Ajustes → Avisos del banco: su aviso tendrá el botón «Añadir a gastos». Con «Ver los avisos con importe» tienes todos los de los últimos 60 días, no solo los últimos.'],
      ['bell', 'Comercio mejor leído', 'Avisos como «compra por BIZUM en AMAZON de 29.99 EUR» ya salen como «Amazon» y no como «Amazon de 29».'],
    ],
  },  {
    v: '1.32',
    date: '2026-12-08',
    items: [
      ['bell', 'La publicidad ya no cuenta como gasto', 'Los avisos de promociones (como «Prime a 2,99 €/mes» de Samsung Wallet) se ignoran. Si alguno ya se había apuntado como gasto, se quita solo al abrir la app.'],
    ],
  },  {
    v: '1.31',
    date: '2026-12-08',
    items: [
      ['piggy', 'Lo que ahorras de cada nómina, en Gastos', 'Debajo de la gráfica de cada periodo verás la nómina, lo gastado y lo ahorrado, con el porcentaje de la nómina que te queda.'],
      ['bell', 'Avisos del banco mejor leídos', 'Los avisos con la moneda delante («DIA SALAMANCA 46007 EUR 44.81») ya no confunden el código postal con el importe. El apunte que se leyó mal se corrige solo al abrir la app, sin perder la categoría ni la retención.'],
    ],
  },  {
    v: '1.30',
    date: '2026-12-08',
    items: [
      ['flame', 'Conectar con Pellet Control, más fácil', 'El código de 6 cifras no basta para conectar. En Pellet Control 1.18 pulsa Hogar → «Copiar para Mi Hucha» y pega lo copiado en Ajustes → Pellet Control. Si pegas el código corto, Mi Hucha te lo recuerda.'],
    ],
  },  {
    v: '1.29',
    date: '2026-12-08',
    items: [
      ['flame', 'Pellets desde Pellet Control', 'Nueva categoría Pellets. En Ajustes → Pellet Control pega la invitación del hogar (en Pellet Control: Hogar → «Copiar para Mi Hucha») y Mi Hucha leerá tus compras de pellet. Por cada compra te pregunta en qué gasto del banco iba: esa parte sale como Pellets y deja de contar en Supermercado.'],
      ['edit', 'Partir un gasto', 'Desde cualquier gasto, «Apartar una parte» lleva un trozo a otra categoría (un regalo dentro de la compra del súper, por ejemplo). Cuenta en su categoría, en sus topes y en el desglose.'],
    ],
  },  {
    v: '1.28',
    date: '2026-12-08',
    items: [
      ['briefcase', 'Juntar dos cobros en una nómina', 'Si cobraste el mes en dos veces (por ejemplo, al cambiar de trabajo), toca una de las dos en Nóminas y elige «Juntar con otra nómina». Cuentan como una sola: la suma de las dos, desde el día del primer cobro. Puedes separarlas cuando quieras.'],
      ['receipt', 'Renta con dos cobros en el mes', 'La previsión de la renta suma todos los cobros de nómina de un mes, no solo el primero.'],
    ],
  },  {
    v: '1.27',
    date: '2026-12-08',
    items: [
      ['briefcase', 'Nóminas sin subir nada', 'Cuando el banco avisa de un ingreso de 300 € o más que no es un Bizum, cuenta como nómina al momento: sale en Nóminas y empieza un periodo nuevo, también si cobras dos en el mismo mes. Los ingresos así que ya tenías han pasado a nómina. Si alguno no lo era, cámbiale la categoría.'],
    ],
  },  {
    v: '1.26',
    date: '2026-12-04',
    items: [
      ['bell', 'Retenciones cobradas al momento', 'Cuando el banco avisa del cobro de una retención («Tu saldo ha cambiado» o «Has hecho un pago con tarjeta» con el mismo importe días después), sale de Retenciones y pasa al saldo real, sin apuntarse dos veces. Te lo dice con un aviso.'],
    ],
  },  {
    v: '1.25',
    date: '2026-12-04',
    items: [
      ['edit', 'Cada retención, la suya', 'Las retenciones que entraban juntas desde una captura podían compartir identificador: al cambiar la categoría de una se cambiaba otra. Ya no pasa, y la categoría que se coló se ha devuelto a su sitio.'],
    ],
  },  {
    v: '1.24',
    date: '2026-12-04',
    items: [
      ['check', 'Confirmar la captura antes de guardar', 'Al importar la captura de Retenciones ves lo que se ha leído, si cuadra con el total y qué va a cambiar. No se guarda nada hasta que pulsas «Confirmar».'],
      ['layout', 'Sin desplazamiento lateral', 'La pantalla ya no se mueve hacia los lados: el botón de Retenciones de Movimientos es ahora un icono.'],
    ],
  },  {
    v: '1.23',
    date: '2026-12-04',
    items: [
      ['download', 'Importar la captura de Retenciones', 'Haz una captura de «Retenciones» en la app del banco e impórtala (o compártela con Mi Hucha): lee cada pago, su día y su consolidación, y deja las retenciones igual que en el banco. Si la suma cuadra con el total, las que ya no salen se dan por consolidadas.'],
    ],
  },  {
    v: '1.22',
    date: '2026-12-04',
    items: [
      ['download', 'Actualizar sin bucles', 'La app descarga siempre el archivo exacto de la versión nueva y comprueba que es más nueva antes de abrir el instalador. Si GitHub aún da la anterior, te lo dice en vez de reinstalarla.'],
    ],
  },  {
    v: '1.21',
    date: '2026-12-04',
    items: [
      ['bell', 'Retención o pago directo, solo', 'La app lo sabe por el aviso del banco: «Retención en tu tarjeta» va a Retenciones; «Has hecho un pago con tarjeta» y «Tu saldo ha cambiado» van directos al saldo real. Cuando se consolida una retención, sale de Retenciones sola.'],
      ['check', 'Revisa si está al día', 'Al abrir la app repasa los avisos del banco que siguen en la barra de notificaciones y los que leyó antes, y recupera los que faltaban. También desde Ajustes → «Revisar avisos ahora».'],
    ],
  },
  {
    v: '1.20',
    date: '2026-12-04',
    items: [
      ['card', 'Saldo como en el banco', 'Inicio muestra el saldo disponible y, debajo, el saldo real y las retenciones. Disponible = real − retenciones, igual que en la app del Santander.'],
      ['lock', 'Cada pago retenido resta al momento', 'En cuanto llega el aviso de un pago con tarjeta, se suma a las retenciones y baja el saldo disponible; al consolidarse pasa al saldo real.'],
    ],
  },
  {
    v: '1.19',
    date: '2026-12-04',
    items: [
      ['lock', 'Retenciones como en el banco', 'Los pagos con tarjeta quedan retenidos hasta su consolidación, 8 días después de la compra. Toca el importe retenido en Inicio para ver el total, cada pago agrupado por día y su fecha de consolidación.'],
      ['plus', 'Añadir y ajustar retenciones', 'Apunta a mano las que veas en la app del banco, cambia su fecha de consolidación o márcalas como consolidadas. Al importar el extracto se sustituyen por el movimiento real.'],
    ],
  },
  {
    v: '1.18',
    date: '2026-11-29',
    items: [
      ['arrow-in', 'Gastos pagados con dinero que te dieron', 'Al marcar un gasto como «no contar en el mes», elige el bizum o ingreso que lo pagó: esa parte no cuenta ni como gasto ni como ingreso, y el resto del gasto sí.'],
      ['edit', 'Dejar fuera solo una parte', 'Escribe cuánto de un gasto no cuenta en el mes; lo demás sigue sumando a lo gastado y a los topes.'],
    ],
  },
  {
    v: '1.17',
    date: '2026-11-29',
    items: [
      ['tag', 'Categorías propias', 'Crea las tuyas con nombre, icono y color: desde Ajustes o al cambiar la categoría de un gasto. Funcionan con topes y palabras clave.'],
      ['calendar', 'Gastos que no cuentan en el mes', 'Marca un pago puntual (un regalo, algo que te pagaron) para que no sume a lo gastado ni a los topes. Sigue restando del saldo.'],
    ],
  },
  {
    v: '1.16',
    date: '2026-11-14',
    items: [
      ['layout', 'Iconos propios en toda la app', 'Categorías, objetivos, tarjetas y avisos usan ahora un juego de iconos de línea a juego, en lugar de emojis.'],
      ['target', 'Nuevos iconos para objetivos', 'Elige entre doce iconos; los objetivos que ya tenías conservan el suyo.'],
    ],
  },
  {
    v: '1.15',
    date: '2026-11-14',
    items: [
      ['download', 'Nueva pantalla de descarga', 'Anillo de progreso animado con porcentaje, tamaño y tiempo restante, y una marca de verificación al terminar.'],
      ['layout', 'Personalizar más fluido', 'Al soltar una fila ya no parpadea la pantalla.'],
      ['news', 'Novedades con iconos propios', 'Iconos de línea en lugar de emojis.'],
    ],
  },
  {
    v: '1.14',
    date: '2026-11-14',
    items: [
      ['layout', 'Personaliza la barra y el Inicio', 'Ordena las pestañas y las tarjetas de Inicio arrastrándolas, y oculta las que no uses. En Ajustes, o manteniendo pulsada la barra de abajo.'],
      ['target', 'Objetivos en Inicio', 'Nueva tarjeta opcional con el progreso de tus objetivos de ahorro.'],
      ['more', 'Botón «Más»', 'Las pestañas que ocultes siguen a mano desde «Más».'],
    ],
  },
  {
    v: '1.13',
    date: '2026-11-14',
    items: [
      ['download', 'Aviso de actualización al entrar', 'Si hay una versión nueva, la app te lo dice nada más abrirla y la instalas con un toque.'],
    ],
  },
  {
    v: '1.12',
    date: '2026-11-14',
    items: [
      ['news', 'Novedades al actualizar', 'La primera vez que abres una versión nueva verás lo que ha cambiado. También están en Ajustes → Novedades.'],
      ['lock', 'Pantalla de bloqueo renovada', 'Botón de huella, candado y tecla de borrar con iconos propios en lugar de emojis.'],
    ],
  },
  {
    v: '1.11',
    date: '2026-11-13',
    items: [
      ['undo', 'Deshacer', 'Al borrar un apunte, objetivo, nómina o viaje, o al cambiar una categoría, tienes unos segundos para deshacerlo.'],
      ['edit', 'Editar apuntes y avisos', 'Corrige importe, concepto, fecha y categoría de lo que apuntas a mano o llega por aviso del banco.'],
      ['bolt', 'Apunte rápido con sugerencias', 'Tus conceptos habituales aparecen arriba: un toque y está relleno.'],
      ['eye', 'Ocultar importes', 'El ojo de Inicio difumina todas las cantidades.'],
      ['theme', 'Tema claro u oscuro', 'En Ajustes → Aspecto, o automático según el móvil.'],
      ['search', 'Buscador mejorado', 'Ignora tildes y busca también por importe y por ciudad.'],
      ['save', 'Avisos útiles en Inicio', 'Te avisa de las versiones nuevas y de cuándo toca hacer copia de seguridad.'],
    ],
  },
  {
    v: '1.10',
    date: '2026-11-13',
    items: [
      ['paw', 'Categoría Mascota', 'Con reglas para Zooplus, Tiendanimal, Kiwoko, veterinarias y protectoras, y tope mensual con avisos.'],
      ['tag', 'Palabras clave propias', 'Decide a qué categoría va cada comercio desde Ajustes.'],
      ['calendar', 'Objetivos con fecha', 'Te dice cuánto apartar al mes para llegar a tiempo.'],
      ['download', 'Actualizar desde la app', 'Descarga e instala la última versión con barra de progreso.'],
    ],
  },
  {
    v: '1.9',
    items: [['pin', 'Wallet y ubicación', 'Lee los avisos de Google Wallet con el comercio y, si quieres, guarda dónde estabas al pagar.']],
  },
  {
    v: '1.8',
    items: [['card', 'Avisos de tarjeta', 'Lectura correcta de los pagos con tarjeta y fusión de avisos repetidos.']],
  },
  {
    v: '1.7',
    items: [['chart', 'Pestaña Gastos y gesto atrás', 'Desglose por categoría, y el gesto atrás cierra menús en vez de salir.']],
  },
  {
    v: '1.0',
    items: [['piggy', 'Primera versión', 'Extractos y nóminas en PDF, ahorro, viajes, avisos del banco, topes, previsión de la renta y bloqueo.']],
  },
];
