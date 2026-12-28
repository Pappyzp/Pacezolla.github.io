"use strict";

/* ============================================================
   CARICIAS
   Al pulsar la ilustración de la página de inicio, la imagen da un
   saltito y suelta corazones. El balanceo suave está en styles.css.
   ============================================================ */

(function () {
  const mascota = document.querySelector("#mascota");
  const avatar = document.querySelector("#avatar");
  const mensaje = document.querySelector("#mascota-mensaje");
  if (!mascota || !avatar) return;

  const quieto = window.matchMedia("(prefers-reduced-motion: reduce)");
  const FRASES = ["¡Purrr!", "¡Miau!", "¡Otra vez!", "Hihi, cosquillas"];
  const COLORES = ["#ff6f9c", "#ffd166", "#ffffff", "#ff9dbb"];
  let caricias = 0;

  function soltarCorazones(x, y) {
    if (quieto.matches || !Element.prototype.animate) return;

    for (let i = 0; i < 10; i += 1) {
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      const uso = document.createElementNS("http://www.w3.org/2000/svg", "use");
      uso.setAttribute("href", "#forma-corazon");
      svg.append(uso);
      svg.setAttribute("class", "chispa");
      svg.setAttribute("aria-hidden", "true");
      svg.style.left = `${x}px`;
      svg.style.top = `${y}px`;
      svg.style.color = COLORES[i % COLORES.length];
      document.body.append(svg);

      const lado = (Math.random() - 0.5) * 300;
      const alto = -90 - Math.random() * 180;
      const giro = (Math.random() - 0.5) * 70;
      const escala = 0.7 + Math.random() * 0.9;
      const paso = (parte, tamano) =>
        `translate(calc(-50% + ${lado * parte}px), calc(-50% + ${alto * parte}px)) rotate(${giro * parte}deg) scale(${tamano})`;

      svg
        .animate(
          [
            { transform: paso(0, 0), opacity: 1 },
            { transform: paso(0.85, escala), opacity: 1, offset: 0.85 },
            { transform: paso(1, escala * 0.6), opacity: 0 },
          ],
          { duration: 1100 + Math.random() * 500, easing: "cubic-bezier(0.15, 0.7, 0.4, 1)" }
        )
        .finished.catch(() => {})
        .then(() => svg.remove());
    }
  }

  mascota.addEventListener("click", (evento) => {
    const caja = mascota.getBoundingClientRect();
    // Con teclado no hay coordenadas: salen de la frente.
    const conPuntero = evento.detail > 0;
    soltarCorazones(
      conPuntero ? evento.clientX : caja.left + caja.width / 2,
      conPuntero ? evento.clientY : caja.top + caja.height * 0.4
    );

    if (mensaje) mensaje.textContent = FRASES[caricias % FRASES.length];
    caricias += 1;

    if (!quieto.matches && avatar.animate) {
      avatar.animate({ scale: ["1", "1.06 0.95", "0.97 1.05", "1"] }, { duration: 450, easing: "ease-out" });
    }
  });
})();
