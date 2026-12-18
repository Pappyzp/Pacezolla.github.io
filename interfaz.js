"use strict";

/* ============================================================
   INTERFAZ
   Detalles de navegación: enlace activo en el menú, sombra de
   la cabecera al bajar y aparición suave de las secciones.
   ============================================================ */

document.documentElement.classList.add("js");

const cabecera = document.querySelector(".cabecera");
const enlacesMenu = [...document.querySelectorAll(".menu a")];
const seccionesMenu = enlacesMenu
  .map((enlace) => document.querySelector(enlace.getAttribute("href")))
  .filter(Boolean);

// Ilumina el enlace del menú que corresponde a la sección visible.
function marcarEnlaceActivo(id) {
  enlacesMenu.forEach((enlace) => {
    const activo = enlace.getAttribute("href") === `#${id}`;
    enlace.classList.toggle("activo", activo);
    if (activo) {
      enlace.setAttribute("aria-current", "location");
    } else {
      enlace.removeAttribute("aria-current");
    }
  });
}

function actualizarMenu() {
  if (!seccionesMenu.length) return;

  const linea = window.innerHeight * 0.42;
  let activa = null;

  seccionesMenu.forEach((seccion) => {
    const caja = seccion.getBoundingClientRect();
    if (caja.top <= linea && caja.bottom > linea) activa = seccion.id;
  });

  marcarEnlaceActivo(activa);
}

function actualizarCabecera() {
  if (!cabecera) return;
  cabecera.classList.toggle("cabecera--movida", window.scrollY > 12);
}

// Un solo listener de scroll con requestAnimationFrame.
let cuadroPendiente = false;
function alHacerScroll() {
  if (cuadroPendiente) return;
  cuadroPendiente = true;

  requestAnimationFrame(() => {
    actualizarCabecera();
    actualizarMenu();
    cuadroPendiente = false;
  });
}

window.addEventListener("scroll", alHacerScroll, { passive: true });
window.addEventListener("resize", alHacerScroll);
actualizarCabecera();
actualizarMenu();

// Aparición suave de las secciones al entrar en pantalla.
const elementosRevelar = [...document.querySelectorAll(".revelar")];
const sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (elementosRevelar.length && "IntersectionObserver" in window && !sinMovimiento) {
  const observadorRevelar = new IntersectionObserver(
    (entradas, observador) => {
      entradas.forEach((entrada) => {
        if (!entrada.isIntersecting) return;
        entrada.target.classList.add("visible");
        observador.unobserve(entrada.target);
      });
    },
    { threshold: 0.01, rootMargin: "0px 0px -36px 0px" }
  );

  elementosRevelar.forEach((elemento) => observadorRevelar.observe(elemento));
} else {
  elementosRevelar.forEach((elemento) => elemento.classList.add("visible"));
}
