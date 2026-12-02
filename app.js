(function () {
  "use strict";

  if (typeof qrcode !== "undefined" && qrcode.stringToBytesFuncs && qrcode.stringToBytesFuncs["UTF-8"]) {
    qrcode.stringToBytes = qrcode.stringToBytesFuncs["UTF-8"];
  }

  // ==================== 1. ANATOMÍA INTERACTIVA ====================
  const anatomyData = {
    finder: {
      title: "Patrones de posición (3 esquinas)",
      desc: "Son los tres cuadrados grandes con un centro oscuro. Le indican a la cámara dónde empieza el código, qué tamaño tiene y hacia qué lado está girado. Si tapas uno de los tres, la mayoría de los lectores no logra ubicar la cuadrícula."
    },
    quiet: {
      title: "Zona de silencio (borde blanco)",
      desc: "Es el margen despejado que rodea toda la cuadrícula (equivale al ancho de al menos 4 módulos). Separa el código QR de textos, bordes oscuros o dibujos vecinos para que el lector reconozca dónde termina el código."
    },
    timing: {
      title: "Patrones de temporización",
      desc: "Son líneas alternadas de cuadros negros y blancos que conectan los patrones de posición. Ayudan al lector a calcular exactamente cuántas filas y columnas tiene la cuadrícula, incluso si el papel está algo doblado."
    },
    data: {
      title: "Módulos de datos",
      desc: "Son los cuadros pequeños que guardan la información codificada en unos y ceros (texto, enlace o contacto). No corresponde un cuadro a cada letra: los datos se distribuyen por el patrón completo."
    },
    ecc: {
      title: "Bloques de corrección de errores",
      desc: "Son módulos adicionales generados matemáticamente (algoritmo Reed-Solomon) que funcionan como respaldo. Permiten reconstruir parte del mensaje si el código sufre manchas o desgaste moderado."
    }
  };

  const partBtns = document.querySelectorAll(".part-btn");
  const anatomyPanel = document.getElementById("anatomyPanel");
  const svgParts = {
    finder: document.getElementById("part-finder"),
    quiet: document.getElementById("part-quiet"),
    timing: document.getElementById("part-timing"),
    data: document.getElementById("part-data"),
    ecc: document.getElementById("part-ecc")
  };

  function selectAnatomyPart(partKey) {
    partBtns.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.part === partKey));
    });

    Object.entries(svgParts).forEach(([key, el]) => {
      if (!el) return;
      if (key === "quiet") {
        el.setAttribute("stroke", key === partKey ? "#8E3600" : "#B6C2D4");
        el.setAttribute("stroke-width", key === partKey ? "6" : "3");
        el.setAttribute("stroke-dasharray", key === partKey ? "none" : "6 4");
      } else {
        el.setAttribute("opacity", key === partKey ? "1" : "0.24");
        el.setAttribute("fill", key === partKey ? "#8E3600" : "#162B4D");
      }
    });

    const info = anatomyData[partKey];
    if (info && anatomyPanel) {
      anatomyPanel.innerHTML = `<h4>${info.title}</h4><p>${info.desc}</p>`;
    }
  }

  partBtns.forEach((btn) => {
    btn.addEventListener("click", () => selectAnatomyPart(btn.dataset.part));
  });
  selectAnatomyPart("finder");

  // ==================== 2. CASOS DE DIAGNÓSTICO ====================
  const cases = [
    {
      title: "Caso 1 · El menú recortado sin margen",
      prompt: "Un restaurante imprimió su código QR sobre un mantel negro y recortó el cuadro blanco exactamente al borde de los cuadritos negros exteriores. Ningún celular logra leerlo. ¿Qué falló?",
      options: [
        {
          text: "Falta la zona de silencio (borde blanco) y el lector no puede separar el código del fondo oscuro.",
          ok: true,
          why: "Correcto. Sin al menos 4 módulos de margen despejado alrededor, la cámara confunde los bordes del QR con el fondo oscuro."
        },
        {
          text: "El código necesita conexión a internet dentro del papel para poder encenderse.",
          ok: false,
          why: "Incorrecto. Un QR es una imagen estática; la cámara lo decodifica primero en el teléfono sin requerir internet para leer la matriz."
        },
        {
          text: "Se escribieron demasiadas letras en un solo cuadrito negro.",
          ok: false,
          why: "Incorrecto. Cada cuadrito representa un bit en el patrón completo, no una letra individual."
        }
      ]
    },
    {
      title: "Caso 2 · La etiqueta pegada encima en la parada de guagua",
      prompt: "Al escanear un código en un cartel público, la vista previa de tu teléfono muestra «http://promo-x9.example-short.test/login» sin mencionar la empresa del cartel, y notas que es una calcomanía pegada encima. ¿Qué decides hacer?",
      options: [
        {
          text: "Abrir el enlace rápidamente para comprobar si pide contraseña.",
          ok: false,
          why: "Incorrecto. Nunca abras un enlace sospechoso ni ingreses datos para «probar»; podrías caer en un sitio de suplantación (quishing)."
        },
        {
          text: "No abrir el enlace, revisar la dirección oficial por separado y reportar la calcomanía si corresponde.",
          ok: true,
          why: "Correcto. Inspeccionar la vista previa del dominio y sospechar de calcomanías superpuestas previene el quishing."
        },
        {
          text: "Tapar una esquina del QR para ver si la corrección de errores cambia el enlace.",
          ok: false,
          why: "Incorrecto. La corrección de errores recupera el mismo contenido original; nunca cambia un enlace inseguro en uno seguro."
        }
      ]
    },
    {
      title: "Caso 3 · Mancha del 10 % en el centro (Nivel Q)",
      prompt: "Un boleto impreso con nivel de corrección Q (~25 %) tiene una gota de café en el centro que tapa cerca del 10 % de los módulos centrales, pero las tres esquinas grandes y el borde blanco están limpios. ¿Qué ocurrirá al escanear?",
      options: [
        {
          text: "Es probable que el celular lo lea gracias a la corrección de errores, porque el daño es menor al 25 % y los patrones de posición están intactos.",
          ok: true,
          why: "Correcto. Nivel Q tolera hasta ~25 % de pérdida siempre que el lector pueda ubicar los patrones de posición y la zona de silencio."
        },
        {
          text: "Es imposible leerlo porque cualquier mancha borra varias letras completas.",
          ok: false,
          why: "Incorrecto. Los bloques de respaldo Reed-Solomon distribuidos en la matriz permiten reconstruir los datos perdidos hasta el límite del nivel."
        },
        {
          text: "El celular inventará las palabras que faltan usando inteligencia artificial.",
          ok: false,
          why: "Incorrecto. El celular no adivina: reconstruye matemáticamente los bits exactos usando la información redundante del código."
        }
      ]
    },
    {
      title: "Caso 4 · Doblez sobre una esquina grande",
      prompt: "Una caja llegó con una rasgadura que arrancó por completo uno de los tres cuadrados grandes de las esquinas, aunque el resto del código está limpio. ¿Por qué suele fallar la lectura?",
      options: [
        {
          text: "Porque los patrones de posición permiten localizar la cuadrícula y su orientación; sin uno de ellos, el lector normalmente no logra alinear el código.",
          ok: true,
          why: "Correcto. Aunque la corrección de errores protege los datos, los patrones de posición son indispensables para ubicar y enderezar la matriz."
        },
        {
          text: "Porque la zona de silencio solo funciona en la esquina inferior derecha.",
          ok: false,
          why: "Incorrecto. La zona de silencio rodea los cuatro lados del código QR."
        },
        {
          text: "Porque los niveles L, M, Q y H únicamente funcionan en pantallas, no en papel.",
          ok: false,
          why: "Incorrecto. La corrección de errores se diseñó precisamente para códigos impresos sometidos a suciedad o desgaste físico."
        }
      ]
    }
  ];

  const casesContainer = document.getElementById("casesContainer");
  if (casesContainer) {
    cases.forEach((c, cIdx) => {
      const card = document.createElement("div");
      card.className = "case-card";
      card.innerHTML = `
        <h4>${c.title}</h4>
        <p>${c.prompt}</p>
        <div class="case-options" role="group" aria-label="${c.title}"></div>
        <div class="feedback" aria-live="polite"></div>
      `;
      const optsWrap = card.querySelector(".case-options");
      const fb = card.querySelector(".feedback");

      c.options.forEach((opt) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "opt-btn";
        btn.textContent = opt.text;
        btn.addEventListener("click", () => {
          optsWrap.querySelectorAll(".opt-btn").forEach((b) => b.setAttribute("aria-pressed", "false"));
          btn.setAttribute("aria-pressed", "true");
          card.classList.remove("correct", "incorrect");
          card.classList.add(opt.ok ? "correct" : "incorrect");
          fb.className = `feedback ${opt.ok ? "ok" : "bad"}`;
          fb.textContent = opt.why;
          markStepVisited("interaccion");
        });
        optsWrap.appendChild(btn);
      });
      casesContainer.appendChild(card);
    });
  }

  // ==================== 3. SIMULADOR QR EN VIVO ====================
  const qrTextInput = document.getElementById("qrTextInput");
  const qrEccSelect = document.getElementById("qrEccSelect");
  const qrDamageSelect = document.getElementById("qrDamageSelect");
  const qrStage = document.getElementById("qrStage");
  const qrDamageNote = document.getElementById("qrDamageNote");
  const qrBinaryInfo = document.getElementById("qrBinaryInfo");

  const eccCapacity = { L: 7, M: 15, Q: 25, H: 30 };

  function toBinaryPreview(text) {
    if (!text) return "Escribe al menos 1 carácter.";
    const sample = Array.from(text).slice(0, 4);
    const bits = sample.map((ch) => {
      const code = ch.codePointAt(0);
      return `${ch} -> ${code.toString(2).padStart(8, "0")}`;
    });
    return `Vista previa binaria (primeros ${sample.length} caracteres): ${bits.join(" | ")}`;
  }

  function renderQrSimulator() {
    if (!qrTextInput || !qrEccSelect || !qrDamageSelect || !qrStage || typeof qrcode === "undefined") return;
    const rawText = qrTextInput.value.trim() || "Hola";
    const ecc = qrEccSelect.value;
    const damage = qrDamageSelect.value;

    const qr = qrcode(0, ecc);
    qr.addData(rawText);
    qr.make();

    const count = qr.getModuleCount();
    const cell = 4;
    const size = count * cell;

    let rects = "";
    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (qr.isDark(r, c)) {
          rects += `<rect x="${c * cell}" y="${r * cell}" width="${cell}" height="${cell}" fill="#162B4D"/>`;
        }
      }
    }

    let overlay = "";
    if (damage === "center-10") {
      const box = Math.round(size * 0.31);
      const pos = Math.round((size - box) / 2);
      overlay = `<rect x="${pos}" y="${pos}" width="${box}" height="${box}" rx="4" fill="#8E3600" opacity="0.92"/>`;
    } else if (damage === "center-25") {
      const box = Math.round(size * 0.5);
      const pos = Math.round((size - box) / 2);
      overlay = `<rect x="${pos}" y="${pos}" width="${box}" height="${box}" rx="4" fill="#8E3600" opacity="0.94"/>`;
    } else if (damage === "finder-corner") {
      const box = cell * 8;
      overlay = `<rect x="0" y="0" width="${box}" height="${box}" fill="#9E1C13" opacity="0.94"/>`;
    }

    qrStage.classList.toggle("no-quiet", damage === "no-quiet");
    qrStage.innerHTML = `
      <svg viewBox="0 0 ${size} ${size}" role="img" aria-label="Código QR generado localmente para el texto ${rawText.replace(/"/g, "")} con nivel de corrección ${ecc}">
        <rect x="0" y="0" width="${size}" height="${size}" fill="#FFFFFF"/>
        ${rects}
        ${overlay}
      </svg>
    `;

    if (qrBinaryInfo) {
      qrBinaryInfo.textContent = `${toBinaryPreview(rawText)} · Cuadrícula real: ${count} × ${count} módulos.`;
    }

    const cap = eccCapacity[ecc];
    let msg = "";
    let fail = false;
    if (damage === "none") {
      msg = `Nivel ${ecc} (${cap} % de respaldo) con zona de silencio intacta: escaneará correctamente.`;
    } else if (damage === "no-quiet") {
      fail = true;
      msg = "Fallo probable: al quitar la zona de silencio contra un fondo oscuro, la cámara no distingue los límites de la cuadrícula.";
    } else if (damage === "finder-corner") {
      fail = true;
      msg = "Fallo esperado: el daño cubre el patrón de posición superior izquierdo; aunque el nivel sea H, el lector pierde la referencia de orientación.";
    } else if (damage === "center-10") {
      if (cap >= 15) {
        msg = `Lectura probable con nivel ${ecc} (${cap} %): la mancha (~10 %) está por debajo del límite de recuperación.`;
      } else {
        fail = true;
        msg = `Riesgo alto de fallo con nivel L (~7 %): una mancha de ~10 % supera el respaldo disponible. Sube a nivel M, Q o H.`;
      }
    } else if (damage === "center-25") {
      if (cap >= 25) {
        msg = `Recuperable en el límite con nivel ${ecc} (${cap} %): una mancha de ~25 % requiere nivel Q o H y buena iluminación.`;
      } else {
        fail = true;
        msg = `Fallo esperado con nivel ${ecc} (${cap} %): una pérdida de ~25 % excede la capacidad de recuperación.`;
      }
    }

    if (qrDamageNote) {
      qrDamageNote.textContent = msg;
      qrDamageNote.classList.toggle("fail", fail);
    }
  }

  [qrTextInput, qrEccSelect, qrDamageSelect].forEach((el) => {
    if (el) {
      el.addEventListener("input", renderQrSimulator);
      el.addEventListener("change", renderQrSimulator);
    }
  });
  renderQrSimulator();

  const downloadQrBtn = document.getElementById("downloadQrBtn");
  if (downloadQrBtn && qrStage) {
    downloadQrBtn.addEventListener("click", () => {
      const svg = qrStage.querySelector("svg");
      if (!svg) return;
      const xml = new XMLSerializer().serializeToString(svg);
      const img = new Image();
      img.onload = () => {
        const pad = 32;
        const canvas = document.createElement("canvas");
        canvas.width = 320 + pad * 2;
        canvas.height = 320 + pad * 2;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, pad, pad, 320, 320);
        const link = document.createElement("a");
        link.download = "mi-codigo-qr.png";
        link.href = canvas.toDataURL("image/png");
        link.click();
      };
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(xml);
    });
  }

  // ==================== 4. REGLAS PERSONALES Y BORRADOR DE FORO ====================
  const checkRulesBtn = document.getElementById("checkRulesBtn");
  const ruleDraft = document.getElementById("ruleDraft");
  const rulesFeedback = document.getElementById("rulesFeedback");

  if (checkRulesBtn && ruleDraft && rulesFeedback) {
    checkRulesBtn.addEventListener("click", () => {
      const txt = ruleDraft.value.trim().toLowerCase();
      if (txt.length < 25) {
        rulesFeedback.className = "feedback bad";
        rulesFeedback.textContent = "Escribe dos reglas completas (al menos una frase para legibilidad y otra para seguridad).";
        return;
      }
      const hasLegibility = /(borde|silencio|contraste|esquina|patr|dañ|legib|clar|módulo|modulo|blanco)/.test(txt);
      const hasSecurity = /(enlace|dominio|url|vista previa|segur|calcoman|acort|quish|direcci|abrir)/.test(txt);

      if (hasLegibility && hasSecurity) {
        rulesFeedback.className = "feedback ok";
        rulesFeedback.textContent = "Excelente: tus reglas cubren tanto la legibilidad física del QR como la verificación de seguridad del destino.";
      } else if (!hasLegibility) {
        rulesFeedback.className = "feedback bad";
        rulesFeedback.textContent = "Te falta mencionar un criterio físico de legibilidad (por ejemplo, zona de silencio, contraste o patrones de posición).";
      } else {
        rulesFeedback.className = "feedback bad";
        rulesFeedback.textContent = "Te falta mencionar un criterio de seguridad (por ejemplo, revisar el dominio en la vista previa antes de abrir el enlace).";
      }
    });
  }

  const forumDraft = document.getElementById("forumDraft");
  const wordCountOut = document.getElementById("wordCountOut");
  if (forumDraft && wordCountOut) {
    forumDraft.addEventListener("input", () => {
      const words = forumDraft.value.trim().split(/\s+/).filter(Boolean).length;
      let status = "meta: 120 a 180 palabras";
      if (words >= 120 && words <= 180) status = "en el rango ideal (120–180 palabras)";
      else if (words > 180) status = "te pasaste de 180 palabras; conviene resumir";
      wordCountOut.textContent = `Palabras escritas: ${words} (${status}).`;
    });
  }

  // ==================== 5. NAVEGACIÓN Y PROGRESO ====================
  const visitedSections = new Set(["introduccion"]);
  const progressPill = document.getElementById("progressPill");
  const navLinks = document.querySelectorAll(".module-nav a");
  const sections = document.querySelectorAll("main > section.module-section");

  function updateProgress() {
    if (progressPill) {
      progressPill.textContent = `${visitedSections.size} de 5 partes revisadas`;
    }
  }

  function markStepVisited(id) {
    if (!id) return;
    visitedSections.add(id);
    navLinks.forEach((a) => {
      a.setAttribute("aria-current", a.getAttribute("href") === `#${id}` ? "true" : "false");
    });
    updateProgress();
  }

  navLinks.forEach((a) => {
    a.addEventListener("click", () => {
      const id = a.getAttribute("href").replace("#", "");
      markStepVisited(id);
    });
  });

  if ("IntersectionObserver" in window) {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            markStepVisited(entry.target.id);
          }
        });
      },
      { rootMargin: "-25% 0px -60% 0px" }
    );
    sections.forEach((s) => obs.observe(s));
  }
  window.addEventListener("scroll", () => {
    if (window.scrollY < 120) {
      markStepVisited("introduccion");
    }
  }, { passive: true });
  updateProgress();
})();
