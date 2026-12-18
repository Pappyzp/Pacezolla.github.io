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

   La página muestra la semana actual y las semanas anteriores.
   Un directo de una semana futura aparecerá cuando llegue esa semana.

   Si algo está mal escrito, ese directo se ignora y el resto del
   calendario sigue funcionando.
   ============================================================ */

window.CALENDARIO = {
  horarioSemanal: [

  ],

  directos: [
    { fecha: "2026-12-11", hora: "18:00", titulo: "Directo de BUG FABLES: The Everlasting Saplin" },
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

  notaHorario: "México 10:00 · Perú 11:00 · Chile y Argentina 13:00"
};
