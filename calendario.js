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

// Devuelve los directos de una fecha concreta: el horario semanal (salvo
// que ese día esté marcado en sinDirecto) más los directos puntuales.
function eventosDeFecha(clave, fecha) {
  const dia = fecha || fechaDeClave(clave);
  const eventosSemanales = DIAS_SIN_DIRECTO.has(clave)
    ? []
    : HORARIO[CLAVES_DIAS[dia.getDay()]] || [];
  return combinarEventos(eventosSemanales, DIRECTOS_PUNTUALES[clave] || []);
}

function fechaDeClave(clave) {
  const [anio, mes, dia] = clave.split("-").map(Number);
  return new Date(anio, mes - 1, dia, 12);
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
    const eventos = eventosDeFecha(clave, fecha);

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

/* ============================================================
   VISTAS DE DIRECTOS: AGENDA, SEMANA Y MES
   Las tres vistas salen de los mismos datos de directos.js.
   ============================================================ */

const TIPOS_DIRECTO = {
  directo: { etiqueta: "Directo", icono: "🎮" },
  especial: { etiqueta: "Especial", icono: "✨" },
  colaboracion: { etiqueta: "Colaboración", icono: "🤝" },
  dibujando: { etiqueta: "Dibujando", icono: "🖌️" },
};

// Reconoce el tipo de directo por las palabras del título.
function tipoDeDirecto(titulo) {
  const texto = normalizarTexto(titulo);

  if (/(colab|collab|invitad|invitada)/.test(texto)) return "colaboracion";
  if (/(dibujando|modelado|3D)/.test(texto)) return "dibujando";
  if (/(especial|halloween|nochebuena|navidad|aniversario|extensible|evento)/.test(texto)) {
    return "especial";
  }
  return "directo";
}

function capitalizar(texto) {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function fechaLarga(fecha, opciones) {
  return capitalizar(fecha.toLocaleDateString("es-ES", opciones));
}

/* ---------- Agenda ---------- */

const LIMITE_DIRECTOS_ANTERIORES = 5;
const listaAgenda = document.querySelector("#agenda-lista");

function tarjetaAgenda(clave, evento) {
  const fecha = fechaDeClave(clave);
  const tipo = tipoDeDirecto(evento.titulo);
  const datos = TIPOS_DIRECTO[tipo];
  const diaSemana = fecha
    .toLocaleDateString("es-ES", { weekday: "short" })
    .replace(".", "")
    .toUpperCase();
  const mes = fecha
    .toLocaleDateString("es-ES", { month: "short" })
    .replace(".", "")
    .toUpperCase();

  return `
    <article class="agenda-tarjeta agenda-tarjeta--${tipo}">
      <div class="agenda-fecha">
        <span class="agenda-dia-semana">${escaparHTML(diaSemana)}</span>
        <strong class="agenda-dia">${fecha.getDate()}</strong>
        <span class="agenda-mes">${escaparHTML(mes)}</span>
      </div>
      <div class="agenda-portada" aria-hidden="true"><span>${datos.icono}</span></div>
      <div class="agenda-info">
        <h3>${escaparHTML(evento.titulo)}</h3>
        <p class="agenda-meta"><span class="agenda-hora">${escaparHTML(evento.hora)}</span> h · Hora de España</p>
      </div>
      <span class="agenda-estado">${datos.etiqueta}</span>
    </article>`;
}

// Reúne los directos puntuales (todos) y los semanales desde cuatro
// semanas atrás hasta ocho semanas adelante, sin repetir fechas.
function recolectarEventosAgenda(hoy) {
  const porFecha = new Map();

  Object.keys(DIRECTOS_PUNTUALES).forEach((clave) => {
    porFecha.set(clave, eventosDeFecha(clave));
  });

  const inicioRango = sumarDias(inicioDeLaSemana(hoy), -28);
  for (let i = 0; i <= 90; i += 1) {
    const fecha = sumarDias(inicioRango, i);
    const clave = claveDeFechaLocal(fecha);
    if (porFecha.has(clave) || DIAS_SIN_DIRECTO.has(clave)) continue;

    const semanales = HORARIO[CLAVES_DIAS[fecha.getDay()]] || [];
    if (semanales.length) porFecha.set(clave, semanales);
  }

  return [...porFecha.entries()]
    .filter(([, eventos]) => eventos.length > 0)
    .map(([clave, eventos]) => ({ clave, eventos }))
    .sort((a, b) => a.clave.localeCompare(b.clave));
}

function renderAgenda() {
  if (!listaAgenda) return;

  const hoy = new Date();
  const hoyClave = claveDeFechaLocal(hoy);
  const entradas = recolectarEventosAgenda(hoy);
  const proximos = entradas.filter((entrada) => entrada.clave >= hoyClave);
  // Solo se muestran los 5 directos anteriores más recientes (de más nuevo a más viejo).
  const anteriores = entradas
    .filter((entrada) => entrada.clave < hoyClave)
    .reverse()
    .flatMap((entrada) => entrada.eventos.map((evento) => ({ clave: entrada.clave, evento })))
    .slice(0, LIMITE_DIRECTOS_ANTERIORES);

  let html = "";

  if (proximos.length) {
    html += '<p class="agenda-grupo">✦ Próximos directos</p>';
    proximos.forEach((entrada) => {
      entrada.eventos.forEach((evento) => {
        html += tarjetaAgenda(entrada.clave, evento);
      });
    });
  } else {
    html += `
      <div class="agenda-vacio">
        <span class="agenda-vacio-icono" aria-hidden="true">🌙</span>
        <p class="agenda-vacio-titulo">Por ahora no hay directos anunciados</p>
        <p>Cuando se confirme el próximo, lo vas a ver acá arriba.</p>
      </div>`;
  }

  if (anteriores.length) {
    html += '<p class="agenda-grupo">✦ Directos anteriores</p>';
    anteriores.forEach(({ clave, evento }) => {
      html += tarjetaAgenda(clave, evento);
    });
  }

  listaAgenda.innerHTML = html;
}

/* ---------- Mes ---------- */

const DIAS_SEMANA_CORTOS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const rejillaMes = document.querySelector("#mes-dias");
const etiquetaMes = document.querySelector("#mes-actual");
const botonMesAnterior = document.querySelector("#mes-anterior");
const botonMesSiguiente = document.querySelector("#mes-siguiente");
const detalleMes = document.querySelector("#mes-detalle");
const TEXTO_DETALLE_MES = "Selecciona un día con actividad para consultar los detalles.";

// Primer día del mes que se está mostrando (siempre a mediodía local).
const hoyMes = new Date();
let mesCursor = new Date(hoyMes.getFullYear(), hoyMes.getMonth(), 1, 12);
let diaSeleccionadoMes = "";

function reiniciarDetalleMes() {
  if (detalleMes) detalleMes.textContent = TEXTO_DETALLE_MES;
}

function mostrarDetalleMes(clave) {
  if (!detalleMes) return;

  const fecha = fechaDeClave(clave);
  const eventos = eventosDeFecha(clave, fecha);
  const encabezado = fechaLarga(fecha, { weekday: "long", day: "numeric", month: "long" });

  if (!eventos.length) {
    detalleMes.innerHTML = `<strong>${escaparHTML(encabezado)}</strong><p>Sin directos programados para este día.</p>`;
    return;
  }

  const filas = eventos
    .map((evento) => {
      const tipo = tipoDeDirecto(evento.titulo);
      return `
        <li class="mes-detalle-evento">
          <span class="mes-detalle-hora">${escaparHTML(evento.hora)}</span>
          <span class="mes-detalle-nombre">${escaparHTML(evento.titulo)}</span>
          <span class="mes-detalle-tipo mes-detalle-tipo--${tipo}">${TIPOS_DIRECTO[tipo].etiqueta}</span>
        </li>`;
    })
    .join("");

  detalleMes.innerHTML = `<strong>${escaparHTML(encabezado)}</strong><ul class="mes-detalle-lista">${filas}</ul>`;
}

function renderMes() {
  if (!rejillaMes) return;

  const anio = mesCursor.getFullYear();
  const mes = mesCursor.getMonth();

  if (etiquetaMes) {
    etiquetaMes.textContent = fechaLarga(mesCursor, { month: "long", year: "numeric" });
  }

  const hoy = new Date();
  const hoyClave = claveDeFechaLocal(hoy);
  const primerDia = new Date(anio, mes, 1, 12);
  const desplazamiento = (primerDia.getDay() + 6) % 7;
  const inicio = sumarDias(primerDia, -desplazamiento);

  let html = DIAS_SEMANA_CORTOS.map(
    (dia) => `<span class="mes-dia-semana" aria-hidden="true">${dia}</span>`
  ).join("");

  for (let i = 0; i < 42; i += 1) {
    const fecha = sumarDias(inicio, i);
    const clave = claveDeFechaLocal(fecha);
    const eventos = eventosDeFecha(clave, fecha);

    const clases = ["mes-celda"];
    if (fecha.getMonth() !== mes) clases.push("fuera");
    if (eventos.length) clases.push("con-evento");
    if (clave === hoyClave) clases.push("hoy");
    if (clave === diaSeleccionadoMes) clases.push("seleccionado");

    const etiquetaFecha = fechaLarga(fecha, { weekday: "long", day: "numeric", month: "long" });
    const recuento = eventos.length
      ? `, ${eventos.length} ${eventos.length === 1 ? "directo" : "directos"}`
      : ", sin directos";

    let contenido = `<span class="mes-numero">${fecha.getDate()}</span>`;

    if (eventos.length) {
      const puntos = eventos
        .map((evento) => `<i class="mes-punto mes-punto--${tipoDeDirecto(evento.titulo)}"></i>`)
        .join("");
      const nombres = eventos
        .slice(0, 2)
        .map((evento) => `<span class="mes-evento-nombre">${escaparHTML(evento.titulo)}</span>`)
        .join("");
      const resto =
        eventos.length > 2 ? `<span class="mes-mas">+${eventos.length - 2} más</span>` : "";

      contenido += `<span class="mes-puntos">${puntos}</span>${nombres}${resto}`;
    }

    html += `
      <button class="${clases.join(" ")}" type="button" data-fecha="${clave}" aria-pressed="${
        clave === diaSeleccionadoMes ? "true" : "false"
      }"${clave === hoyClave ? ' aria-current="date"' : ""} aria-label="${escaparHTML(
        etiquetaFecha + recuento
      )}">${contenido}</button>`;
  }

  rejillaMes.innerHTML = html;
}

if (rejillaMes) {
  rejillaMes.addEventListener("click", (ev) => {
    const celda = ev.target.closest(".mes-celda");
    if (!celda) return;

    diaSeleccionadoMes = celda.dataset.fecha;
    rejillaMes.querySelectorAll(".mes-celda").forEach((boton) => {
      const activa = boton === celda;
      boton.classList.toggle("seleccionado", activa);
      boton.setAttribute("aria-pressed", activa ? "true" : "false");
    });
    mostrarDetalleMes(diaSeleccionadoMes);
  });
}

if (botonMesAnterior) {
  botonMesAnterior.addEventListener("click", () => {
    mesCursor = new Date(mesCursor.getFullYear(), mesCursor.getMonth() - 1, 1, 12);
    diaSeleccionadoMes = "";
    renderMes();
    reiniciarDetalleMes();
  });
}

if (botonMesSiguiente) {
  botonMesSiguiente.addEventListener("click", () => {
    mesCursor = new Date(mesCursor.getFullYear(), mesCursor.getMonth() + 1, 1, 12);
    diaSeleccionadoMes = "";
    renderMes();
    reiniciarDetalleMes();
  });
}

/* ---------- Pestañas Agenda / Semana / Mes ---------- */

const botonesVista = [...document.querySelectorAll("[data-vista]")];
const panelesVista = {
  agenda: document.querySelector("#vista-agenda"),
  semana: document.querySelector("#vista-semana"),
  mes: document.querySelector("#vista-mes"),
};

function activarVistaDirectos(vista) {
  if (!panelesVista[vista]) vista = "agenda";

  botonesVista.forEach((boton) => {
    const activo = boton.dataset.vista === vista;
    boton.classList.toggle("activo", activo);
    boton.setAttribute("aria-selected", activo ? "true" : "false");
    boton.tabIndex = activo ? 0 : -1;
  });

  Object.entries(panelesVista).forEach(([nombre, panel]) => {
    if (panel) panel.hidden = nombre !== vista;
  });

  if (vista === "semana") {
    pintarCalendario();
  } else if (vista === "mes") {
    renderMes();
  } else {
    renderAgenda();
  }
}

botonesVista.forEach((boton, indice) => {
  boton.addEventListener("click", () => activarVistaDirectos(boton.dataset.vista));

  boton.addEventListener("keydown", (ev) => {
    let destino = null;

    if (ev.key === "ArrowRight") destino = (indice + 1) % botonesVista.length;
    else if (ev.key === "ArrowLeft") destino = (indice - 1 + botonesVista.length) % botonesVista.length;
    else if (ev.key === "Home") destino = 0;
    else if (ev.key === "End") destino = botonesVista.length - 1;

    if (destino === null) return;

    ev.preventDefault();
    activarVistaDirectos(botonesVista[destino].dataset.vista);
    botonesVista[destino].focus();
  });
});

activarVistaDirectos("agenda");
