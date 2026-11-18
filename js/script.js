/* ==========================================================
   Revelación de sexo · comportamiento
   ----------------------------------------------------------
   ✏️  EDITA SOLO LA SECCIÓN "CONFIG" DE ABAJO
   ========================================================== */

const CONFIG = {
  /* Fecha y hora del evento (hora local del lugar) */
  fecha: { anio: 2026, mes: 12, dia: 12, hora: 20, minuto: 30 },

  /* Zona horaria del evento. Lima, Perú = "-05:00" */
  zonaHoraria: "-05:00",

  /* UBICACIÓN ───────────────────────────────────────────── */
  ubicacion: {
    /* Texto que se muestra en la tarjeta (una línea por elemento) */
    lineas: ["San Martín de Porres 679,", "Villa María del Triunfo."],

    /* Opción A: pega aquí el enlace de Google Maps de tu lugar.
       Opción B: déjalo vacío ("") y se abrirá una búsqueda
       en Google Maps con la dirección de arriba. */
    enlaceMapa: "https://maps.app.goo.gl/MRqN1SRPT4D2f1xV9?g_st=ic",

    /* Se agrega solo a la búsqueda de Maps (si enlaceMapa está vacío) */
    ciudadParaBusqueda: "Lima, Perú"
  },

  /* CONFIRMAR ASISTENCIA (WhatsApp) ─────────────────────────
     Números con código de país y sin "+" ni espacios.
     Ejemplo Perú: "51987654321"                                */
  whatsapp: {
    mama: "51904466981",
    papa: "51934928528",
    mensaje: "¡Hola! Confirmo mi asistencia a la Revelación de Sexo. ¡Será un gusto acompañarlos en este día tan especial!"
  }
};

/* ==========================================================
   A partir de aquí no hace falta tocar nada
   ========================================================== */
(function () {
  "use strict";

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const body = document.body;
  const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Utilidades ---------- */
  const pad = (n) => String(n).padStart(2, "0");
  const DIAS = ["DOMINGO", "LUNES", "MARTES", "MIÉRCOLES", "JUEVES", "VIERNES", "SÁBADO"];
  const MESES = ["ENE", "FEB", "MAR", "ABR", "MAY", "JUN", "JUL", "AGO", "SEP", "OCT", "NOV", "DIC"];

  /* ---------- Fecha del evento ---------- */
  const f = CONFIG.fecha;
  const objetivo = new Date(
    `${f.anio}-${pad(f.mes)}-${pad(f.dia)}T${pad(f.hora)}:${pad(f.minuto)}:00${CONFIG.zonaHoraria}`
  );

  function pintarFecha() {
    const diaSemana = new Date(Date.UTC(f.anio, f.mes - 1, f.dia)).getUTCDay();
    const h12 = f.hora % 12 === 0 ? 12 : f.hora % 12;
    const ampm = f.hora >= 12 ? "PM" : "AM";
    $("#fMes").textContent = MESES[f.mes - 1];
    $("#fSemana").textContent = DIAS[diaSemana];
    $("#fDia").textContent = String(f.dia);
    $("#fHora").textContent = `${h12}:${pad(f.minuto)} ${ampm}`;
  }

  /* ---------- Cuenta regresiva ---------- */
  const el = {
    dias: $("#cDias"),
    horas: $("#cHoras"),
    minutos: $("#cMinutos"),
    segundos: $("#cSegundos"),
    titulo: $("#cuentaTitulo")
  };
  const previos = {};

  function poner(nodo, valor, clave) {
    if (previos[clave] === valor) return;
    previos[clave] = valor;
    nodo.textContent = valor;
    if (!reducido) {
      nodo.classList.remove("tic");
      void nodo.offsetWidth; // reinicia la animación
      nodo.classList.add("tic");
    }
  }

  function actualizarCuenta() {
    let diff = objetivo.getTime() - Date.now();
    if (diff <= 0) {
      diff = 0;
      el.titulo.textContent = "¡Hoy es el gran día!";
    }
    const seg = Math.floor(diff / 1000);
    poner(el.dias, pad(Math.floor(seg / 86400)), "d");
    poner(el.horas, pad(Math.floor((seg % 86400) / 3600)), "h");
    poner(el.minutos, pad(Math.floor((seg % 3600) / 60)), "m");
    poner(el.segundos, pad(seg % 60), "s");
  }

  /* ---------- Ubicación y WhatsApp ---------- */
  function configurarEnlaces() {
    const u = CONFIG.ubicacion;
    const dir = $("#direccion");
    dir.innerHTML = "";
    u.lineas.forEach((linea, i) => {
      if (i) dir.appendChild(document.createElement("br"));
      dir.appendChild(document.createTextNode(linea));
    });

    const urlMapa = u.enlaceMapa && u.enlaceMapa.trim()
      ? u.enlaceMapa.trim()
      : "https://www.google.com/maps/search/?api=1&query=" +
        encodeURIComponent([...u.lineas, u.ciudadParaBusqueda].join(" "));
    $("#btnUbicacion").href = urlMapa;

    const w = CONFIG.whatsapp;
    const enlazar = (btn, numero) => {
      const limpio = (numero || "").replace(/\D/g, "");
      if (limpio) {
        btn.href = `https://wa.me/${limpio}?text=${encodeURIComponent(w.mensaje)}`;
      } else {
        btn.removeAttribute("target");
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          avisar("Falta configurar el número de WhatsApp en js/script.js (CONFIG → whatsapp).");
        });
      }
    };
    enlazar($("#btnConfirmarMama"), w.mama);
    enlazar($("#btnConfirmarPapa"), w.papa);
  }

  /* ---------- Mensajito de audio ---------- */
  function configurarAudio() {
    const audio = $("#audioBebe");
    const btn = $("#btnAudio");
    const caja = $("#mensajeAudio");
    const progreso = $("#audioProgreso");
    const actual = $("#audioActual");
    const duracion = $("#audioDuracion");
    if (!audio || !btn) return;

    const formato = (seg) => {
      if (!isFinite(seg) || seg < 0) seg = 0;
      const m = Math.floor(seg / 60);
      const s = Math.floor(seg % 60);
      return `${m}:${pad(s)}`;
    };

    audio.addEventListener("loadedmetadata", () => {
      duracion.textContent = formato(audio.duration);
    });

    audio.addEventListener("timeupdate", () => {
      actual.textContent = formato(audio.currentTime);
      const pct = audio.duration ? (audio.currentTime / audio.duration) * 100 : 0;
      progreso.style.width = pct + "%";
    });

    audio.addEventListener("play", () => {
      caja.classList.add("reproduciendo");
      btn.setAttribute("aria-label", "Pausar mensajito de audio");
    });

    audio.addEventListener("pause", () => {
      caja.classList.remove("reproduciendo");
      btn.setAttribute("aria-label", "Reproducir mensajito de audio");
    });

    audio.addEventListener("ended", () => {
      caja.classList.remove("reproduciendo");
      btn.setAttribute("aria-label", "Reproducir mensajito de audio");
      progreso.style.width = "0%";
      actual.textContent = "0:00";
      audio.currentTime = 0;
    });

    audio.addEventListener("error", () => {
      duracion.textContent = "--:--";
    });

    btn.addEventListener("click", () => {
      if (audio.paused) {
        const reproduccion = audio.play();
        if (reproduccion && reproduccion.catch) {
          reproduccion.catch(() => avisar("No se pudo reproducir el mensajito de audio."));
        }
      } else {
        audio.pause();
      }
    });
  }

  let avisoTimer;
  function avisar(texto) {
    let a = $(".aviso");
    if (!a) {
      a = document.createElement("div");
      a.className = "aviso";
      a.setAttribute("role", "status");
      document.body.appendChild(a);
    }
    a.textContent = texto;
    requestAnimationFrame(() => a.classList.add("show"));
    clearTimeout(avisoTimer);
    avisoTimer = setTimeout(() => a.classList.remove("show"), 4200);
  }

  /* ---------- Estrellas decorativas ---------- */
  function crearEstrellas() {
    const cont = $(".estrellas");
    // [izquierda %, arriba %, tamaño px, retraso s]
    const pos = [
      [4, 7, 26, 0], [90, 11, 22, 1.2], [8, 24, 20, 2.1], [86, 30, 28, .6],
      [3, 41, 24, 1.6], [92, 46, 20, 2.6], [10, 58, 26, .3], [88, 62, 22, 1.9],
      [5, 72, 24, 2.3], [91, 78, 26, .9], [14, 86, 20, 1.4], [82, 90, 24, 2.8]
    ];
    pos.forEach(([x, y, s, d]) => {
      const img = document.createElement("img");
      img.src = "img/estrella.png";
      img.alt = "";
      img.width = s;
      img.height = s;
      img.style.cssText = `left:${x}%;top:${y}%;width:${s}px;height:${s}px;animation-delay:${d}s`;
      cont.appendChild(img);
    });
  }

  /* ---------- Aparición al hacer scroll ---------- */
  function iniciarReveal() {
    const items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window) || reducido) {
      items.forEach((n) => n.classList.add("visible"));
      return;
    }
    const io = new IntersectionObserver((entradas) => {
      entradas.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add("visible");
          io.unobserve(en.target);
        }
      });
    }, { threshold: .12, rootMargin: "0px 0px -6% 0px" });
    items.forEach((n) => io.observe(n));
  }

  /* ---------- Corazones al abrir ---------- */
  function lluviaDeCorazones(origen) {
    if (reducido) return;
    const r = origen.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const svg = '<svg viewBox="0 0 24 22" width="100%" height="100%"><path d="M12 21C5 15 1 11.5 1 7a5.5 5.5 0 0 1 11-1.2A5.5 5.5 0 0 1 23 7c0 4.500-4 8-11 14z" fill="currentColor"/></svg>';
    for (let i = 0; i < 14; i++) {
      const h = document.createElement("span");
      const t = 12 + Math.random() * 16;
      const ang = Math.random() * Math.PI * 2;
      const dist = 70 + Math.random() * 120;
      h.className = "corazon-vuelo";
      h.innerHTML = svg;
      h.style.cssText =
        `left:${cx - t / 2}px;top:${cy - t / 2}px;width:${t}px;height:${t}px;` +
        `--dx:${Math.cos(ang) * dist}px;--dy:${Math.sin(ang) * dist - 40}px;` +
        `--rot:${(Math.random() - .5) * 80}deg;animation-delay:${Math.random() * .15}s;` +
        `color:${i % 3 === 0 ? "#c0679c" : i % 3 === 1 ? "#b3894f" : "#8a5c5f"}`;
      document.body.appendChild(h);
      setTimeout(() => h.remove(), 1500);
    }
  }

  /* ---------- Abrir el sobre ---------- */
  let abierto = false;
  function abrirSobre() {
    if (abierto) return;
    abierto = true;
    lluviaDeCorazones($("#sello"));
    body.classList.add("is-opening");

    setTimeout(() => {
      body.classList.remove("is-opening", "is-closed");
      body.classList.add("is-open");
      window.scrollTo(0, 0);
      iniciarReveal();
    }, reducido ? 80 : 1000);
  }

  /* ---------- Inicio ---------- */
  pintarFecha();
  configurarEnlaces();
  configurarAudio();
  crearEstrellas();
  actualizarCuenta();
  setInterval(actualizarCuenta, 1000);

  $("#sello").addEventListener("click", (e) => { e.stopPropagation(); abrirSobre(); });
  $("#sobre").addEventListener("click", abrirSobre);
})();
