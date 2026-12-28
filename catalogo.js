"use strict";

/* ============================================================
   CATÁLOGO DE JUEGOS
   Buscador, filtros, orden, carrusel destacado y rejilla.
   Los datos están en datos-juegos.js.
   ============================================================ */

const pistaDestacado = document.querySelector("#juegos-destacado");
const botonDestacadoAnterior = document.querySelector("#destacado-anterior");
const botonDestacadoSiguiente = document.querySelector("#destacado-siguiente");
const contadorDestacado = document.querySelector("#destacado-contador");
const metaDestacado = document.querySelector("#destacado-meta");
const tituloDestacado = document.querySelector("#destacado-titulo");
const notaDestacado = document.querySelector("#destacado-nota");
const resenaDestacado = document.querySelector("#destacado-resena");

const buscadorJuegos = document.querySelector("#juegos-buscar");
const filtrosJuegos = document.querySelector("#juegos-filtros");
const ordenJuegos = document.querySelector("#juegos-orden");
const cuentaJuegos = document.querySelector("#juegos-cuenta");
const gridJuegos = document.querySelector("#juegos-grid");
const vacioJuegos = document.querySelector("#juegos-vacio");

let indiceDestacado = 0;
let filtroActivo = "todo";
let ordenActivo = "recientes";
let textoBusqueda = "";

// Crea la "portada" de un juego (la usan el carrusel y la rejilla).
function crearPosterHTML(juego) {
  return `
    <span class="poster poster--${juego.poster} portada--${juego.portada}">
      <span class="poster-tipo">${juego.genero}</span>
      <span class="poster-nota">${juego.nota.toFixed(1)}</span>
      <span class="poster-clasif">${juego.clasificacion}</span>
      ${juego.favorito ? '<svg class="poster-favorito" role="img" aria-label="Favorito"><use href="#forma-corazon"></use></svg>' : ""}
    </span>
  `;
}

// Devuelve los juegos filtrados y ordenados que se ven en la rejilla.
function obtenerJuegosVisibles() {
  const buscado = textoBusqueda.trim().toLowerCase();

  const lista = JUEGOS.filter((juego) => {
    const coincideTexto = juego.titulo.toLowerCase().includes(buscado);

    let coincideFiltro = true;
    if (filtroActivo === "favoritos") {
      coincideFiltro = juego.favorito;
    } else if (filtroActivo !== "todo") {
      coincideFiltro = juego.clasificacion.toLowerCase() === filtroActivo;
    }

    return coincideTexto && coincideFiltro;
  });

  const copia = [...lista];

  if (ordenActivo === "mejor") {
    copia.sort((a, b) => b.nota - a.nota || b.anio - a.anio);
  } else if (ordenActivo === "az") {
    copia.sort((a, b) => a.titulo.localeCompare(b.titulo, "es"));
  } else {
    copia.sort((a, b) => b.anio - a.anio || a.titulo.localeCompare(b.titulo, "es"));
  }

  return copia;
}

// Dibuja la rejilla del catálogo y actualiza el contador.
function pintarCatalogo() {
  const visibles = obtenerJuegosVisibles();

  gridJuegos.innerHTML = visibles
    .map(
      (juego) => `
        <article class="ficha-juego">
          ${crearPosterHTML(juego)}
          <h3>${juego.titulo}</h3>
          <p class="ficha-meta">${juego.anio} · ${juego.genero}</p>
        </article>
      `
    )
    .join("");

  cuentaJuegos.textContent = `${visibles.length} ${visibles.length === 1 ? "juego" : "juegos"}`;
  vacioJuegos.hidden = visibles.length > 0;
}

// Centra una carta del carrusel destacado dentro de su pista.
function centrarDestacado(indice, suave) {
  const carta = pistaDestacado.children[indice];
  if (!carta) return;

  const cajaPista = pistaDestacado.getBoundingClientRect();
  const cajaCarta = carta.getBoundingClientRect();
  const destino =
    pistaDestacado.scrollLeft +
    (cajaCarta.left - cajaPista.left) -
    (cajaPista.width - cajaCarta.width) / 2;

  pistaDestacado.scrollTo({ left: destino, behavior: suave ? "smooth" : "auto" });
}

// Cambia el juego destacado y su información.
function actualizarDestacado(indice) {
  const juego = JUEGOS[indice];
  if (!juego) return;

  indiceDestacado = indice;

  pistaDestacado.querySelectorAll(".destacado-carta").forEach((carta, posicion) => {
    carta.classList.toggle("activa", posicion === indice);
  });

  metaDestacado.textContent = `${juego.genero} · ${juego.clasificacion} · ${juego.anio}`;
  tituloDestacado.textContent = juego.titulo;
  notaDestacado.innerHTML = `
    <span class="corazones" style="--nota: ${juego.nota}" aria-hidden="true"></span>
    <span class="sr-only">Nota: </span>${juego.nota.toFixed(1)}<span class="sr-only"> de 5</span>`;
  resenaDestacado.textContent = juego.resena;
  contadorDestacado.textContent = `${indice + 1} de ${JUEGOS.length}`;
}

// Selecciona un juego y, si hace falta, mueve el carrusel.
function seleccionarDestacado(indice, mover) {
  actualizarDestacado(indice);
  if (mover) centrarDestacado(indice, true);
}

// Lee qué carta está más cerca del centro del carrusel.
function detectarCartaCentrada() {
  const cajaPista = pistaDestacado.getBoundingClientRect();
  const centroPista = cajaPista.left + cajaPista.width / 2;

  let indiceCercano = 0;
  let distanciaMenor = Infinity;

  [...pistaDestacado.children].forEach((carta, indice) => {
    const cajaCarta = carta.getBoundingClientRect();
    const centroCarta = cajaCarta.left + cajaCarta.width / 2;
    const distancia = Math.abs(centroCarta - centroPista);

    if (distancia < distanciaMenor) {
      distanciaMenor = distancia;
      indiceCercano = indice;
    }
  });

  if (indiceCercano !== indiceDestacado) {
    actualizarDestacado(indiceCercano);
  }
}

// Dibuja el carrusel destacado y conecta sus botones.
function pintarDestacado() {
  pistaDestacado.innerHTML = JUEGOS.map(
    (juego, indice) => `
      <button class="destacado-carta${indice === 0 ? " activa" : ""}" type="button" data-indice="${indice}" aria-label="Mostrar ${juego.titulo}">
        ${crearPosterHTML(juego)}
      </button>
    `
  ).join("");

  pistaDestacado.querySelectorAll(".destacado-carta").forEach((carta) => {
    carta.addEventListener("click", () => {
      seleccionarDestacado(Number(carta.dataset.indice), true);
    });
  });

  // Empieza por el primer favorito.
  const inicial = Math.max(0, JUEGOS.findIndex((juego) => juego.favorito));
  actualizarDestacado(inicial);
  requestAnimationFrame(() => centrarDestacado(inicial, false));
}

// Flechas del carrusel: avanzan y retroceden en bucle.
botonDestacadoAnterior.addEventListener("click", () => {
  const nuevoIndice = (indiceDestacado - 1 + JUEGOS.length) % JUEGOS.length;
  seleccionarDestacado(nuevoIndice, true);
});

botonDestacadoSiguiente.addEventListener("click", () => {
  const nuevoIndice = (indiceDestacado + 1) % JUEGOS.length;
  seleccionarDestacado(nuevoIndice, true);
});

// Al dejar de desplazar el carrusel, detecta la carta centrada.
let temporizadorDestacado;
pistaDestacado.addEventListener("scroll", () => {
  clearTimeout(temporizadorDestacado);
  temporizadorDestacado = setTimeout(detectarCartaCentrada, 120);
});

// Mantiene centrada la carta activa al cambiar el tamaño de la ventana.
let temporizadorTamano;
window.addEventListener("resize", () => {
  clearTimeout(temporizadorTamano);
  temporizadorTamano = setTimeout(() => centrarDestacado(indiceDestacado, false), 150);
});

// Botones de filtro.
filtrosJuegos.addEventListener("click", (evento) => {
  const boton = evento.target.closest(".chip");
  if (!boton) return;

  filtrosJuegos.querySelectorAll(".chip").forEach((chip) => chip.classList.remove("activo"));
  boton.classList.add("activo");
  filtroActivo = boton.dataset.filtro;
  pintarCatalogo();
});

// Botones de orden.
ordenJuegos.addEventListener("click", (evento) => {
  const boton = evento.target.closest(".chip");
  if (!boton) return;

  ordenJuegos.querySelectorAll(".chip").forEach((chip) => chip.classList.remove("activo"));
  boton.classList.add("activo");
  ordenActivo = boton.dataset.orden;
  pintarCatalogo();
});

// Buscador por título.
buscadorJuegos.addEventListener("input", () => {
  textoBusqueda = buscadorJuegos.value;
  pintarCatalogo();
});

// Favoritos de la página de inicio.
const listaFavoritos = document.querySelector("#juegos-favoritos");
if (listaFavoritos) {
  listaFavoritos.innerHTML = JUEGOS.filter((juego) => juego.favorito)
    // Sin repetir carátula (Portal 2 y Portal 2 Coop comparten la suya).
    .filter((juego, i, lista) => lista.findIndex((otro) => otro.portada === juego.portada) === i)
    .slice(0, 6)
    .map((juego) => `<li role="img" aria-label="${juego.titulo}, ${juego.nota.toFixed(1)} de 5">${crearPosterHTML(juego)}</li>`)
    .join("");
}

pintarDestacado();
pintarCatalogo();
