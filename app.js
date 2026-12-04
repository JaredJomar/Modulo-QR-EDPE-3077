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

  // ==================== 4. RETO INDIVIDUAL Y CERTIFICADO ====================
  const finalQuestions = [
    { domain: "Anatomía", prompt: "En el comedor del recinto, un aviso ofrece un descuento por QR. Antes de revisar el enlace, ¿qué patrón te ayuda a orientar la cuadrícula?", options: ["Los tres patrones grandes de las esquinas.", "La zona de silencio blanca.", "Los módulos de datos del centro."], correct: 0, why: "Los patrones de posición permiten localizar y orientar la matriz QR." },
    { domain: "Anatomía", prompt: "El código está rodeado por texto y gráficos. ¿Qué evidencia indica que puede costar leer sus límites?", options: ["La zona de silencio de cuatro módulos está despejada.", "No queda una zona de silencio clara alrededor de la matriz.", "Los módulos oscuros y claros tienen buen contraste."], correct: 1, why: "La zona de silencio separa el código de los elementos del fondo." },
    { domain: "Anatomía", prompt: "El lector calcula el tamaño de los módulos en la cuadrícula. ¿Qué patrón alternado le sirve de referencia?", options: ["Los patrones de temporización.", "El logotipo del comercio.", "El texto impreso junto al aviso."], correct: 0, why: "Los patrones de temporización ayudan a calcular el espaciado de filas y columnas." },
    { domain: "Codificación", prompt: "Al explicar la matriz QR del aviso, ¿qué descripción representa mejor el mensaje?", options: ["Cada cuadrito equivale exactamente a una letra.", "El mensaje se codifica como datos distribuidos en módulos.", "El teléfono descarga las letras desde el fabricante."], correct: 1, why: "Los módulos representan datos codificados; no hay una letra por cuadrito." },
    { domain: "Codificación", prompt: "¿Hace falta internet para que la cámara lea la cuadrícula?", options: ["Sí, toda lectura ocurre en el servidor del sitio web.", "No. El teléfono puede decodificar la imagen; internet puede hacer falta después para abrir el destino.", "Sí, excepto cuando el QR está impreso en papel."], correct: 1, why: "La lectura ocurre en el teléfono; abrir un enlace requiere conexión." },
    { domain: "Codificación", prompt: "¿Qué aporta la corrección de errores a la matriz del QR?", options: ["Añade datos redundantes para recuperar parte de la información dañada.", "Garantiza que cualquier QR funcione aunque se cubra una esquina.", "Comprueba que el destino web sea seguro."], correct: 0, why: "La redundancia ayuda a reconstruir datos, pero no garantiza que todo daño sea recuperable." },
    { domain: "Codificación", prompt: "El QR del aviso tiene una mancha moderada en el centro y sus patrones de posición están intactos. ¿Qué concluyes?", options: ["Puede leerse si el daño queda dentro de la capacidad de corrección; conviene probarlo.", "El nivel de corrección convierte el enlace en uno confiable.", "Ningún QR con una mancha puede leerse."], correct: 0, why: "La recuperación depende del nivel y de dónde y cuánto daño haya; los porcentajes son aproximados." },
    { domain: "Seguridad", prompt: "La vista previa del aviso muestra un dominio acortado que no coincide con el comercio anunciado. ¿Qué haces?", options: ["Abres el enlace para averiguar si es legítimo.", "Ingresas datos para comprobar quién administra la página.", "No lo abres; buscas el sitio oficial por separado."], correct: 2, why: "Verifica el dominio por una vía independiente y no ingreses datos en destinos dudosos." },
    { domain: "Seguridad", prompt: "¿Cuál señal física amerita detenerse antes de usar el QR del comedor?", options: ["Hay buen contraste entre módulos y fondo.", "Una calcomanía parece cubrir el código impreso originalmente.", "La dirección coincide con el sitio oficial esperado."], correct: 1, why: "Una calcomanía superpuesta puede sustituir el destino original por uno malicioso." },
    { domain: "Seguridad", prompt: "La vista previa lleva a un formulario de pago. ¿Qué haces antes de continuar?", options: ["Revisas el dominio y confirmas por una vía oficial que corresponde al servicio esperado.", "Confías en el QR porque está en un establecimiento conocido.", "Lo escaneas varias veces hasta que desaparezca la advertencia."], correct: 0, why: "La vista previa y la verificación del dominio ayudan a detectar destinos inesperados." }
  ];
  const quizContainer = document.getElementById("finalQuizContainer");
  const finishQuizBtn = document.getElementById("finishQuizBtn");
  const quizResult = document.getElementById("quizResult");
  const studentName = document.getElementById("studentName");
  const certificatePanel = document.getElementById("certificatePanel");
  const quizState = finalQuestions.map(() => ({ attempts: 0, done: false, points: 0, answer: "", history: [] }));

  function updateFinishQuizButton() {
    if (finishQuizBtn) finishQuizBtn.disabled = !studentName.value.trim() || quizState.some((item) => !item.done);
  }

  if (quizContainer) {
    finalQuestions.forEach((question, index) => {
      const card = document.createElement("div");
      card.className = "quiz-question case-card";
      const heading = document.createElement("h4");
      heading.textContent = "Pregunta " + (index + 1) + " · 10 puntos";
      const prompt = document.createElement("p");
      prompt.textContent = question.prompt;
      const group = document.createElement("div");
      group.className = "case-options";
      group.setAttribute("role", "group");
      group.setAttribute("aria-label", "Opciones de la pregunta " + (index + 1));
      const feedback = document.createElement("div");
      feedback.className = "feedback";
      feedback.setAttribute("aria-live", "polite");
      question.options.forEach((option, optionIndex) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "opt-btn";
        button.textContent = option;
        button.addEventListener("click", () => {
          const item = quizState[index];
          if (item.done) return;
          item.attempts += 1;
          item.answer = option;
          const attemptRecord = { attempt: item.attempts, answer: option, outcome: "incorrecta", points: 0 };
          item.history.push(attemptRecord);
          group.querySelectorAll(".opt-btn").forEach((node) => node.setAttribute("aria-pressed", "false"));
          button.setAttribute("aria-pressed", "true");
          if (optionIndex === question.correct) {
            item.done = true;
            item.points = item.attempts === 1 ? 10 : 5;
            attemptRecord.outcome = "correcta";
            attemptRecord.points = item.points;
            feedback.className = "feedback ok";
            feedback.textContent = "Correcto. " + question.why + " Puntaje: " + item.points + "/10.";
            group.querySelectorAll(".opt-btn").forEach((node) => node.disabled = true);
          } else if (item.attempts < 2) {
            button.disabled = true;
            button.setAttribute("aria-pressed", "false");
            feedback.className = "feedback bad";
            feedback.textContent = "Esa opción no es correcta. Revisa el contenido y prueba una vez más.";
          } else {
            item.done = true;
            feedback.className = "feedback bad";
            feedback.textContent = "No sumas puntos en esta pregunta. " + question.why;
            group.querySelectorAll(".opt-btn").forEach((node) => node.disabled = true);
          }
          markStepVisited("evaluacion");
          updateFinishQuizButton();
        });
        group.appendChild(button);
      });
      card.append(heading, prompt, group, feedback);
      quizContainer.appendChild(card);
    });
  }

  const camilaCase = document.getElementById("camilaCase");
  if (camilaCase) {
    const answers = [
      { text: "Abrir el enlace para comprobar si el premio es real.", ok: false },
      { text: "Ingresar su contraseña para ver la página completa.", ok: false },
      { text: "No abrirlo; buscar el sitio oficial por separado y avisar de la calcomanía.", ok: true }
    ];
    const group = document.createElement("div");
    group.className = "case-options";
    group.setAttribute("role", "group");
    group.setAttribute("aria-label", "Elige qué debe hacer Camila");
    const feedback = document.createElement("div");
    feedback.className = "feedback";
    feedback.setAttribute("aria-live", "polite");
    answers.forEach((answer) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "opt-btn";
      button.textContent = answer.text;
      button.addEventListener("click", () => {
        group.querySelectorAll(".opt-btn").forEach((node) => node.disabled = true);
        button.setAttribute("aria-pressed", "true");
        feedback.className = "feedback " + (answer.ok ? "ok" : "bad");
        feedback.textContent = answer.ok ? "Correcto. Confirma el destino por una vía oficial y evita ingresar datos en un enlace inesperado." : "No es seguro. No abras un destino dudoso ni ingreses credenciales; busca el sitio oficial por separado.";
        markStepVisited("interaccion");
      });
      group.appendChild(button);
    });
    camilaCase.append(group, feedback);
  }

  if (studentName) studentName.addEventListener("input", updateFinishQuizButton);
  if (finishQuizBtn) {
    finishQuizBtn.addEventListener("click", () => {
      const score = quizState.reduce((sum, item) => sum + item.points, 0);
      const domainScores = { Anatomía: 0, Codificación: 0, Seguridad: 0 };
      finalQuestions.forEach((question, index) => { domainScores[question.domain] += quizState[index].points; });
      const criterionMinimums = { Anatomía: 18, Codificación: 24, Seguridad: 18 };
      const criterionExcellent = { Anatomía: 27, Codificación: 36, Seguridad: 27 };
      const criterionCompetent = { Anatomía: 24, Codificación: 32, Seguridad: 24 };
      const certificateUnlocked = score >= 80 && Object.entries(domainScores).every(([domain, points]) => points >= criterionMinimums[domain]);
      const name = studentName.value.trim().replace(/\s+/g, " ");
      quizResult.className = "feedback " + (certificateUnlocked ? "ok" : "bad");
      if (certificateUnlocked) {
        quizResult.textContent = "Puntuación: " + score + "/100. Alcanzaste el mínimo En desarrollo en cada criterio; ya puedes guardar tu certificado.";
      } else if (score < 80) {
        quizResult.textContent = "Puntuación: " + score + "/100. Necesitas 80 puntos y al menos nivel En desarrollo en cada criterio. Repasa el contenido y reinicia el quiz.";
      } else {
        quizResult.textContent = "Puntuación: " + score + "/100. El total alcanza 80, pero necesitas al menos 18/30 en Anatomía, 24/40 en Codificación y 18/30 en Seguridad. Repasa y reinicia el quiz.";
      }
      const decisionRecord = document.getElementById("decisionRecord");
      document.getElementById("decisionRecordSummary").textContent = `Escenario del comedor · Estudiante: ${name} · Resultado: ${score}/100 · ${new Intl.DateTimeFormat("es-PR", { day: "numeric", month: "long", year: "numeric" }).format(new Date())}`;
      const criteria = document.getElementById("decisionRecordCriteria");
      criteria.replaceChildren();
      Object.entries(domainScores).forEach(([domain, points]) => {
        const p = document.createElement("p");
        const maximum = domain === "Codificación" ? 40 : 30;
        const level = points >= criterionExcellent[domain] ? "Excelente" : points >= criterionCompetent[domain] ? "Competente" : points >= criterionMinimums[domain] ? "En desarrollo" : "Inicial";
        p.textContent = `${domain}: ${points}/${maximum} · nivel ${level} · mínimo para certificado: ${criterionMinimums[domain]}.`;
        criteria.appendChild(p);
      });
      const answersList = document.getElementById("decisionRecordAnswers");
      answersList.replaceChildren();
      finalQuestions.forEach((question, index) => {
        const li = document.createElement("li");
        li.textContent = `${question.domain} — resultado de la pregunta: ${quizState[index].points}/10. ${question.why}`;
        const attemptList = document.createElement("ul");
        quizState[index].history.forEach((entry) => {
          const attemptItem = document.createElement("li");
          attemptItem.textContent = `Intento ${entry.attempt}: ${entry.answer} — ${entry.outcome} · ${entry.points} puntos.`;
          attemptList.appendChild(attemptItem);
        });
        li.appendChild(attemptList);
        answersList.appendChild(li);
      });
      decisionRecord.hidden = false;
      if (certificateUnlocked) {
        const now = new Date();
        const date = new Intl.DateTimeFormat("es-PR", { day: "numeric", month: "long", year: "numeric" }).format(now);
        const dateCode = now.getFullYear().toString() + String(now.getMonth() + 1).padStart(2, "0") + String(now.getDate()).padStart(2, "0");
        document.getElementById("certificateName").textContent = name;
        document.getElementById("certificateScore").textContent = "Puntuación obtenida: " + score + " de 100 puntos";
        document.getElementById("certificateDate").textContent = "Fecha de finalización: " + date;
        document.getElementById("certificateId").textContent = "Folio: EDPE14-" + dateCode + "-" + Math.random().toString(36).slice(2, 7).toUpperCase();
        certificatePanel.hidden = false;
        finishQuizBtn.disabled = true;
      } else {
        const retry = document.createElement("button");
        retry.type = "button";
        retry.className = "btn";
        retry.textContent = "Reiniciar quiz";
        retry.addEventListener("click", () => window.location.reload());
        quizResult.appendChild(retry);
        finishQuizBtn.disabled = true;
      }
      markStepVisited("evaluacion");
    });
  }
  const printCertificateBtn = document.getElementById("printCertificateBtn");
  if (printCertificateBtn) printCertificateBtn.addEventListener("click", () => {
    document.body.classList.add("print-certificate");
    window.print();
  });
  const printDecisionRecordBtn = document.getElementById("printDecisionRecordBtn");
  if (printDecisionRecordBtn) printDecisionRecordBtn.addEventListener("click", () => {
    document.body.classList.add("print-decision-record");
    window.print();
  });
  window.addEventListener("afterprint", () => document.body.classList.remove("print-certificate", "print-decision-record"));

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
