"use strict";

/* ============================================================
   INTERFAZ
   Navegación por páginas (cada apartado es una página),
   menú hamburguesa en móvil, botón para subir, sombra de la
   cabecera y enlace activo.
   ============================================================ */

document.documentElement.classList.add("js");

const paginas = [...document.querySelectorAll(".pagina")];
const idsPaginas = paginas.map((pagina) => pagina.id);
const enlacesMenu = [...document.querySelectorAll(".menu a")];
const menu = document.querySelector(".menu");
const botonMenu = document.querySelector("#menu-boton");
const cabecera = document.querySelector(".cabecera");
const botonSubir = document.querySelector("#subir");
const sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const TITULO_BASE = "Pacezolla · VTuber";
const TITULOS = {
  inicio: TITULO_BASE,
  historia: "Historia · Pacezolla",
  apoyo: "Apoyo · Pacezolla",
  directos: "Directos · Pacezolla",
  juegos: "Juegos · Pacezolla",
};

// Enlaces antiguos que conservan su destino.
const ALIAS_PAGINAS = {
  calendario: "directos",
};

// Convierte cualquier hash en una página válida (o "inicio").
function normalizarId(valor) {
  const id = String(valor || "").replace(/^#/, "");
  const destino = ALIAS_PAGINAS[id] || id;
  return idsPaginas.includes(destino) ? destino : "inicio";
}

/* ---------- Menú hamburguesa (móvil) ---------- */

function menuAbierto() {
  return Boolean(menu && menu.classList.contains("abierto"));
}

function abrirMenu() {
  if (!menu || !botonMenu) return;
  menu.classList.add("abierto");
  botonMenu.setAttribute("aria-expanded", "true");
  botonMenu.setAttribute("aria-label", "Cerrar menú");
}

function cerrarMenu({ devolverFoco = false } = {}) {
  if (!menu || !botonMenu) return;
  const estabaAbierto = menu.classList.contains("abierto");
  menu.classList.remove("abierto");
  botonMenu.setAttribute("aria-expanded", "false");
  botonMenu.setAttribute("aria-label", "Abrir menú");
  if (estabaAbierto && devolverFoco) botonMenu.focus();
}

if (botonMenu && menu) {
  botonMenu.addEventListener("click", () => {
    if (menuAbierto()) {
      cerrarMenu({ devolverFoco: true });
    } else {
      abrirMenu();
    }
  });

  // Cierra al pulsar fuera del menú.
  document.addEventListener("click", (evento) => {
    if (!menuAbierto()) return;
    if (evento.target.closest("#menu-boton") || evento.target.closest("#menu-principal")) return;
    cerrarMenu();
  });

  // Cierra con Escape y devuelve el foco al botón.
  document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape" && menuAbierto()) {
      cerrarMenu({ devolverFoco: true });
    }
  });

  // Si la ventana vuelve a tamaño de escritorio, el menú desplegable se cierra.
  const vistaEscritorio = window.matchMedia("(min-width: 769px)");
  const alCambiarVista = (evento) => {
    if (evento.matches) cerrarMenu();
  };
  if (vistaEscritorio.addEventListener) {
    vistaEscritorio.addEventListener("change", alCambiarVista);
  } else {
    vistaEscritorio.addListener(alCambiarVista);
  }
}

// En móvil el menú se desplaza en horizontal: deja el enlace activo a la vista.
function centrarEnlaceMenu(id) {
  if (!menu) return;
  const enlace = enlacesMenu.find((a) => a.getAttribute("href") === `#${id}`);
  if (!enlace) return;

  const destino = enlace.offsetLeft - (menu.clientWidth - enlace.offsetWidth) / 2;
  menu.scrollTo({ left: Math.max(0, destino), behavior: sinMovimiento ? "auto" : "smooth" });
}

// Muestra una página y oculta el resto.
function mostrarPagina(id, { desplazar = true, actualizarHash = true, animar = true } = {}) {
  id = normalizarId(id);

  paginas.forEach((pagina) => {
    const activa = pagina.id === id;
    pagina.hidden = !activa;
    pagina.classList.toggle("activa", activa);

    if (activa && animar) {
      // Reinicia la animación de entrada aunque la página ya estuviera activa.
      pagina.classList.remove("pagina-entrando");
      void pagina.offsetWidth;
      pagina.classList.add("pagina-entrando");
    } else {
      pagina.classList.remove("pagina-entrando");
    }
  });

  enlacesMenu.forEach((enlace) => {
    const activa = enlace.getAttribute("href") === `#${id}`;
    enlace.classList.toggle("activo", activa);
    if (activa) {
      enlace.setAttribute("aria-current", "page");
    } else {
      enlace.removeAttribute("aria-current");
    }
  });

  document.title = TITULOS[id] || TITULO_BASE;
  document.body.dataset.pagina = id; // elige el color de la página en styles.css

  if (actualizarHash && window.location.hash !== `#${id}`) {
    try {
      history.pushState(null, "", `#${id}`);
    } catch (error) {
      window.location.hash = id;
    }
  }

  if (desplazar) {
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  centrarEnlaceMenu(id);
  cerrarMenu();

  // Avisa a otros scripts (por ejemplo, el reproductor en directo).
  document.dispatchEvent(new CustomEvent("pagina:cambio", { detail: { id } }));

  // El carrusel de juegos se mide cuando su página ya es visible.
  if (id === "juegos") {
    window.setTimeout(() => window.dispatchEvent(new Event("resize")), 60);
  }
}

// Enlaces internos que apuntan a una página (menú, logo, pie, CTA del inicio).
document.addEventListener("click", (evento) => {
  const enlace = evento.target.closest('a[href^="#"]');
  if (!enlace) return;

  const bruto = enlace.getAttribute("href").slice(1);
  const id = ALIAS_PAGINAS[bruto] || bruto;
  if (!idsPaginas.includes(id)) return; // el enlace "Saltar al contenido" sigue su curso

  evento.preventDefault();
  mostrarPagina(id);
});

// Botones atrás/adelante del navegador y cambios manuales del hash.
window.addEventListener("hashchange", () => {
  mostrarPagina(window.location.hash, { actualizarHash: false });
});

// Página inicial según el hash de la URL.
const paginaInicial = normalizarId(window.location.hash);
mostrarPagina(paginaInicial, {
  desplazar: false,
  actualizarHash: false,
  animar: Boolean(window.location.hash),
});

/* ---------- Cabecera y botón de subir ---------- */

function actualizarCabecera() {
  if (!cabecera) return;
  cabecera.classList.toggle("cabecera--movida", window.scrollY > 12);
}

function actualizarBotonSubir() {
  if (!botonSubir) return;
  botonSubir.hidden = window.scrollY < 480;
}

let cuadroPendiente = false;
function alHacerScroll() {
  if (cuadroPendiente) return;
  cuadroPendiente = true;

  requestAnimationFrame(() => {
    actualizarCabecera();
    actualizarBotonSubir();
    cuadroPendiente = false;
  });
}

window.addEventListener("scroll", alHacerScroll, { passive: true });
window.addEventListener("resize", alHacerScroll);
actualizarCabecera();
actualizarBotonSubir();

if (botonSubir) {
  botonSubir.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: sinMovimiento ? "auto" : "smooth" });

    // Devuelve el foco al inicio de la página para navegación con teclado.
    const destino = document.querySelector(".pagina.activa h1, .pagina.activa h2");
    if (destino) {
      destino.setAttribute("tabindex", "-1");
      destino.focus({ preventScroll: true });
    }
  });
}
