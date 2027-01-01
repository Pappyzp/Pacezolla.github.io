/* ============================================================
   CALENDARIO DE DIRECTOS — EDITA SOLO ESTE ARCHIVO
   ============================================================

   No hace falta tocar los archivos .js de la página. Cambia los
   datos de abajo, guarda y recarga la página.

   1) HORARIO SEMANAL
      Una línea por cada directo que se repite todas las semanas.
      Escribe el día sin tilde: lunes, martes, miercoles, jueves,
      viernes, sabado o domingo.

         { dia: "martes", hora: "17:00", titulo: "Jugando a SIGNALIS" },
         { dia: "miercoles", hora: "17:00", titulo: "Dibujando" },

      Si un día tiene varios directos, pon varias líneas con el
      mismo día. Si no hay directos semanales, deja el corchete
      de apertura y cierre así: []

   2) DIRECTOS PUNTUALES
      Una línea por cada directo de una fecha concreta.
      Se suman al horario semanal. Si coincide la misma hora, el
      puntual cambia el título del semanal solo ese día.

         { fecha: "2026-12-24", hora: "18:00", titulo: "Especial Nochebuena" },

      Formato de fecha: "AAAA-MM-DD" (año-mes-día).

   3) DÍAS SIN DIRECTO
      Para cancelar el horario semanal en una fecha concreta:

         "2026-12-25",

      Los directos puntuales de esa fecha sí se siguen mostrando.

   4) NOTA DE HORARIOS
      Es el texto que aparece debajo del calendario.
      Déjalo como "" si no quieres que se muestre.

   La sección Directos tiene tres vistas: Agenda, Semana y Mes.
   - Agenda: muestra los próximos directos y, debajo, los 5
     directos anteriores más recientes.
   - Semana: muestra la semana actual y permite retroceder a las
     anteriores. Un directo de una semana futura aparecerá cuando
     llegue esa semana.
   - Mes: calendario mensual; los directos semanales se repiten en
     cada semana y los puntuales caen solo en su fecha.
   El tipo (Directo, Especial o Colaboración) se deduce del título:
   las palabras "especial", "halloween", "nochebuena", "navidad",
   "aniversario", "extensible" o "evento" lo marcan como Especial;
   "colab", "collab", "invitad" o "invitada", como Colaboración.

   EN DIRECTO
   Al abrir la sección Directos se comprueba si el canal de Twitch
   está emitiendo. Si está en directo, la vista previa se convierte
   en el reproductor real (silenciado; el sonido se activa desde el
   propio reproductor). Si está apagado o no hay conexión, se queda
   la vista previa decorativa de siempre. Solo funciona al abrir la
   web desde un dominio (GitHub Pages o localhost), no con file://.

   Si algo está mal escrito, ese directo se ignora y el resto del
   calendario sigue funcionando.
   ============================================================ */

window.CALENDARIO = {
  horarioSemanal: [

  ],

  directos: [
    { fecha: "2027-01-08", hora: "18:00", titulo: "Directo de BUG FABLES: The Everlasting Sapling" },
    { fecha: "2027-01-06", hora: "18:00", titulo: "Miércoles de dibujo" },
    { fecha: "2027-01-04", hora: "18:00", titulo: "Directo de The Legend of Zelda Ocarina of Time" },
    { fecha: "2027-01-03", hora: "18:00", titulo: "Domingo de Tomodachi Life" },
    { fecha: "2027-01-02", hora: "18:00", titulo: "Directo de BUG FABLES: The Everlasting Sapling" },
    { fecha: "2027-01-01", hora: "18:00", titulo: "Directo de The Floor Above" },
    { fecha: "2026-12-30", hora: "18:00", titulo: "Directo hablando" },
    { fecha: "2026-12-29", hora: "18:00", titulo: "Directo de BUG FABLES: The Everlasting Sapling" },
    { fecha: "2026-12-25", hora: "18:00", titulo: "EXTENSIBLE DE NAVIDAD" },
    { fecha: "2026-12-21", hora: "18:00", titulo: "Directo de The Legend of Zelda Ocarina of Time" },
    { fecha: "2026-12-11", hora: "18:00", titulo: "Directo de BUG FABLES: The Everlasting Sapling" },
    { fecha: "2026-12-10", hora: "18:00", titulo: "Directo de Drunken Goddess Reflux" },
    { fecha: "2026-12-01", hora: "17:00", titulo: "EXTENSIBLE DE 1 DÍA" },
    { fecha: "2026-11-31", hora: "18:00", titulo: "Directo de Buckshot Roulette + Fortnite" },
    { fecha: "2026-11-29", hora: "18:00", titulo: "Directo de Signalis" },
    { fecha: "2026-11-12", hora: "18:00", titulo: "Dibujando" },
    { fecha: "2026-11-10", hora: "18:00", titulo: "Directo de Signalis" },
    { fecha: "2026-11-08", hora: "18:00", titulo: "Directo de Tomodachi Life" },
    { fecha: "2026-11-01", hora: "18:00", titulo: "ESPECIAL HALLOWEEN" },
  ],

  sinDirecto: [

  ],

  notaHorario: "México 10:00 · Perú 11:00 · Chile y Argentina 14:00",

  // EN DIRECTO
  // La vista previa de la sección Directos comprueba si el canal está
  // emitiendo y, si es así, muestra ahí mismo el reproductor de Twitch.
  //   canal:  nombre del canal de Twitch (sin la URL).
  //   activo: null = automático, true = mostrar siempre, false = nunca.
  enDirecto: {
    canal: "pacezolla",
    activo: null
  }
};
