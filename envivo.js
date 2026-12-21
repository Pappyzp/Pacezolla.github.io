"use strict";

/* ============================================================
   EN DIRECTO
   Comprueba si el canal de Twitch está emitiendo y, si es así,
   sustituye la vista previa decorativa de la sección Directos por
   el reproductor real. Si está apagado, falla la red o la web se
   abre con file://, se queda la vista previa de siempre.
   ============================================================ */

(function () {
  const preview = document.querySelector("#directos-vivo-preview");
  if (!preview) return;

  const config = (window.CALENDARIO && window.CALENDARIO.enDirecto) || {};
  const canal =
    typeof config.canal === "string" && config.canal.trim()
      ? config.canal.trim().toLowerCase()
      : "pacezolla";
  const modo = config.activo === true ? true : config.activo === false ? false : null;

  if (modo === false) return;

  // El reproductor de Twitch exige un dominio real en el parámetro "parent".
  const puedeReproducir =
    (window.location.protocol === "https:" || window.location.protocol === "http:") &&
    Boolean(window.location.hostname);
  if (!puedeReproducir) return;

  const htmlVistaPrevia = preview.innerHTML;
  const URL_ESTADO = `https://api.ivr.fi/v2/twitch/user?login=${encodeURIComponent(canal)}`;
  const URL_CANAL = `https://www.twitch.tv/${encodeURIComponent(canal)}`;
  const INTERVALO = 60000;

  let enVivo = modo === true;
  let tituloDirecto = "";
  let mostrandoReproductor = false;
  let temporizador = null;
  let comprobando = false;

  function escaparTexto(texto) {
    return String(texto).replace(/[&<>"']/g, (caracter) => {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[caracter];
    });
  }

  function tarjetaDirectos() {
    return document.querySelector("#directos.activa");
  }

  function esVisibleDirectos() {
    return document.visibilityState === "visible" && Boolean(tarjetaDirectos());
  }

  function mostrarReproductor() {
    if (mostrandoReproductor) return;

    const src =
      "https://player.twitch.tv/" +
      "?channel=" + encodeURIComponent(canal) +
      "&parent=" + encodeURIComponent(window.location.hostname) +
      "&autoplay=true&muted=true";

    preview.classList.add("esta-en-vivo");
    preview.innerHTML = `
      <div class="directos-vivo-embed">
        <div class="directos-vivo-embed-barra">
          <span class="directos-vivo-envivo"><span class="directos-vivo-punto" aria-hidden="true"></span> EN DIRECTO</span>
          <p class="directos-vivo-titulo"></p>
          <a class="directos-vivo-abrir" href="${escaparTexto(URL_CANAL)}" target="_blank" rel="noopener" aria-label="Abrir el directo en Twitch">Abrir en Twitch <span aria-hidden="true">↗</span></a>
        </div>
        <div class="directos-vivo-marco">
          <iframe class="directos-vivo-iframe" src="${escaparTexto(src)}" title="Directo de ${escaparTexto(canal)} en Twitch" allowfullscreen allow="autoplay; fullscreen; picture-in-picture; encrypted-media" referrerpolicy="origin"></iframe>
        </div>
      </div>`;

    actualizarTitulo();
    const banner = preview.closest(".directos-vivo");
    if (banner) banner.classList.add("esta-en-vivo");
    mostrandoReproductor = true;
  }

  function actualizarTitulo() {
    if (!mostrandoReproductor) return;
    const titulo = preview.querySelector(".directos-vivo-titulo");
    if (titulo) titulo.textContent = tituloDirecto || "¡Pacezolla está en directo!";
  }

  function ocultarReproductor() {
    if (!mostrandoReproductor) return;
    preview.classList.remove("esta-en-vivo");
    preview.innerHTML = htmlVistaPrevia;
    const banner = preview.closest(".directos-vivo");
    if (banner) banner.classList.remove("esta-en-vivo");
    mostrandoReproductor = false;
  }

  function aplicarEstado() {
    if (enVivo && tarjetaDirectos()) {
      mostrarReproductor();
      actualizarTitulo();
    } else {
      ocultarReproductor();
    }
  }

  async function consultarEstado() {
    if (modo === true || comprobando) return;
    comprobando = true;

    const control = new AbortController();
    const corte = window.setTimeout(() => control.abort(), 8000);

    try {
      const respuesta = await fetch(URL_ESTADO, {
        headers: { Accept: "application/json" },
        cache: "no-store",
        signal: control.signal,
      });
      if (!respuesta.ok) return;

      const datos = await respuesta.json();
      const usuario = Array.isArray(datos) ? datos[0] : datos;
      const directo = usuario && usuario.stream ? usuario.stream : null;

      enVivo = Boolean(directo);
      tituloDirecto = directo && typeof directo.title === "string" ? directo.title.trim() : "";
      aplicarEstado();
    } catch (error) {
      // Sin conexión o API caída: se mantiene la vista previa decorativa.
    } finally {
      window.clearTimeout(corte);
      comprobando = false;
    }
  }

  function detenerRevision() {
    if (temporizador !== null) {
      window.clearInterval(temporizador);
      temporizador = null;
    }
  }

  function revisarAhora() {
    if (modo === true) {
      aplicarEstado();
      return;
    }
    consultarEstado();
  }

  function programarRevision() {
    detenerRevision();
    if (!esVisibleDirectos()) return;

    revisarAhora();
    temporizador = window.setInterval(() => {
      if (esVisibleDirectos()) revisarAhora();
    }, INTERVALO);
  }

  document.addEventListener("pagina:cambio", (evento) => {
    const id = evento.detail && evento.detail.id;
    if (id === "directos") {
      aplicarEstado();
    } else {
      ocultarReproductor();
    }
    programarRevision();
  });

  document.addEventListener("visibilitychange", programarRevision);

  if (tarjetaDirectos()) aplicarEstado();
  programarRevision();
})();
