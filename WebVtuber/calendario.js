"use strict";

/* ============================================================
   CALENDARIO SEMANAL
   La semana empieza en lunes. Se puede navegar hacia atrás
   para ver semanas anteriores (hasta la semana actual).
   Los directos se editan en directos.js.
   ============================================================ */

const NOMBRES_DIAS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];

// Claves de los días en el mismo orden que Date.getDay(): 0 = domingo.
const CLAVES_DIAS = ["domingo", "lunes", "martes", "miercoles", "jueves", "viernes", "sabado"];

// Horario que se usa si directos.js no está cargado o no tiene datos.
const HORARIO_POR_DEFECTO = [
  { dia: "martes", hora: "17:00", titulo: "Jugando a SIGNALIS" },
  { dia: "miercoles", hora: "17:00", titulo: "Dibujando" },
];

const DATOS_CALENDARIO = window.CALENDARIO || {};

function normalizarTexto(texto) {
  return String(texto || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function normalizarHora(hora) {
  const coincidencia = String(hora || "").trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!coincidencia) return "";

  const horas = Number(coincidencia[1]);
  const minutos = Number(coincidencia[2]);
  if (horas > 23 || minutos > 59) return "";

  return `${String(horas).padStart(2, "0")}:${coincidencia[2]}`;
}

function minutosDeHora(hora) {
  const [horas, minutos] = hora.split(":").map(Number);
  return horas * 60 + minutos;
}

function normalizarEvento(evento) {
  if (!evento) return null;

  const hora = normalizarHora(evento.hora);
  const titulo = String(evento.titulo || "").trim();
  if (!hora || !titulo) return null;

  return { hora, titulo };
}

function ordenarEventos(eventos) {
  return eventos.sort((a, b) => minutosDeHora(a.hora) - minutosDeHora(b.hora));
}

function normalizarHorario(horario) {
  const resultado = {};
  CLAVES_DIAS.forEach((dia) => {
    resultado[dia] = [];
  });

  // Formato nuevo: una lista plana de directos con su día.
  if (Array.isArray(horario)) {
    horario.forEach((evento) => {
      const dia = normalizarTexto(evento && evento.dia);
      const limpio = normalizarEvento(evento);

      if (!CLAVES_DIAS.includes(dia) || !limpio) {
        console.warn(
          "[Calendario] Directo semanal ignorado (revisa el día, la hora y el título):",
          evento
        );
        return;
      }

      resultado[dia].push(limpio);
    });
  } else {
    // Formato anterior: un objeto con una lista de eventos por día.
    Object.entries(horario || {}).forEach(([dia, eventos]) => {
      const clave = normalizarTexto(dia);
      if (!CLAVES_DIAS.includes(clave) || !Array.isArray(eventos)) {
        console.warn(`[Calendario] Día no válido en directos.js: "${dia}"`);
        return;
      }

      resultado[clave] = ordenarEventos(eventos.map(normalizarEvento).filter(Boolean));
    });
  }

  Object.values(resultado).forEach((eventos) => ordenarEventos(eventos));
  return resultado;
}

function claveDeFecha(fecha) {
  const coincidencia = String(fecha || "").trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (!coincidencia) return "";

  const anio = Number(coincidencia[1]);
  const mes = Number(coincidencia[2]);
  const dia = Number(coincidencia[3]);
  const prueba = new Date(anio, mes - 1, dia, 12);

  if (prueba.getFullYear() !== anio || prueba.getMonth() !== mes - 1 || prueba.getDate() !== dia) {
    return "";
  }

  return `${anio}-${String(mes).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
}

function claveDeFechaLocal(fecha) {
  return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}-${String(
    fecha.getDate()
  ).padStart(2, "0")}`;
}

function agruparDirectosPuntuales(directos) {
  const resultado = {};

  (Array.isArray(directos) ? directos : []).forEach((directo) => {
    const clave = claveDeFecha(directo && directo.fecha);
    const evento = normalizarEvento(directo);

    if (!clave || !evento) {
      console.warn("[Calendario] Directo puntual ignorado (revisa la fecha y la hora):", directo);
      return;
    }

    if (!resultado[clave]) resultado[clave] = [];
    resultado[clave].push(evento);
  });

  Object.values(resultado).forEach((eventos) => ordenarEventos(eventos));
  return resultado;
}

function combinarEventos(semanales, puntuales) {
  const porHora = new Map();

  semanales.forEach((evento) => porHora.set(evento.hora, evento));
  puntuales.forEach((evento) => porHora.set(evento.hora, evento));

  return ordenarEventos([...porHora.values()]);
}

const HORARIO = normalizarHorario(
  DATOS_CALENDARIO.horarioSemanal || HORARIO_POR_DEFECTO
);
const DIRECTOS_PUNTUALES = agruparDirectosPuntuales(DATOS_CALENDARIO.directos);
const DIAS_SIN_DIRECTO = new Set(
  (Array.isArray(DATOS_CALENDARIO.sinDirecto) ? DATOS_CALENDARIO.sinDirecto : [])
    .map(claveDeFecha)
    .filter(Boolean)
);

// Nota editable desde directos.js.
const notaHorario = document.querySelector(".nota-horario");
if (notaHorario && typeof DATOS_CALENDARIO.notaHorario === "string") {
  notaHorario.textContent = DATOS_CALENDARIO.notaHorario;
  notaHorario.hidden = DATOS_CALENDARIO.notaHorario.trim() === "";
}

const contenedorDias = document.querySelector("#calendario-dias");
const etiquetaSemana = document.querySelector("#semana-actual");
const botonSemanaAnterior = document.querySelector("#semana-anterior");
const botonSemanaSiguiente = document.querySelector("#semana-siguiente");

// 0 = semana actual, -1 = semana anterior, -2 = hace dos semanas...
let desplazamientoSemana = 0;

// Devuelve el lunes de la semana a la que pertenece una fecha.
function inicioDeLaSemana(fecha) {
  const copia = new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate(), 12);
  const diasDesdeLunes = (copia.getDay() + 6) % 7;
  copia.setDate(copia.getDate() - diasDesdeLunes);
  return copia;
}

// Crea una fecha nueva sin modificar la original.
function sumarDias(fecha, dias) {
  const copia = new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate(), 12);
  copia.setDate(copia.getDate() + dias);
  return copia;
}

function mismoDia(fechaA, fechaB) {
  return (
    fechaA.getFullYear() === fechaB.getFullYear() &&
    fechaA.getMonth() === fechaB.getMonth() &&
    fechaA.getDate() === fechaB.getDate()
  );
}

// Ejemplo: "Del 8 al 14 de diciembre de 2026".
function textoDeLaSemana(inicio, fin) {
  const mesFin = fin.toLocaleDateString("es-ES", { month: "long" });
  const anioFin = fin.getFullYear();

  const mismoMes =
    inicio.getMonth() === fin.getMonth() && inicio.getFullYear() === fin.getFullYear();

  if (mismoMes) {
    return `Del ${inicio.getDate()} al ${fin.getDate()} de ${mesFin} de ${anioFin}`;
  }

  const mesInicio = inicio.toLocaleDateString("es-ES", { month: "long" });
  return `Del ${inicio.getDate()} de ${mesInicio} al ${fin.getDate()} de ${mesFin} de ${anioFin}`;
}

// Genera el HTML de los directos de un día.
function escaparHTML(texto) {
  const caracteres = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };

  return String(texto).replace(/[&<>"']/g, (caracter) => caracteres[caracter]);
}

function crearEventosHTML(eventos) {
  if (!eventos || eventos.length === 0) {
    return '<p class="dia-vacio">Sin directo</p>';
  }

  return eventos
    .map(
      (evento) => `
        <div class="evento">
          <span class="evento-hora">${escaparHTML(evento.hora)}</span>
          <span class="evento-titulo">${escaparHTML(evento.titulo)}</span>
        </div>
      `
    )
    .join("");
}

// Dibuja la semana elegida dentro del calendario.
function pintarCalendario() {
  const hoy = new Date();
  const inicio = sumarDias(inicioDeLaSemana(hoy), desplazamientoSemana * 7);
  const fin = sumarDias(inicio, 6);

  contenedorDias.innerHTML = NOMBRES_DIAS.map((nombre, indice) => {
    const fecha = sumarDias(inicio, indice);
    const esHoy = mismoDia(fecha, hoy);
    const clave = claveDeFechaLocal(fecha);
    const eventosSemanales = DIAS_SIN_DIRECTO.has(clave)
      ? []
      : HORARIO[CLAVES_DIAS[fecha.getDay()]] || [];
    const eventos = combinarEventos(eventosSemanales, DIRECTOS_PUNTUALES[clave] || []);

    return `
      <article class="dia${esHoy ? " dia-hoy" : ""}">
        <div class="dia-cabecera">
          <span class="dia-nombre">${nombre}</span>
          <span class="dia-fecha">${fecha.getDate()}</span>
        </div>
        ${esHoy ? '<span class="dia-hoy-etiqueta">Hoy</span>' : ""}
        <div class="dia-eventos">${crearEventosHTML(eventos)}</div>
      </article>
    `;
  }).join("");

  etiquetaSemana.textContent = textoDeLaSemana(inicio, fin);

  // No se puede navegar más allá de la semana actual.
  botonSemanaSiguiente.disabled = desplazamientoSemana >= 0;

  // Vuelve al inicio de la semana y, si es la actual, centra el día de hoy.
  const contenedor = contenedorDias.parentElement;
  contenedor.scrollLeft = 0;

  // En la semana actual, centra el día de hoy (útil en el móvil).
  if (desplazamientoSemana === 0) {
    const tarjetaHoy = contenedorDias.querySelector(".dia-hoy");

    if (tarjetaHoy) {
      const cajaContenedor = contenedor.getBoundingClientRect();
      const cajaHoy = tarjetaHoy.getBoundingClientRect();
      const distancia = cajaHoy.left - cajaContenedor.left;
      contenedor.scrollLeft += distancia - (cajaContenedor.width - cajaHoy.width) / 2;
    }
  }
}

botonSemanaAnterior.addEventListener("click", () => {
  desplazamientoSemana -= 1;
  pintarCalendario();
});

botonSemanaSiguiente.addEventListener("click", () => {
  if (desplazamientoSemana < 0) {
    desplazamientoSemana += 1;
    pintarCalendario();
  }
});

pintarCalendario();
