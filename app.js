/* ==========================================================================
   Heat on the Move — Grade 7 Science
   Interactive lesson logic, simulations, sorting game and quiz.

   TEACHER SETUP
   Paste your Google Apps Script Web App URL (ends in /exec) into
   CONFIG.sheetsEndpoint below. See README.md and google-apps-script/Code.gs.
   ========================================================================== */

(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     Configuration
     ------------------------------------------------------------------------ */

  const CONFIG = {
    // Example: "https://script.google.com/macros/s/AKfycb.../exec"
    sheetsEndpoint: ""
  };

  const STORAGE_KEY = "heat-on-the-move-v1";
  const LAB_IDS = ["conduction", "convection", "radiation"];
  const REDUCE_MOTION = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  // Used only for client-side scoring and immediate feedback.
  // The same answer key is in google-apps-script/Code.gs. Keep them in sync.
  const QUIZ = [
    {
      question: "A metal spoon sits in a bowl of hot soup. The handle becomes warm. Which process moves heat along the spoon?",
      options: ["Conduction", "Convection", "Radiation", "Evaporation"],
      answer: 0,
      explanation: "The spoon is a solid. Hot particles at one end bump into their neighbors and pass energy along. That is conduction."
    },
    {
      question: "Which statement best describes convection?",
      options: [
        "Heat travels as waves through empty space.",
        "Heat moves as warmer fluid rises and cooler fluid sinks.",
        "Heat moves through touching particles without moving them.",
        "Heat moves from a cooler object to a warmer object."
      ],
      answer: 1,
      explanation: "Convection happens in liquids and gases. Warm fluid rises because it is less dense, and cooler, denser fluid sinks."
    },
    {
      question: "Heat from the Sun reaches Earth across space. Why is this possible?",
      options: [
        "Space is a good conductor.",
        "Convection currents carry heat through space.",
        "Radiation travels as waves and needs no matter.",
        "Gravity pulls the heat toward Earth."
      ],
      answer: 2,
      explanation: "Space is mostly empty. Radiation carries energy as infrared waves, so it does not need a solid, liquid or gas to travel through."
    },
    {
      question: "Why does warm air rise?",
      options: [
        "Its particles gain mass.",
        "It is less dense than cooler air.",
        "It is pushed down by radiation.",
        "Its particles stop moving."
      ],
      answer: 1,
      explanation: "When air is heated, it expands. The same mass takes up more space, so warm air is less dense and rises above cooler, denser air."
    },
    {
      question: "You heat one end of a metal rod. What happens to the particles in the rod?",
      options: [
        "They travel from the hot end to the cold end.",
        "They stay in place and vibrate faster, passing energy to their neighbors.",
        "They turn into a liquid and flow.",
        "They move from the cold end to the hot end."
      ],
      answer: 1,
      explanation: "In a solid, particles vibrate in place. Heated particles vibrate faster and bump into slower neighbors, passing energy along. The particles themselves do not travel along the rod."
    },
    {
      question: "Two mugs of warm water sit in bright sunlight. One is matte black and one is shiny silver. Which one warms faster, and why?",
      options: [
        "The shiny mug, because it reflects more radiation.",
        "The matte black mug, because it absorbs more radiation.",
        "Both warm at the same rate, because both are already warm.",
        "Neither, because radiation cannot pass through glass."
      ],
      answer: 1,
      explanation: "Matte black surfaces absorb more infrared radiation. Shiny silver surfaces reflect more of it, so they absorb less."
    },
    {
      question: "A pot of water is heated from below. Which sentence describes what happens next?",
      options: [
        "Warm water at the bottom sinks, and cool water at the top rises.",
        "Warm water at the bottom rises, and cooler water at the top sinks.",
        "All the water stays still while heat moves only by radiation.",
        "Only the surface of the water gets hot."
      ],
      answer: 1,
      explanation: "Warm water at the bottom expands and becomes less dense, so it rises. Cooler, denser water at the top sinks. This loop is a convection current."
    },
    {
      question: "Which example is mainly heat transfer by radiation?",
      options: [
        "A hot pan warms a pancake touching it.",
        "Boiling water makes pasta move in circles.",
        "You feel warmth from a campfire on your face.",
        "A metal bench feels cold when you sit on it."
      ],
      answer: 2,
      explanation: "Warmth from the fire reaches your face as infrared waves. Your face does not touch the fire, and no fluid has to carry the heat."
    },
    {
      question: "Which material is the best conductor of heat?",
      options: ["Wood", "Plastic", "Air", "Metal"],
      answer: 3,
      explanation: "Metals are good conductors. Their particles pass energy along quickly, so heat moves through metal faster than through wood, plastic or air."
    },
    {
      question: "Why is a wooden spoon safer than a metal spoon for stirring hot soup?",
      options: [
        "Wood is a better conductor, so it stays cool.",
        "Wood reflects all infrared waves.",
        "Wood is an insulator, so it conducts heat slowly.",
        "Wood makes convection currents."
      ],
      answer: 2,
      explanation: "Wood is an insulator. It slows heat down, so the handle of a wooden spoon stays cooler than the handle of a metal spoon."
    },
    {
      question: "A pot has a plastic handle. Why does the handle stay cooler than the pot?",
      options: [
        "Plastic is a good conductor and pushes heat away.",
        "Plastic produces cold energy.",
        "Plastic stops convection in the air.",
        "Plastic is an insulator and slows heat transfer."
      ],
      answer: 3,
      explanation: "Plastic is an insulator. Heat from the hot pot passes through it slowly, so the handle stays cool enough to hold."
    },
    {
      question: "You stand across a room from a heater and feel warm. Which process warms your face?",
      options: ["Conduction", "Radiation", "Convection", "Insulation"],
      answer: 1,
      explanation: "The heater gives off infrared waves. They travel through the air and warm your skin without touching you. That is radiation."
    },
    {
      question: "Why do people wear light-coloured clothes in hot weather?",
      options: [
        "Light colours absorb more infrared radiation.",
        "Light colours are good conductors.",
        "Light colours stop convection.",
        "Light colours reflect more infrared radiation."
      ],
      answer: 3,
      explanation: "Light colours reflect more infrared radiation from the Sun. They absorb less, so they help you stay cooler than dark clothes."
    },
    {
      question: "Which surface absorbs the most infrared radiation?",
      options: ["Shiny silver", "Matte white", "A mirror", "Matte black"],
      answer: 3,
      explanation: "Matte black surfaces absorb the most infrared radiation. Shiny and light surfaces reflect more of it."
    },
    {
      question: "A hot-air balloon rises when the air inside is heated. What happens to the air inside?",
      options: [
        "It becomes denser and sinks.",
        "It stops moving and stays still.",
        "It becomes less dense and rises.",
        "It turns into a solid."
      ],
      answer: 2,
      explanation: "The burner heats the air. The warm air expands and becomes less dense than the cooler air outside, so it rises and lifts the balloon."
    },
    {
      question: "Why is the upstairs floor of a house often warmer than the ground floor?",
      options: [
        "Warm air rises and cool air sinks.",
        "Heat travels up through the floor by conduction only.",
        "Cold air rises and warm air sinks.",
        "Radiation cannot reach the ground floor."
      ],
      answer: 0,
      explanation: "Heated air becomes less dense and rises to the upper floor. Cooler, denser air sinks to the lower floor. This is convection."
    },
    {
      question: "A metal bench feels colder than a wooden bench in the same room. Why?",
      options: [
        "The metal bench is actually at a lower temperature.",
        "The wooden bench produces heat.",
        "Wood is a better conductor than metal.",
        "Metal conducts heat away from your hand faster."
      ],
      answer: 3,
      explanation: "Both benches are at the same room temperature. Metal is a good conductor, so it pulls heat out of your skin faster. That makes it feel colder."
    },
    {
      question: "Which of these is an example of convection?",
      options: [
        "A pan warming a pancake that touches it.",
        "Sunlight warming a rock.",
        "Warmth from a fire reaching your hands.",
        "A sea breeze moving cool air toward the land."
      ],
      answer: 3,
      explanation: "A sea breeze moves air from one place to another. Warm air over the land rises, and cooler air from the sea moves in. Moving air carries the heat, so this is convection."
    },
    {
      question: "Which statement about radiation is true?",
      options: [
        "It needs a liquid to travel.",
        "It travels as infrared waves and needs no matter.",
        "It only moves from cold to hot.",
        "It is the same as nuclear radiation."
      ],
      answer: 1,
      explanation: "Radiation carries heat as infrared waves. It needs no solid, liquid or gas, so it can travel through a vacuum. In this lesson, radiation does not mean nuclear radiation."
    },
    {
      question: "Two objects reach the same temperature. What happens to the heat flow between them?",
      options: [
        "Heat keeps moving from the warmer object to the cooler one.",
        "Heat moves from the cooler object to the warmer one.",
        "Heat stops flowing between them because they are at the same temperature.",
        "Both objects lose all their energy."
      ],
      answer: 2,
      explanation: "Heat moves from a warmer object to a cooler object. When both objects reach the same temperature, there is no more net heat flow between them."
    }
  ];

  const SORT_CARDS = [
    { id: "s1", text: "A metal spoon in hot soup gets warm.", answer: "conduction" },
    { id: "s2", text: "Warm water rises from the bottom of a heated pot.", answer: "convection" },
    { id: "s3", text: "The Sun warms your face on a sunny day.", answer: "radiation" },
    { id: "s4", text: "A pan handle gets hot, even though it never touches the stove.", answer: "conduction" },
    { id: "s5", text: "Warm air rises from a radiator while cool air sinks.", answer: "convection" },
    { id: "s6", text: "A campfire warms your hands from across the circle.", answer: "radiation" },
    { id: "s7", text: "An ice cube melts in your hand.", answer: "conduction" },
    { id: "s8", text: "Boiling soup moves in rolling circles in a pot.", answer: "convection" },
    { id: "s9", text: "A microwave oven heats a bowl of leftovers.", answer: "radiation" },
    { id: "s10", text: "A hot iron warms a shirt when it touches the cloth.", answer: "conduction" },
    { id: "s11", text: "Cool air from the sea moves in toward the warm land.", answer: "convection" },
    { id: "s12", text: "A hot toaster warms your hand without touching it.", answer: "radiation" }
  ];

  // Activity 1: Heat Detective. Each case has its own set of options.
  const DETECTIVE = [
    {
      title: "The warm spoon",
      scenario: "A metal spoon sits in a cup of hot cocoa. After one minute, the handle feels warm. How did heat reach the handle?",
      options: ["Conduction", "Convection", "Radiation"],
      answer: 0,
      explanation: "The spoon is a solid. Hot particles at the bowl end bump into their neighbors and pass energy along the spoon. This is conduction."
    },
    {
      title: "The moving soup",
      scenario: "A pot of soup is heating on a stove. The soup moves in slow circles. What makes the soup move?",
      options: ["The spoon stirs it", "Warm soup rises and cooler soup sinks", "Radiation pushes the soup"],
      answer: 1,
      explanation: "Heat from the stove warms the soup at the bottom. The warm soup becomes less dense and rises. Cooler, denser soup sinks. This loop is a convection current."
    },
    {
      title: "Cold air, warm face",
      scenario: "You sit near a bonfire on a cold night. The air around you is cold, but your face feels warm. How does the heat reach your face?",
      options: ["Conduction through the air", "Convection through the air", "Radiation as infrared waves"],
      answer: 2,
      explanation: "The fire sends out infrared waves. They travel through the air and warm your skin without touching the fire. This is radiation."
    },
    {
      title: "Two benches",
      scenario: "A metal bench and a wooden bench sit side by side in the same room. You touch both. The metal bench feels colder. Why?",
      options: ["The metal bench is at a lower temperature", "Metal takes heat from your skin faster", "Wood makes cold energy"],
      answer: 1,
      explanation: "Both benches are at the same room temperature. Metal is a good conductor, so heat leaves your skin faster. That makes the metal feel colder."
    },
    {
      title: "Two cups in the Sun",
      scenario: "Two cups of water sit in bright sunlight. One cup is matte black. The other cup is shiny silver. Which cup warms faster?",
      options: ["The shiny silver cup, because it reflects more radiation", "The matte black cup, because it absorbs more radiation", "Both cups warm at the same rate"],
      answer: 1,
      explanation: "Matte black surfaces absorb more infrared radiation from the Sun. Shiny silver surfaces reflect more of it, so they absorb less."
    }
  ];

  // Activity 2: Order the Loop. SEQUENCE_START is the order shown in the pool.
  const SEQUENCE_STEPS = [
    { id: "seq1", text: "Heat warms the water at the bottom of the pot." },
    { id: "seq2", text: "The warm water expands and becomes less dense." },
    { id: "seq3", text: "The warm water rises to the top of the pot." },
    { id: "seq4", text: "The warm water cools and becomes denser." },
    { id: "seq5", text: "The cooler, denser water sinks to the bottom." },
    { id: "seq6", text: "The water is heated again, and the loop repeats." }
  ];
  const SEQUENCE_START = ["seq3", "seq1", "seq5", "seq2", "seq6", "seq4"];

  const BIN_LABELS = {
    conduction: "Conduction",
    convection: "Convection",
    radiation: "Radiation"
  };

  const $ = (selector, root) => (root || document).querySelector(selector);
  const $$ = (selector, root) => Array.from((root || document).querySelectorAll(selector));
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const round = (value) => Math.round(value);

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (character) => {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character];
    });
  }

  function makeId() {
    try {
      if (window.crypto && typeof window.crypto.randomUUID === "function") {
        return window.crypto.randomUUID();
      }
    } catch (error) {
      // Fall through to the backup generator.
    }
    return "attempt-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 12);
  }

  const endpointOverride = new URLSearchParams(window.location.search).get("api");
  const endpointCandidate = (endpointOverride || CONFIG.sheetsEndpoint || "").trim();
  const SHEETS_ENDPOINT = /^https?:\/\//i.test(endpointCandidate) && !/YOUR_|PASTE_|EXAMPLE_/i.test(endpointCandidate)
    ? endpointCandidate
    : "";

  /* ------------------------------------------------------------------------
     State and local storage
     ------------------------------------------------------------------------ */

  function freshQuiz() {
    return {
      index: 0,
      selected: null,
      checked: new Array(QUIZ.length).fill(null),
      completed: false,
      resultsSeen: false,
      attemptId: makeId(),
      submitted: false,
      synced: false,
      serverScore: null
    };
  }

  function defaultState() {
    return {
      version: 1,
      name: "",
      className: "",
      labs: { conduction: false, convection: false, radiation: false },
      activeLab: "conduction",
      sort: { placements: {}, checked: false },
      sortCompleted: false,
      detective: { answers: [] },
      sequence: { placed: [] },
      quiz: freshQuiz(),
      timeSpentSeconds: 0
    };
  }

  let storageOk = true;

  function readState() {
    const base = defaultState();
    let raw = null;

    try {
      raw = window.localStorage.getItem(STORAGE_KEY);
    } catch (error) {
      storageOk = false;
      return base;
    }

    if (!raw) return base;

    let saved;
    try {
      saved = JSON.parse(raw);
    } catch (error) {
      return base;
    }
    if (!saved || typeof saved !== "object") return base;

    base.name = typeof saved.name === "string" ? saved.name.slice(0, 80) : "";
    base.className = typeof saved.className === "string" ? saved.className.slice(0, 60) : "";

    if (saved.labs && typeof saved.labs === "object") {
      LAB_IDS.forEach((lab) => {
        base.labs[lab] = saved.labs[lab] === true;
      });
    }
    base.activeLab = LAB_IDS.includes(saved.activeLab) ? saved.activeLab : "conduction";

    if (saved.sort && typeof saved.sort === "object" && saved.sort.placements && typeof saved.sort.placements === "object") {
      const validIds = new Set(SORT_CARDS.map((card) => card.id));
      Object.keys(saved.sort.placements).forEach((id) => {
        const bin = saved.sort.placements[id];
        if (validIds.has(id) && LAB_IDS.includes(bin)) {
          base.sort.placements[id] = bin;
        }
      });
      base.sort.checked = saved.sort.checked === true;
    }
    base.sortCompleted = saved.sortCompleted === true;

    if (saved.detective && typeof saved.detective === "object" && Array.isArray(saved.detective.answers)) {
      const answers = [];
      for (let i = 0; i < DETECTIVE.length; i += 1) {
        const value = saved.detective.answers[i];
        if (!Number.isInteger(value) || value < 0 || value >= DETECTIVE[i].options.length) break;
        answers.push(value);
      }
      base.detective.answers = answers;
    }

    if (saved.sequence && typeof saved.sequence === "object" && Array.isArray(saved.sequence.placed)) {
      const placed = [];
      for (let i = 0; i < SEQUENCE_STEPS.length; i += 1) {
        if (saved.sequence.placed[i] !== SEQUENCE_STEPS[i].id) break;
        placed.push(SEQUENCE_STEPS[i].id);
      }
      base.sequence.placed = placed;
    }

    if (saved.quiz && typeof saved.quiz === "object") {
      const quiz = saved.quiz;
      const savedChecked = Array.isArray(quiz.checked) ? quiz.checked : [];
      base.quiz.checked = QUIZ.map((question, index) => {
        const value = savedChecked[index];
        return Number.isInteger(value) && value >= 0 && value < question.options.length ? value : null;
      });

      const savedIndex = Number(quiz.index);
      base.quiz.index = Number.isInteger(savedIndex) ? clamp(savedIndex, 0, QUIZ.length - 1) : 0;

      const currentOptions = QUIZ[base.quiz.index].options.length;
      base.quiz.selected = Number.isInteger(quiz.selected) && quiz.selected >= 0 && quiz.selected < currentOptions
        ? quiz.selected
        : null;

      base.quiz.completed = quiz.completed === true && base.quiz.checked.every((value) => value !== null);
      base.quiz.resultsSeen = quiz.resultsSeen === true || base.quiz.completed;
      base.quiz.attemptId = typeof quiz.attemptId === "string" && quiz.attemptId.length >= 6 && quiz.attemptId.length <= 90
        ? quiz.attemptId
        : makeId();
      base.quiz.submitted = quiz.submitted === true && base.quiz.completed;
      base.quiz.synced = quiz.synced === true && base.quiz.submitted;
      base.quiz.serverScore = Number.isInteger(quiz.serverScore) ? quiz.serverScore : null;

      if (base.quiz.completed) {
        base.quiz.selected = null;
      }
    }

    const savedTime = Number(saved.timeSpentSeconds);
    base.timeSpentSeconds = Number.isFinite(savedTime) ? clamp(Math.floor(savedTime), 0, 86400) : 0;

    return base;
  }

  let state = readState();

  // If results were saved locally before the teacher added an endpoint, allow sending now.
  if (SHEETS_ENDPOINT && state.quiz.submitted && !state.quiz.synced) {
    state.quiz.submitted = false;
  }

  const savePill = $("#savePill");
  const saveText = $("#saveText");
  let saveStatus = "local";

  const SAVE_COPY = {
    local: { text: "Saved on this device", title: "Your progress is saved in this browser. Google Sheets is not connected yet." },
    ready: { text: "Google Sheets ready", title: "Your progress is saved in this browser. Results can be sent to Google Sheets." },
    sending: { text: "Sending…", title: "Sending your results to Google Sheets." },
    synced: { text: "Sent to Google Sheets", title: "Your results were sent to your teacher's Google Sheet." },
    error: { text: "Saved locally — retry send", title: "Sending failed. Your answers are saved in this browser. Try again." },
    notsaved: { text: "Not saved in this browser", title: "This browser is not saving your progress. Finish the lesson in one sitting." }
  };

  function setSaveStatus(status) {
    if (!SAVE_COPY[status]) status = "local";
    saveStatus = status;
    savePill.dataset.state = status;
    saveText.textContent = SAVE_COPY[status].text;
    savePill.title = SAVE_COPY[status].title;
    savePill.setAttribute("aria-label", SAVE_COPY[status].title);
  }

  function persist() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      if (!storageOk) {
        storageOk = true;
        if (saveStatus === "notsaved") setSaveStatus(SHEETS_ENDPOINT ? "ready" : "local");
      }
    } catch (error) {
      storageOk = false;
      if (saveStatus !== "sending" && saveStatus !== "synced") setSaveStatus("notsaved");
    }
  }

  /* ------------------------------------------------------------------------
     Progress
     ------------------------------------------------------------------------ */

  const progressPercent = $("#progressPercent");
  const progressMiniBar = $("#progressMiniBar");
  const progressPill = $("#progressPill");

  function computeProgress() {
    let progress = 0;
    LAB_IDS.forEach((lab) => {
      if (state.labs[lab]) progress += 15;
    });
    if (state.sortCompleted) progress += 20;
    if (state.quiz.resultsSeen) progress += 35;
    return Math.min(100, progress);
  }

  function updateProgress() {
    const progress = computeProgress();
    progressPercent.textContent = progress + "%";
    progressMiniBar.style.width = progress + "%";
    progressPill.classList.toggle("is-complete", progress === 100);
    progressPill.setAttribute("aria-label", "Lesson progress: " + progress + " percent");
    progressPill.title = progress === 100 ? "Mission complete! Lesson progress: 100%" : "Lesson progress";
  }

  function markLabExplored(lab) {
    if (!LAB_IDS.includes(lab) || state.labs[lab]) return;
    state.labs[lab] = true;
    const tab = document.getElementById("tab-" + lab);
    if (tab) tab.classList.add("is-explored");
    persist();
    updateProgress();
  }

  /* ------------------------------------------------------------------------
     Canvas helpers
     ------------------------------------------------------------------------ */

  const STAGE_W = 760;
  const STAGE_H = 330;

  function roundedPath(ctx, x, y, width, height, radius) {
    const r = Math.min(radius, width / 2, height / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + width, y, x + width, y + height, r);
    ctx.arcTo(x + width, y + height, x, y + height, r);
    ctx.arcTo(x, y + height, x, y, r);
    ctx.arcTo(x, y, x + width, y, r);
    ctx.closePath();
  }

  function fitCanvas(canvas, ctx) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return false;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(2, round(rect.width * dpr));
    const height = Math.max(2, round(rect.width * (STAGE_H / STAGE_W) * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    return true;
  }

  function beginCanvas(canvas, ctx) {
    if (!canvas.width || !canvas.height) return false;
    ctx.setTransform(canvas.width / STAGE_W, 0, 0, canvas.height / STAGE_H, 0, 0);
    ctx.clearRect(0, 0, STAGE_W, STAGE_H);
    ctx.fillStyle = "#0d1226";
    ctx.fillRect(0, 0, STAGE_W, STAGE_H);

    ctx.save();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.035)";
    ctx.lineWidth = 1;
    for (let x = 76; x < STAGE_W; x += 76) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, STAGE_H);
      ctx.stroke();
    }
    for (let y = 55; y < STAGE_H; y += 55) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(STAGE_W, y);
      ctx.stroke();
    }
    ctx.restore();
    return true;
  }

  const THERMAL_STOPS = [
    { at: 0, rgb: [103, 199, 242] },
    { at: 0.32, rgb: [255, 214, 102] },
    { at: 0.64, rgb: [255, 148, 62] },
    { at: 1, rgb: [255, 82, 62] }
  ];

  function thermalRgb(value) {
    const t = clamp(value, 0, 1);
    let lower = THERMAL_STOPS[0];
    let upper = THERMAL_STOPS[THERMAL_STOPS.length - 1];
    for (let i = 0; i < THERMAL_STOPS.length - 1; i += 1) {
      if (t >= THERMAL_STOPS[i].at && t <= THERMAL_STOPS[i + 1].at) {
        lower = THERMAL_STOPS[i];
        upper = THERMAL_STOPS[i + 1];
        break;
      }
    }
    const span = upper.at - lower.at || 1;
    const u = clamp((t - lower.at) / span, 0, 1);
    return [
      round(lower.rgb[0] + (upper.rgb[0] - lower.rgb[0]) * u),
      round(lower.rgb[1] + (upper.rgb[1] - lower.rgb[1]) * u),
      round(lower.rgb[2] + (upper.rgb[2] - lower.rgb[2]) * u)
    ];
  }

  function thermalColor(value, alpha) {
    const rgb = thermalRgb(value);
    return "rgba(" + rgb[0] + ", " + rgb[1] + ", " + rgb[2] + ", " + (alpha === undefined ? 1 : alpha) + ")";
  }

  function setTextIfChanged(element, text) {
    if (element && element.textContent !== text) element.textContent = text;
  }

  function setStageStatus(element, stateKey, text) {
    if (!element) return;
    const key = stateKey || "idle";
    const label = element.querySelector("span");
    if (element.dataset.state !== key) element.dataset.state = key;
    if (label) setTextIfChanged(label, text);
  }

  function setTempText(element, celsius) {
    setTextIfChanged(element, Math.round(celsius) + "°C");
  }

  /* ------------------------------------------------------------------------
     Lab tabs
     ------------------------------------------------------------------------ */

  const labTabs = $$(".lab-tab");
  const labPanels = $$(".lab-panel");

  function fitLabCanvas(lab) {
    if (lab === "conduction") fitCanvas(condCanvas, condCtx);
    else if (lab === "convection") fitCanvas(convCanvas, convCtx);
    else if (lab === "radiation") fitCanvas(radCanvas, radCtx);
  }

  function setActiveLab(lab, options) {
    const opts = options || {};
    if (!LAB_IDS.includes(lab)) lab = "conduction";
    state.activeLab = lab;

    labTabs.forEach((tab) => {
      const isActive = tab.dataset.lab === lab;
      tab.classList.toggle("is-active", isActive);
      tab.setAttribute("aria-selected", isActive ? "true" : "false");
      tab.tabIndex = isActive ? 0 : -1;
    });

    labPanels.forEach((panel) => {
      const isActive = panel.id === "panel-" + lab;
      panel.classList.toggle("is-active", isActive);
      panel.hidden = !isActive;
    });

    window.requestAnimationFrame(() => fitLabCanvas(lab));
    if (opts.persist !== false) persist();
  }

  labTabs.forEach((tab, index) => {
    tab.addEventListener("click", () => setActiveLab(tab.dataset.lab));
    tab.addEventListener("keydown", (event) => {
      let nextIndex = null;
      if (event.key === "ArrowRight" || event.key === "ArrowDown") nextIndex = (index + 1) % labTabs.length;
      if (event.key === "ArrowLeft" || event.key === "ArrowUp") nextIndex = (index - 1 + labTabs.length) % labTabs.length;
      if (event.key === "Home") nextIndex = 0;
      if (event.key === "End") nextIndex = labTabs.length - 1;
      if (nextIndex === null) return;
      event.preventDefault();
      const nextTab = labTabs[nextIndex];
      setActiveLab(nextTab.dataset.lab);
      nextTab.focus();
    });
  });

  /* ------------------------------------------------------------------------
     Lab 1 — Conduction
     ------------------------------------------------------------------------ */

  const condCanvas = $("#conductionCanvas");
  const condCtx = condCanvas.getContext("2d");
  const condStatus = $("#conductionStatus");
  const condHeatBtn = $("#conductionHeatBtn");
  const condHeatLabel = $("#conductionHeatLabel");
  const condResetBtn = $("#conductionResetBtn");
  const condNote = $("#conductionNote");
  const condTempEls = [$("#tempLeft"), $("#tempMid"), $("#tempRight")];

  const MATERIALS = {
    metal: {
      label: "Metal",
      speed: 0.42,
      base: "#334155",
      note: "Metal is a great conductor. Energy passes quickly from particle to particle."
    },
    glass: {
      label: "Glass",
      speed: 0.21,
      base: "#2c4a6b",
      note: "Glass conducts heat more slowly than metal."
    },
    plastic: {
      label: "Plastic",
      speed: 0.105,
      base: "#40325c",
      note: "Plastic is an insulator. Heat creeps through it slowly."
    },
    wood: {
      label: "Wood",
      speed: 0.08,
      base: "#4a3828",
      note: "Wood is an insulator. It takes a long time for heat to travel through it."
    }
  };

  const COND = {
    count: 48,
    temps: new Float32Array(48),
    front: 0,
    heatOn: false,
    material: "metal",
    reached: false,
    time: 0,
    particles: []
  };

  (function makeConductionParticles() {
    for (let row = 0; row < 4; row += 1) {
      for (let column = 0; column < 9; column += 1) {
        COND.particles.push({
          u: (column + 0.5) / 9,
          v: (row + 0.5) / 4,
          phase: Math.random() * Math.PI * 2
        });
      }
    }
  })();

  function averageCells(center) {
    let sum = 0;
    let count = 0;
    for (let i = center - 1; i <= center + 1; i += 1) {
      if (i >= 0 && i < COND.count) {
        sum += COND.temps[i];
        count += 1;
      }
    }
    return count ? sum / count : 0;
  }

  function condTemperatures() {
    return [
      22 + averageCells(1) * 68,
      22 + averageCells(Math.floor(COND.count / 2)) * 68,
      22 + averageCells(COND.count - 2) * 68
    ];
  }

  function condReachedNote(material) {
    if (material === "metal") {
      return "Whoosh! Heat reached the far end quickly. Metals are good conductors: energy passes easily from particle to particle.";
    }
    if (material === "glass") {
      return "Heat reached the far end, but more slowly than in metal. Glass is a poorer conductor than metal.";
    }
    if (material === "plastic") {
      return "Heat finally reached the far end. Plastic is an insulator, so it slowed the energy down a lot.";
    }
    return "Heat took a long time to reach the far end. Wood is an insulator, so it slows heat down.";
  }

  function resetConduction(options) {
    const opts = options || {};
    COND.temps.fill(0);
    COND.front = 0;
    COND.heatOn = false;
    COND.reached = false;
    condHeatLabel.textContent = "Add heat";
    setStageStatus(condStatus, "idle", "Ready");
    if (opts.note !== false) {
      condNote.textContent = "Pick a material, then add heat to the left end. Watch how fast the energy travels.";
    }
    updateConductionReadouts();
  }

  function setConductionHeat(on) {
    COND.heatOn = on;
    condHeatLabel.textContent = on ? "Pause heat" : "Add heat";
    if (on) {
      markLabExplored("conduction");
      condNote.textContent = "Watch the left end. Heated particles vibrate faster and bump into their slower neighbors.";
    } else if (COND.reached) {
      condNote.textContent = "Heat is off. The rod is cooling down. Press Add heat to watch the energy move again.";
    } else {
      condNote.textContent = "Heat is off. The rod is cooling down. Press Add heat to start again.";
    }
  }

  function setConductionMaterial(material, options) {
    const opts = options || {};
    if (!MATERIALS[material]) return;
    COND.material = material;
    $$(".mat-btn").forEach((button) => {
      const active = button.dataset.material === material;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });
    resetConduction({ note: false });
    if (opts.note !== false) {
      condNote.textContent = "You chose " + MATERIALS[material].label.toLowerCase() + ". " + MATERIALS[material].note + " Press Add heat to test it.";
    }
  }

  function updateConductionReadouts() {
    const temps = condTemperatures();
    temps.forEach((value, index) => setTempText(condTempEls[index], value));
  }

  function updateConduction(dt) {
    COND.time += dt;

    if (COND.heatOn) {
      COND.front = Math.min(1.2, COND.front + MATERIALS[COND.material].speed * dt);
    }

    for (let i = 0; i < COND.count; i += 1) {
      const x = i / (COND.count - 1);
      const target = COND.heatOn ? clamp((COND.front - x) / 0.16, 0, 1) * (1 - 0.12 * x) : 0;
      const rate = COND.heatOn ? 3.6 : 0.5;
      COND.temps[i] += (target - COND.temps[i]) * Math.min(1, rate * dt);
    }

    updateConductionReadouts();

    if (COND.heatOn && !COND.reached && COND.front >= 1.2 && COND.temps[COND.count - 1] > 0.8) {
      COND.reached = true;
      condNote.textContent = condReachedNote(COND.material);
    }

    let statusKey = "idle";
    let statusText = "Ready";
    if (COND.heatOn && COND.reached) {
      statusKey = "done";
      statusText = "Heat reached the far end";
    } else if (COND.heatOn) {
      statusKey = "hot";
      statusText = "Heating…";
    } else if (COND.temps[0] > 0.12 || COND.temps[COND.count - 1] > 0.04) {
      statusKey = "cool";
      statusText = "Cooling down";
    }
    setStageStatus(condStatus, statusKey, statusText);
  }

  function drawFlame(ctx, x, baseY, size, time, phase) {
    const flicker = 1 + Math.sin(time * 10 + phase) * 0.1 + Math.sin(time * 17 + phase * 2) * 0.05;
    ctx.save();
    ctx.translate(x, baseY);
    ctx.scale(1, flicker);

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-size * 0.95, -size * 0.35, -size * 0.4, -size * 0.8, 0, -size * 1.55);
    ctx.bezierCurveTo(size * 0.45, -size * 0.8, size * 0.95, -size * 0.35, 0, 0);
    ctx.fillStyle = "#fb7a2d";
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(0, -1);
    ctx.bezierCurveTo(-size * 0.5, -size * 0.35, -size * 0.22, -size * 0.65, 0, -size * 1.02);
    ctx.bezierCurveTo(size * 0.25, -size * 0.65, size * 0.5, -size * 0.35, 0, -1);
    ctx.fillStyle = "#fde047";
    ctx.fill();
    ctx.restore();
  }

  function drawConduction() {
    const ctx = condCtx;
    if (!beginCanvas(condCanvas, ctx)) return;

    const time = COND.time;
    const material = MATERIALS[COND.material];
    const rod = { x: 88, y: 118, w: 596, h: 104, r: 30 };

    if (COND.heatOn) {
      const glow = ctx.createRadialGradient(62, 170, 4, 62, 170, 165);
      glow.addColorStop(0, "rgba(255, 150, 60, 0.42)");
      glow.addColorStop(1, "rgba(255, 150, 60, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 10, 310, 315);
    }

    ctx.font = '800 10.5px "Nunito Sans", sans-serif';
    ctx.fillStyle = "#8ea3c7";
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.fillText("HEAT SOURCE", 24, 38);
    ctx.textAlign = "center";
    ctx.fillText(material.label.toUpperCase() + " ROD", 386, 38);
    ctx.textAlign = "right";
    ctx.fillText("ENERGY MOVES →", 734, 38);

    // Rod base
    roundedPath(ctx, rod.x, rod.y, rod.w, rod.h, rod.r);
    ctx.fillStyle = material.base;
    ctx.fill();

    // Heat map clipped to the rod
    ctx.save();
    roundedPath(ctx, rod.x, rod.y, rod.w, rod.h, rod.r);
    ctx.clip();
    const cellWidth = rod.w / COND.count;
    for (let i = 0; i < COND.count; i += 1) {
      const energy = COND.temps[i];
      if (energy > 0.012) {
        ctx.fillStyle = thermalColor(energy * 0.92, Math.min(0.9, 0.2 + energy * 0.72));
        ctx.fillRect(rod.x + i * cellWidth - 0.5, rod.y, cellWidth + 1, rod.h);
      }
    }
    const shade = ctx.createLinearGradient(0, rod.y, 0, rod.y + rod.h);
    shade.addColorStop(0, "rgba(255, 255, 255, 0.1)");
    shade.addColorStop(0.45, "rgba(255, 255, 255, 0)");
    shade.addColorStop(1, "rgba(0, 0, 0, 0.24)");
    ctx.fillStyle = shade;
    ctx.fillRect(rod.x, rod.y, rod.w, rod.h);
    ctx.restore();

    roundedPath(ctx, rod.x, rod.y, rod.w, rod.h, rod.r);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.24)";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Particles vibrate in place; higher energy means larger vibration.
    const jitterFactor = REDUCE_MOTION ? 0.25 : 1;
    for (let i = 0; i < COND.particles.length; i += 1) {
      const particle = COND.particles[i];
      const baseX = rod.x + 20 + particle.u * (rod.w - 40);
      const baseY = rod.y + 16 + particle.v * (rod.h - 32);
      const cellIndex = clamp(Math.floor(particle.u * (COND.count - 1)), 0, COND.count - 1);
      const energy = COND.temps[cellIndex];
      const amplitude = (0.8 + 3.8 * energy) * jitterFactor;
      const jx = Math.sin(time * (7 + 20 * energy) + particle.phase) * amplitude;
      const jy = Math.cos(time * (6 + 18 * energy) + particle.phase * 1.6) * amplitude * 0.9;
      const radius = 5.2 + energy * 1.5;
      ctx.beginPath();
      ctx.arc(baseX + jx, baseY + jy, radius, 0, Math.PI * 2);
      ctx.fillStyle = thermalColor(energy, 1);
      ctx.fill();
    }

    // Heat source
    if (COND.heatOn) {
      drawFlame(ctx, 36, 208, 17, time, 0);
      drawFlame(ctx, 56, 210, 23, time, 1.7);
      drawFlame(ctx, 76, 208, 17, time, 3.1);
    } else {
      ctx.fillStyle = "rgba(148, 163, 184, 0.38)";
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath();
        ctx.arc(44 + i * 13, 204, 3.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.font = '700 10px "Nunito Sans", sans-serif';
      ctx.fillStyle = "#7b8fb5";
      ctx.textAlign = "center";
      ctx.fillText("off", 56, 222);
    }

    // Direction arrow and caption
    ctx.strokeStyle = "rgba(255, 176, 32, 0.5)";
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(112, 262);
    ctx.lineTo(650, 262);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(642, 256);
    ctx.lineTo(650, 262);
    ctx.lineTo(642, 268);
    ctx.stroke();
    ctx.font = '800 10px "Nunito Sans", sans-serif';
    ctx.fillStyle = "rgba(255, 176, 32, 0.8)";
    ctx.textAlign = "center";
    ctx.fillText("ENERGY", 380, 251);

    ctx.font = '700 12px "Nunito Sans", sans-serif';
    ctx.fillStyle = "#93a4c6";
    ctx.textAlign = "center";
    ctx.fillText("Particles stay in place. Energy passes along.", 386, 301);
  }

  condHeatBtn.addEventListener("click", () => setConductionHeat(!COND.heatOn));
  condResetBtn.addEventListener("click", () => resetConduction());
  $$(".mat-btn").forEach((button) => {
    button.addEventListener("click", () => setConductionMaterial(button.dataset.material));
  });

  /* ------------------------------------------------------------------------
     Lab 2 — Convection
     ------------------------------------------------------------------------ */

  const convCanvas = $("#convectionCanvas");
  const convCtx = convCanvas.getContext("2d");
  const convStatus = $("#convectionStatus");
  const convHeatBtn = $("#convectionHeatBtn");
  const convHeatLabel = $("#convectionHeatLabel");
  const convResetBtn = $("#convectionResetBtn");
  const convNote = $("#convectionNote");
  const convTopTemp = $("#convTopTemp");
  const convBottomTemp = $("#convBottomTemp");

  const CONV = {
    time: 0,
    heatOn: false,
    heatLevel: 0,
    heatTime: 0,
    deepNote: false,
    particles: []
  };

  (function makeConvectionParticles() {
    for (let i = 0; i < 46; i += 1) {
      CONV.particles.push({
        loop: i % 2,
        phase: Math.random() * Math.PI * 2,
        speed: 0.7 + Math.random() * 0.38,
        radius: 2.6 + Math.random() * 1.8,
        alpha: 0.72 + Math.random() * 0.25
      });
    }
  })();

  function resetConvection(options) {
    const opts = options || {};
    CONV.heatOn = false;
    CONV.heatLevel = 0;
    CONV.heatTime = 0;
    CONV.deepNote = false;
    convHeatLabel.textContent = "Turn on heat";
    setStageStatus(convStatus, "idle", "Ready");
    convTopTemp.textContent = "22°C";
    convBottomTemp.textContent = "22°C";
    if (opts.note !== false) {
      convNote.textContent = "Turn on the heat and follow one particle all the way around its loop.";
    }
  }

  function setConvectionHeat(on) {
    CONV.heatOn = on;
    convHeatLabel.textContent = on ? "Turn off heat" : "Turn on heat";
    if (on) {
      CONV.heatTime = 0;
      CONV.deepNote = false;
      markLabExplored("convection");
      convNote.textContent = "Heat from below warms the water at the bottom. Watch closely: where does the warm water go?";
    } else {
      convNote.textContent = "Heat is off. The water is cooling, and the convection current is slowing down.";
    }
  }

  function updateConvection(dt) {
    CONV.time += dt;

    if (CONV.heatOn) {
      CONV.heatLevel += (1 - CONV.heatLevel) * Math.min(1, 1.1 * dt);
      CONV.heatTime += dt;
      if (!CONV.deepNote && CONV.heatTime > 2.6) {
        CONV.deepNote = true;
        if (CONV.heatOn) {
          convNote.textContent = "Follow one particle. It rises in the warm middle, moves across the top, then sinks as it cools. That loop is a convection current.";
        }
      }
    } else {
      CONV.heatLevel += (0 - CONV.heatLevel) * Math.min(1, 0.5 * dt);
      CONV.heatTime = 0;
      if (CONV.heatLevel < 0.002) CONV.heatLevel = 0;
    }

    const movement = CONV.heatOn || CONV.heatLevel > 0.02 ? 0.12 + 0.88 * CONV.heatLevel : 0;
    for (let i = 0; i < CONV.particles.length; i += 1) {
      const particle = CONV.particles[i];
      particle.phase += particle.speed * movement * dt;
    }

    setTempText(convTopTemp, 22 + CONV.heatLevel * 15);
    setTempText(convBottomTemp, 22 + CONV.heatLevel * 48);

    let statusKey = "idle";
    let statusText = "Ready";
    if (CONV.heatOn && CONV.heatLevel > 0.65) {
      statusKey = "done";
      statusText = "Convection current";
    } else if (CONV.heatOn) {
      statusKey = "hot";
      statusText = "Warming up…";
    } else if (CONV.heatLevel > 0.05) {
      statusKey = "cool";
      statusText = "Cooling down";
    }
    setStageStatus(convStatus, statusKey, statusText);
  }

  function drawConvection() {
    const ctx = convCtx;
    if (!beginCanvas(convCanvas, ctx)) return;

    const level = CONV.heatLevel;
    const time = CONV.time;

    // Top labels
    ctx.font = '800 10px "Nunito Sans", sans-serif';
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.fillStyle = "#7dd3fc";
    ctx.fillText("↓ COOLER WATER SINKS", 22, 31);
    ctx.textAlign = "center";
    ctx.fillStyle = "#8ea3c7";
    ctx.fillText("CONVECTION CURRENT", 380, 31);
    ctx.textAlign = "right";
    ctx.fillStyle = "#fdba74";
    ctx.fillText("WARM WATER RISES ↑", 738, 31);

    // Warm glow around the bottom of the beaker
    if (level > 0.02) {
      const glow = ctx.createRadialGradient(380, 306, 8, 380, 306, 225);
      glow.addColorStop(0, "rgba(251, 146, 60, " + (0.34 * level) + ")");
      glow.addColorStop(1, "rgba(251, 146, 60, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(150, 150, 470, 180);
    }

    // Water
    ctx.save();
    roundedPath(ctx, 254, 112, 252, 182, 22);
    ctx.clip();
    ctx.fillStyle = "#0e2a45";
    ctx.fillRect(254, 112, 252, 182);

    const waterGradient = ctx.createLinearGradient(0, 112, 0, 294);
    waterGradient.addColorStop(0, "rgba(56, 189, 248, " + (0.22 + 0.14 * level) + ")");
    waterGradient.addColorStop(0.55, "rgba(30, 94, 150, 0.32)");
    waterGradient.addColorStop(1, "rgba(251, 146, 60, " + (0.2 + 0.5 * level) + ")");
    ctx.fillStyle = waterGradient;
    ctx.fillRect(254, 112, 252, 182);

    const bottomGlow = ctx.createRadialGradient(380, 300, 8, 380, 300, 150);
    bottomGlow.addColorStop(0, "rgba(255, 147, 60, " + (0.75 * level) + ")");
    bottomGlow.addColorStop(1, "rgba(255, 147, 60, 0)");
    ctx.fillStyle = bottomGlow;
    ctx.fillRect(254, 112, 252, 182);

    // Guide loops
    ctx.strokeStyle = "rgba(255, 255, 255, " + (0.1 + 0.08 * level) + ")";
    ctx.lineWidth = 1.4;
    ctx.setLineDash([4, 7]);
    ctx.beginPath();
    ctx.ellipse(324, 201, 48, 62, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(436, 201, 48, 62, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Moving water particles follow two convection cells
    for (let i = 0; i < CONV.particles.length; i += 1) {
      const particle = CONV.particles[i];
      const cx = particle.loop === 0 ? 324 : 436;
      const x = cx + 48 * Math.cos(particle.phase);
      const y = particle.loop === 0
        ? 201 - 62 * Math.sin(particle.phase)
        : 201 + 62 * Math.sin(particle.phase);
      const depth = clamp((y - 139) / 124, 0, 1);
      const warm = clamp(depth * (0.25 + 0.75 * level), 0, 1);
      ctx.beginPath();
      ctx.arc(x, y, particle.radius, 0, Math.PI * 2);
      ctx.fillStyle = thermalColor(0.06 + warm * 0.84, particle.alpha);
      ctx.fill();
    }
    ctx.restore();

    // Water surface
    ctx.beginPath();
    ctx.moveTo(258, 112);
    ctx.quadraticCurveTo(380, 106 + Math.sin(time * 1.6) * 1.2, 502, 112);
    ctx.strokeStyle = "rgba(186, 230, 253, 0.55)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Beaker glass outline
    ctx.save();
    ctx.strokeStyle = "rgba(226, 239, 255, 0.4)";
    ctx.lineWidth = 2.4;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(236, 58);
    ctx.lineTo(524, 58);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(242, 58);
    ctx.lineTo(242, 278);
    ctx.quadraticCurveTo(242, 300, 264, 300);
    ctx.lineTo(496, 300);
    ctx.quadraticCurveTo(518, 300, 518, 278);
    ctx.lineTo(518, 58);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(252, 84);
    ctx.lineTo(252, 276);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(508, 84);
    ctx.lineTo(508, 276);
    ctx.stroke();
    ctx.restore();

    // Burner base
    roundedPath(ctx, 218, 318, 324, 9, 5);
    ctx.fillStyle = "#222a4d";
    ctx.fill();

    // Flames under the beaker
    if (level > 0.03) {
      const flameScale = 0.55 + 0.45 * level;
      [294, 328, 362, 396, 430, 464].forEach((x, index) => {
        drawFlame(ctx, x, 317, (8.5 + (index % 2) * 1.4) * flameScale, time, index * 1.3);
      });
    } else {
      ctx.fillStyle = "rgba(148, 163, 184, 0.35)";
      [322, 380, 438].forEach((x) => {
        ctx.beginPath();
        ctx.arc(x, 313, 3, 0, Math.PI * 2);
        ctx.fill();
      });
    }
  }

  convHeatBtn.addEventListener("click", () => setConvectionHeat(!CONV.heatOn));
  convResetBtn.addEventListener("click", () => resetConvection());

  /* ------------------------------------------------------------------------
     Lab 3 — Radiation
     ------------------------------------------------------------------------ */

  const radCanvas = $("#radiationCanvas");
  const radCtx = radCanvas.getContext("2d");
  const radStatus = $("#radiationStatus");
  const radLampBtn = $("#radiationLampBtn");
  const radLampLabel = $("#radiationLampLabel");
  const radResetBtn = $("#radiationResetBtn");
  const radNote = $("#radiationNote");
  const radTemp = $("#radiationTemp");
  const radSurfaceOut = $("#radiationSurfaceOut");
  const radDistance = $("#radiationDistance");
  const radDistanceOut = $("#radiationDistanceOut");
  const radVacuum = $("#radiationVacuum");

  const SURFACES = {
    black: { label: "Matte black", absorb: 1.0 },
    white: { label: "White", absorb: 0.62 },
    silver: { label: "Shiny silver", absorb: 0.28 }
  };

  const RAD = {
    time: 0,
    lampOn: false,
    distance: 2,
    surface: "black",
    vacuum: false,
    tempC: 22,
    power: 0,
    steady: false
  };

  function radiationTarget() {
    if (!RAD.lampOn) return 22;
    const distanceFactor = 1 / Math.pow(RAD.distance, 1.15);
    return 22 + 52 * distanceFactor * SURFACES[RAD.surface].absorb;
  }

  function resetRadiation(options) {
    const opts = options || {};
    RAD.lampOn = false;
    RAD.distance = 2;
    RAD.surface = "black";
    RAD.vacuum = false;
    RAD.tempC = 22;
    RAD.power = 0;
    RAD.steady = false;

    radLampLabel.textContent = "Turn on lamp";
    radDistance.value = "2";
    radDistanceOut.textContent = "2 m";
    radVacuum.checked = false;
    radSurfaceOut.textContent = SURFACES.black.label;
    radTemp.textContent = "22°C";
    $$(".surface-btn").forEach((button) => {
      const active = button.dataset.surface === "black";
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });
    setStageStatus(radStatus, "idle", "Ready");

    if (opts.note !== false) {
      radNote.textContent = "Turn on the lamp. Then test distance, surface colour and a vacuum.";
    }
  }

  function setRadiationLamp(on) {
    RAD.lampOn = on;
    RAD.steady = false;
    radLampLabel.textContent = on ? "Turn off lamp" : "Turn on lamp";
    if (on) {
      markLabExplored("radiation");
      radNote.textContent = "Infrared waves leave the lamp and travel to the plate. The plate absorbs them and warms up.";
    } else {
      radNote.textContent = "Lamp is off. The plate is cooling down. Turn the lamp on to compare surfaces and distances.";
    }
  }

  function setRadiationSurface(surface) {
    if (!SURFACES[surface]) return;
    RAD.surface = surface;
    RAD.steady = false;
    $$(".surface-btn").forEach((button) => {
      const active = button.dataset.surface === surface;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });
    radSurfaceOut.textContent = SURFACES[surface].label;

    if (surface === "black") {
      radNote.textContent = RAD.lampOn
        ? "Matte black absorbs the most radiation, so it warms the fastest."
        : "Matte black absorbs the most radiation. Turn on the lamp to test it.";
    } else if (surface === "white") {
      radNote.textContent = RAD.lampOn
        ? "A white surface reflects more radiation than matte black, so it stays cooler."
        : "You chose white. Turn on the lamp to test how much radiation it absorbs.";
    } else {
      radNote.textContent = RAD.lampOn
        ? "Shiny silver reflects most of the infrared waves, so it warms the slowest."
        : "You chose shiny silver. Turn on the lamp to test how much radiation it reflects.";
    }
  }

  function radiationDistanceNote(distance) {
    if (distance === 1) return "Close to the lamp, the plate receives more radiation and gets hotter.";
    if (distance >= 4) return "Farther from the lamp, the plate receives less radiation and stays cooler.";
    return "Distance changed. Watch the thermometer as the plate warms or cools.";
  }

  function updateRadiation(dt) {
    RAD.time += dt;
    const target = radiationTarget();

    RAD.power += ((RAD.lampOn ? 1 : 0) - RAD.power) * Math.min(1, 2.6 * dt);
    RAD.tempC += (target - RAD.tempC) * Math.min(1, 1.7 * dt);
    if (!RAD.lampOn && RAD.tempC < 22.05) RAD.tempC = 22;

    const close = Math.abs(RAD.tempC - target) < 0.35;
    let statusKey = "idle";
    let statusText = "Ready";

    if (!RAD.lampOn) {
      RAD.steady = false;
      if (RAD.tempC > 23.5) {
        statusKey = "cool";
        statusText = "Cooling down";
      }
    } else if (close) {
      RAD.steady = true;
      statusKey = "done";
      statusText = "Steady temperature";
    } else if (RAD.tempC > target) {
      RAD.steady = false;
      statusKey = "cool";
      statusText = "Cooling down";
    } else {
      RAD.steady = false;
      statusKey = "hot";
      statusText = "Warming up…";
    }
    setStageStatus(radStatus, statusKey, statusText);
    setTempText(radTemp, RAD.tempC);
  }

  function drawWaveRay(ctx, sx, sy, ex, ey, time, alpha, phaseOffset) {
    const dx = ex - sx;
    const dy = ey - sy;
    const length = Math.hypot(dx, dy) || 1;
    const px = -dy / length;
    const py = dx / length;
    const steps = 46;

    ctx.beginPath();
    for (let i = 0; i <= steps; i += 1) {
      const s = i / steps;
      const taper = Math.min(1, s * 5, (1 - s) * 5);
      const wave = Math.sin(s * length * 0.1 - time * 7 + phaseOffset) * 5.2 * taper;
      const x = sx + dx * s + px * wave;
      const y = sy + dy * s + py * wave;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = "rgba(255, 177, 84, " + alpha + ")";
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    ctx.stroke();
  }

  function drawRadiation() {
    const ctx = radCtx;
    if (!beginCanvas(radCanvas, ctx)) return;

    const time = RAD.time;
    const rx = 372 + RAD.distance * 46; // plate's left edge
    const plate = { x: rx, y: 130, w: 24, h: 116, r: 8 };
    const thermo = { x: rx + 56, y: 104, w: 18, h: 148 };
    const warmth = clamp((RAD.tempC - 22) / 46, 0, 1);

    // Floor
    ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(44, 302);
    ctx.lineTo(732, 302);
    ctx.stroke();

    // Top caption
    ctx.font = '800 10px "Nunito Sans", sans-serif';
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.fillStyle = "#8ea3c7";
    ctx.fillText("INFRARED WAVES", 24, 31);

    // Vacuum chamber
    if (RAD.vacuum) {
      const chamber = { x: 188, y: 78, w: rx + 92 - 188, h: 224, r: 24 };
      roundedPath(ctx, chamber.x, chamber.y, chamber.w, chamber.h, chamber.r);
      ctx.fillStyle = "rgba(125, 211, 252, 0.055)";
      ctx.fill();
      ctx.strokeStyle = "rgba(147, 197, 253, 0.42)";
      ctx.lineWidth = 2;
      ctx.stroke();
      roundedPath(ctx, chamber.x + 8, chamber.y + 12, 5, chamber.h - 34, 3);
      ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
      ctx.fill();
      ctx.font = '800 9.5px "Nunito Sans", sans-serif';
      ctx.textAlign = "left";
      ctx.fillStyle = "#93c5fd";
      ctx.fillText("VACUUM · NO AIR", chamber.x + 18, chamber.y + 21);
    }

    // Waves travel from lamp to plate
    if (RAD.power > 0.01) {
      for (let k = 0; k < 5; k += 1) {
        const sy = 172 + k * 8;
        const ey = 140 + k * 25;
        const alpha = RAD.power * (0.36 + (k % 2) * 0.12);
        drawWaveRay(ctx, 160, sy, plate.x - 4, ey, time, alpha.toFixed(3), k * 0.95);
      }
    }

    // Lamp stand and housing
    roundedPath(ctx, 104, 234, 16, 68, 6);
    ctx.fillStyle = "#28325a";
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(112, 302, 38, 7, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#20284a";
    ctx.fill();

    ctx.beginPath();
    ctx.arc(112, 190, 52, 0, Math.PI * 2);
    ctx.fillStyle = "#1a2142";
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    const bulb = ctx.createRadialGradient(104, 182, 4, 112, 190, 42);
    bulb.addColorStop(0, "rgba(255, 247, 204, " + (0.22 + 0.78 * RAD.power) + ")");
    bulb.addColorStop(0.55, "rgba(255, 176, 32, " + (0.16 + 0.74 * RAD.power) + ")");
    bulb.addColorStop(1, "rgba(249, 115, 22, " + (0.1 + 0.6 * RAD.power) + ")");
    ctx.beginPath();
    ctx.arc(112, 190, 37, 0, Math.PI * 2);
    ctx.fillStyle = "#232c50";
    ctx.fill();
    ctx.fillStyle = bulb;
    ctx.fill();

    if (RAD.power > 0.02) {
      const halo = ctx.createRadialGradient(150, 190, 6, 150, 190, 130);
      halo.addColorStop(0, "rgba(255, 176, 32, " + (0.34 * RAD.power) + ")");
      halo.addColorStop(1, "rgba(255, 176, 32, 0)");
      ctx.fillStyle = halo;
      ctx.fillRect(20, 60, 260, 260);
    }

    ctx.font = '800 9.5px "Nunito Sans", sans-serif';
    ctx.textAlign = "center";
    ctx.fillStyle = "#8ea3c7";
    ctx.fillText("HEAT LAMP", 112, 320);

    // Warm halo behind the plate
    const haloAlpha = 0.46 * warmth;
    if (haloAlpha > 0.01) {
      const plateHalo = ctx.createRadialGradient(plate.x + 10, plate.y + plate.h / 2, 4, plate.x + 10, plate.y + plate.h / 2, 92);
      plateHalo.addColorStop(0, "rgba(255, 150, 60, " + haloAlpha + ")");
      plateHalo.addColorStop(1, "rgba(255, 150, 60, 0)");
      ctx.fillStyle = plateHalo;
      ctx.fillRect(plate.x - 95, plate.y - 70, 190, plate.h + 140);
    }

    // Surface plate
    const plateBase = { x: plate.x, y: plate.y, w: plate.w, h: plate.h, r: plate.r };
    roundedPath(ctx, plateBase.x, plateBase.y, plateBase.w, plateBase.h, plateBase.r);
    if (RAD.surface === "black") {
      ctx.fillStyle = "#1b2031";
    } else if (RAD.surface === "white") {
      ctx.fillStyle = "#f1ede4";
    } else {
      const metal = ctx.createLinearGradient(plate.x, plate.y, plate.x + plate.w, plate.y);
      metal.addColorStop(0, "#e2e8f0");
      metal.addColorStop(0.3, "#f8fafc");
      metal.addColorStop(0.55, "#94a3b8");
      metal.addColorStop(0.8, "#e2e8f0");
      metal.addColorStop(1, "#64748b");
      ctx.fillStyle = metal;
    }
    ctx.fill();

    // Absorbed heat glow on the plate
    ctx.save();
    roundedPath(ctx, plateBase.x, plateBase.y, plateBase.w, plateBase.h, plateBase.r);
    ctx.clip();
    const absorbed = ctx.createLinearGradient(plate.x, 0, plate.x + plate.w + 8, 0);
    absorbed.addColorStop(0, "rgba(255, 140, 50, " + (0.7 * warmth) + ")");
    absorbed.addColorStop(1, "rgba(255, 140, 50, 0)");
    ctx.fillStyle = absorbed;
    ctx.fillRect(plate.x, plate.y, plate.w + 10, plate.h);
    ctx.restore();

    roundedPath(ctx, plateBase.x, plateBase.y, plateBase.w, plateBase.h, plateBase.r);
    ctx.strokeStyle = RAD.surface === "black" ? "rgba(148, 163, 184, 0.4)" : "rgba(255, 255, 255, 0.42)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Plate stand
    roundedPath(ctx, plate.x + 9, plate.y + plate.h, 6, 302 - plate.y - plate.h, 3);
    ctx.fillStyle = "rgba(148, 163, 184, 0.32)";
    ctx.fill();

    ctx.font = '800 9px "Nunito Sans", sans-serif';
    ctx.textAlign = "center";
    ctx.fillStyle = "#8ea3c7";
    ctx.fillText("SURFACE", plate.x + plate.w / 2, plate.y - 14);

    // Thermometer
    roundedPath(ctx, thermo.x, thermo.y, thermo.w, thermo.h, 9);
    ctx.fillStyle = "#18203d";
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.24)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const level = clamp((RAD.tempC - 18) / 56, 0, 1);
    const liquidBottom = 244;
    const liquidHeight = Math.max(7, level * 132);
    roundedPath(ctx, thermo.x + 5, liquidBottom - liquidHeight, 8, liquidHeight, 4);
    ctx.fillStyle = thermalColor(level * 0.95, 1);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(thermo.x + 9, 260, 13.5, 0, Math.PI * 2);
    ctx.fillStyle = thermalColor(level * 0.95, 1);
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.strokeStyle = "rgba(255, 255, 255, 0.28)";
    ctx.lineWidth = 1.4;
    ctx.lineCap = "round";
    [122, 150, 178, 206, 234].forEach((y, index) => {
      ctx.beginPath();
      ctx.moveTo(thermo.x + 23, y);
      ctx.lineTo(thermo.x + (index % 2 === 0 ? 32 : 28), y);
      ctx.stroke();
    });

    ctx.font = '800 9px "Nunito Sans", sans-serif';
    ctx.textAlign = "center";
    ctx.fillStyle = "#8ea3c7";
    ctx.fillText("THERMOMETER", thermo.x + 9, 88);
  }

  radLampBtn.addEventListener("click", () => setRadiationLamp(!RAD.lampOn));
  radResetBtn.addEventListener("click", () => resetRadiation());
  radDistance.addEventListener("input", () => {
    RAD.distance = clamp(Number(radDistance.value) || 2, 1, 5);
    RAD.steady = false;
    radDistanceOut.textContent = RAD.distance + " m";
  });
  radDistance.addEventListener("change", () => {
    if (RAD.lampOn) radNote.textContent = radiationDistanceNote(RAD.distance);
  });
  $$(".surface-btn").forEach((button) => {
    button.addEventListener("click", () => setRadiationSurface(button.dataset.surface));
  });
  radVacuum.addEventListener("change", () => {
    RAD.vacuum = radVacuum.checked;
    if (RAD.vacuum) {
      radNote.textContent = RAD.lampOn
        ? "The air is gone, but the infrared waves still arrive. Radiation does not need matter to travel."
        : "You removed the air. Turn on the lamp and see if the waves still reach the plate.";
    } else {
      radNote.textContent = RAD.lampOn
        ? "Air is back. The waves still arrive. Radiation can travel through a vacuum and through air."
        : "Air is back. Turn on the lamp to continue testing.";
    }
  });

  /* ------------------------------------------------------------------------
     Simulation loop and canvas fitting
     ------------------------------------------------------------------------ */

  function fitAllCanvases() {
    fitCanvas(condCanvas, condCtx);
    fitCanvas(convCanvas, convCtx);
    fitCanvas(radCanvas, radCtx);
  }

  if ("ResizeObserver" in window) {
    const resizeObserver = new ResizeObserver(() => {
      if (state.activeLab === "conduction") fitCanvas(condCanvas, condCtx);
      else if (state.activeLab === "convection") fitCanvas(convCanvas, convCtx);
      else fitCanvas(radCanvas, radCtx);
    });
    resizeObserver.observe(condCanvas);
    resizeObserver.observe(convCanvas);
    resizeObserver.observe(radCanvas);
  } else {
    window.addEventListener("resize", fitAllCanvases);
  }

  let lastFrame = 0;
  function simulationLoop(timestamp) {
    if (!lastFrame) lastFrame = timestamp;
    const dt = Math.min(0.05, Math.max(0, (timestamp - lastFrame) / 1000));
    lastFrame = timestamp;

    if (state.activeLab === "conduction") {
      updateConduction(dt);
      drawConduction();
    } else if (state.activeLab === "convection") {
      updateConvection(dt);
      drawConvection();
    } else {
      updateRadiation(dt);
      drawRadiation();
    }

    window.requestAnimationFrame(simulationLoop);
  }

  /* ------------------------------------------------------------------------
     Sort it out
     ------------------------------------------------------------------------ */

  const sortShell = $("#sortShell");
  const sortPool = $("#sortPool");
  const sortScorePill = $("#sortScorePill");
  const sortCheckBtn = $("#sortCheckBtn");
  const sortResetBtn = $("#sortResetBtn");
  const sortFeedback = $("#sortFeedback");
  const sortPoolCount = $("#sortPoolCount");
  const sortTray = $("#sortTray");
  const sortTrayText = $("#sortTrayText");
  const sortTrayReturn = $("#sortTrayReturn");
  const sortTrayCancel = $("#sortTrayCancel");

  const SORT_GRIP = '<span class="card-grip" aria-hidden="true"><svg viewBox="0 0 12 16" fill="currentColor"><circle cx="3" cy="4" r="1.4"/><circle cx="9" cy="4" r="1.4"/><circle cx="3" cy="8" r="1.4"/><circle cx="9" cy="8" r="1.4"/><circle cx="3" cy="12" r="1.4"/><circle cx="9" cy="12" r="1.4"/></svg></span>';

  let selectedCardId = null;
  let draggingId = null;
  let sortInView = true;

  function sortCardById(id) {
    return SORT_CARDS.find((card) => card.id === id) || null;
  }

  function countSortCorrect() {
    return SORT_CARDS.filter((card) => state.sort.placements[card.id] === card.answer).length;
  }

  function setSortFeedback(text, type) {
    sortFeedback.textContent = text || "";
    sortFeedback.className = "sort-feedback" + (type ? " is-" + type : "");
  }

  function updateSortTray() {
    const card = selectedCardId ? sortCardById(selectedCardId) : null;
    if (!card || !sortInView) {
      sortTray.hidden = true;
      document.body.classList.remove("tray-open");
      return;
    }
    const bin = state.sort.placements[card.id] || null;
    sortTray.hidden = false;
    sortTrayText.textContent = card.text;
    sortTrayReturn.hidden = !bin;
    $$(".tray-btn", sortTray).forEach((button) => {
      button.classList.toggle("is-current", button.dataset.bin === bin);
      button.setAttribute("aria-pressed", button.dataset.bin === bin ? "true" : "false");
    });
    document.body.classList.add("tray-open");
  }

  function renderSort(options) {
    const opts = options || {};
    const placements = state.sort.placements;
    const drops = {};
    const counts = { conduction: 0, convection: 0, radiation: 0 };
    let placedCount = 0;
    let correctCount = 0;

    $$(".bin-drop", sortShell).forEach((drop) => {
      drops[drop.dataset.bin] = drop;
      $$(".sort-card", drop).forEach((existing) => existing.remove());
    });

    const poolFragment = document.createDocumentFragment();

    SORT_CARDS.forEach((card) => {
      const bin = placements[card.id] || null;
      const isPlaced = !!bin;
      const isCorrect = isPlaced && bin === card.answer;

      if (isPlaced) {
        placedCount += 1;
        counts[bin] += 1;
      }
      if (isCorrect) correctCount += 1;

      const button = document.createElement("button");
      button.type = "button";
      button.className = "sort-card";
      button.dataset.id = card.id;
      button.draggable = true;
      button.setAttribute("aria-pressed", selectedCardId === card.id ? "true" : "false");
      if (selectedCardId === card.id) button.classList.add("is-selected");
      if (isPlaced && state.sort.checked) {
        button.classList.add(isCorrect ? "is-correct" : "is-wrong");
      }

      let ariaLabel = card.text;
      if (isPlaced) ariaLabel += " In the " + BIN_LABELS[bin] + " bin.";
      if (isPlaced && state.sort.checked) ariaLabel += isCorrect ? " Correct." : " Not correct yet.";
      button.setAttribute("aria-label", ariaLabel);

      const statusHTML = isPlaced && state.sort.checked
        ? '<span class="card-status">' + (isCorrect ? "✓ Correct" : "Not quite — move it to another bin.") + "</span>"
        : "";
      button.innerHTML = SORT_GRIP + '<span class="card-body"><span class="card-text">' + escapeHTML(card.text) + "</span>" + statusHTML + "</span>";

      if (isPlaced) drops[bin].appendChild(button);
      else poolFragment.appendChild(button);
    });

    sortPool.innerHTML = "";
    sortPool.appendChild(poolFragment);

    Object.keys(drops).forEach((bin) => {
      const count = counts[bin];
      const countElement = $('[data-count="' + bin + '"]', sortShell);
      if (countElement) countElement.textContent = String(count);
      const hint = $(".drop-hint", drops[bin]);
      if (hint) hint.hidden = count > 0;
    });

    const total = SORT_CARDS.length;
    const allPlaced = placedCount === total;
    const allCorrect = allPlaced && correctCount === total;
    const remaining = total - placedCount;

    sortPoolCount.textContent = remaining === 0 ? "all " + total + " placed" : remaining + (remaining === 1 ? " card left" : " cards left");

    if (state.sort.checked && allPlaced) {
      sortScorePill.textContent = correctCount + " of " + total + " correct";
      sortScorePill.classList.toggle("is-complete", allCorrect);
    } else {
      sortScorePill.textContent = placedCount + " of " + total + " placed";
      sortScorePill.classList.remove("is-complete");
    }

    if (state.sort.checked && allCorrect) {
      sortCheckBtn.disabled = true;
      sortCheckBtn.textContent = "All " + total + " correct";
    } else {
      sortCheckBtn.disabled = !allPlaced;
      sortCheckBtn.textContent = state.sort.checked ? "Check again" : "Check my answers";
    }

    updateSortTray();

    if (opts.focusTray) {
      const firstTrayButton = $(".tray-btn", sortTray);
      if (firstTrayButton) firstTrayButton.focus({ preventScroll: true });
    } else if (opts.focusCheck) {
      if (!sortCheckBtn.disabled) sortCheckBtn.focus({ preventScroll: true });
    } else if (opts.focusId) {
      const target = $('.sort-card[data-id="' + opts.focusId + '"]', sortShell);
      if (target) target.focus({ preventScroll: true });
    }
  }

  function selectSortCard(id, viaKeyboard) {
    if (!sortCardById(id)) return;
    if (selectedCardId === id) {
      selectedCardId = null;
      renderSort({ focusId: id });
      return;
    }
    selectedCardId = id;
    renderSort(viaKeyboard ? { focusTray: true } : { focusId: id });
  }

  function placeSortCard(id, bin) {
    if (!sortCardById(id)) return;
    if (bin !== null && !LAB_IDS.includes(bin)) return;

    if (bin === null) delete state.sort.placements[id];
    else state.sort.placements[id] = bin;

    if (selectedCardId === id) selectedCardId = null;

    if (state.sort.checked) {
      setSortFeedback("Answers updated. Check again when you are ready.", "info");
    } else {
      setSortFeedback("", "");
    }

    persist();

    const allPlaced = SORT_CARDS.every((card) => !!state.sort.placements[card.id]);
    renderSort(allPlaced ? { focusCheck: true } : { focusId: id });
  }

  function checkSort() {
    const total = SORT_CARDS.length;
    const allPlaced = SORT_CARDS.every((card) => !!state.sort.placements[card.id]);
    if (!allPlaced) {
      setSortFeedback("Place all " + total + " cards first.", "info");
      return;
    }

    state.sort.checked = true;
    const correct = countSortCorrect();

    if (correct === total) {
      state.sortCompleted = true;
      setSortFeedback("All " + total + " correct! You can spot conduction, convection and radiation.", "success");
    } else {
      setSortFeedback(correct + " of " + total + " correct. Move the red cards to a new bin, then check again.", "error");
    }

    persist();
    updateProgress();
    renderSort();

    if (correct === total) {
      sortFeedback.tabIndex = -1;
      sortFeedback.focus({ preventScroll: true });
    } else {
      sortCheckBtn.focus({ preventScroll: true });
    }
  }

  function resetSort() {
    const hasWork = Object.keys(state.sort.placements).length > 0 || state.sort.checked;
    if (!hasWork) {
      setSortFeedback("The pile is already full. Pick a card to begin.", "info");
      return;
    }
    state.sort = { placements: {}, checked: false };
    selectedCardId = null;
    setSortFeedback("Fresh start! All " + SORT_CARDS.length + " cards are back in the pile.", "info");
    persist();
    renderSort();
    sortPool.scrollIntoView({ behavior: REDUCE_MOTION ? "auto" : "smooth", block: "nearest" });
  }

  sortShell.addEventListener("click", (event) => {
    const card = event.target.closest(".sort-card");
    if (card && sortShell.contains(card)) {
      selectSortCard(card.dataset.id, event.detail === 0);
    }
  });

  sortCheckBtn.addEventListener("click", checkSort);
  sortResetBtn.addEventListener("click", resetSort);

  sortTray.addEventListener("click", (event) => {
    const binButton = event.target.closest("[data-bin]");
    if (binButton) {
      if (selectedCardId) placeSortCard(selectedCardId, binButton.dataset.bin);
      return;
    }
    if (event.target.closest("#sortTrayReturn")) {
      if (selectedCardId) placeSortCard(selectedCardId, null);
      return;
    }
    if (event.target.closest("#sortTrayCancel")) {
      const id = selectedCardId;
      selectedCardId = null;
      if (id) renderSort({ focusId: id });
      else updateSortTray();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && selectedCardId) {
      const id = selectedCardId;
      selectedCardId = null;
      renderSort({ focusId: id });
    }
  });

  // Drag and drop (mouse / trackpad). Click or tap works everywhere too.
  sortShell.addEventListener("dragstart", (event) => {
    const card = event.target.closest(".sort-card");
    if (!card) return;
    draggingId = card.dataset.id;
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = "move";
      try {
        event.dataTransfer.setData("text/plain", draggingId);
      } catch (error) {
        // Some browsers restrict dataTransfer access; draggingId still works.
      }
    }
    window.requestAnimationFrame(() => card.classList.add("is-dragging"));
  });

  sortShell.addEventListener("dragend", () => {
    draggingId = null;
    $$(".bin-drop", sortShell).forEach((drop) => drop.classList.remove("is-over"));
    $$(".sort-card.is-dragging", sortShell).forEach((card) => card.classList.remove("is-dragging"));
  });

  sortShell.addEventListener("dragover", (event) => {
    const drop = event.target.closest(".bin-drop");
    if (!drop || !draggingId) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
    $$(".bin-drop", sortShell).forEach((other) => other.classList.toggle("is-over", other === drop));
  });

  sortShell.addEventListener("dragleave", (event) => {
    const drop = event.target.closest(".bin-drop");
    if (drop && !drop.contains(event.relatedTarget)) drop.classList.remove("is-over");
  });

  sortShell.addEventListener("drop", (event) => {
    const drop = event.target.closest(".bin-drop");
    if (!drop) return;
    event.preventDefault();
    let id = draggingId;
    if (!id && event.dataTransfer) {
      try {
        id = event.dataTransfer.getData("text/plain");
      } catch (error) {
        id = null;
      }
    }
    draggingId = null;
    $$(".bin-drop", sortShell).forEach((other) => other.classList.remove("is-over"));
    if (id) placeSortCard(id, drop.dataset.bin);
  });

  if ("IntersectionObserver" in window) {
    const sortObserver = new IntersectionObserver((entries) => {
      sortInView = entries[0].isIntersecting;
      updateSortTray();
    }, { threshold: 0.06 });
    sortObserver.observe(sortShell);
  }

  /* ------------------------------------------------------------------------
     Activity 1 — Heat Detective
     ------------------------------------------------------------------------ */

  const detectiveCount = $("#detectiveCount");
  const detectiveCase = $("#detectiveCase");
  const detectiveDone = $("#detectiveDone");
  const detectiveTitle = $("#detectiveTitle");
  const detectiveScenario = $("#detectiveScenario");
  const detectiveOptions = $("#detectiveOptions");
  const detectiveFeedback = $("#detectiveFeedback");
  const detectiveFeedbackIcon = $("#detectiveFeedbackIcon");
  const detectiveFeedbackTitle = $("#detectiveFeedbackTitle");
  const detectiveFeedbackText = $("#detectiveFeedbackText");
  const detectiveNextBtn = $("#detectiveNextBtn");
  const detectiveDoneTitle = $("#detectiveDoneTitle");
  const detectiveDoneText = $("#detectiveDoneText");
  const detectiveResetBtn = $("#detectiveResetBtn");

  function detectiveDoneCopy(correct, total) {
    if (correct === total) {
      return {
        title: "Case closed, detective!",
        text: "You solved all " + total + " cases. You can explain conduction, convection and radiation like a pro."
      };
    }
    if (correct >= Math.ceil(total * 0.6)) {
      return {
        title: "Good detective work!",
        text: "You solved " + correct + " of " + total + " cases. Read the feedback again, then play once more to solve them all."
      };
    }
    return {
      title: "Keep investigating.",
      text: "You solved " + correct + " of " + total + " cases. Review the examples and labs, then try the cases again."
    };
  }

  function renderDetective(answeredOption) {
    const answers = state.detective.answers;
    const total = DETECTIVE.length;

    const reviewingAnswer = Number.isInteger(answeredOption) && answeredOption >= 0 && answers.length > 0;

    // Show the summary after "See my score", or when a finished activity is loaded.
    if (answers.length >= total && !reviewingAnswer) {
      const correct = answers.reduce((sum, value, index) => sum + (value === DETECTIVE[index].answer ? 1 : 0), 0);
      const copy = detectiveDoneCopy(correct, total);
      detectiveCase.hidden = true;
      detectiveDone.hidden = false;
      detectiveCount.textContent = "Case closed";
      detectiveCount.classList.toggle("is-complete", true);
      detectiveDoneTitle.textContent = copy.title;
      detectiveDoneText.textContent = copy.text;
      return;
    }

    // When an answer was just chosen, keep showing the case that was answered.
    // Without an answer, show the next unanswered case (or restart at case 1).
    const index = reviewingAnswer ? answers.length - 1 : answers.length;
    const item = DETECTIVE[index];
    const answerIsValid = reviewingAnswer && answeredOption < item.options.length;

    detectiveCase.hidden = false;
    detectiveDone.hidden = true;
    detectiveCount.textContent = "Case " + (index + 1) + " of " + total;
    detectiveCount.classList.remove("is-complete");
    detectiveTitle.textContent = item.title;
    detectiveScenario.textContent = item.scenario;

    detectiveOptions.innerHTML = item.options.map((option, optionIndex) => {
      let className = "option-btn";
      let disabled = "";
      let pressed = "";

      if (answerIsValid) {
        disabled = " disabled";
        if (optionIndex === item.answer) className += " is-correct";
        else if (optionIndex === answeredOption) className += " is-wrong";
        else className += " is-muted";
      } else {
        pressed = ' aria-pressed="false"';
      }

      return '<button type="button" class="' + className + '" data-option="' + optionIndex + '"' + disabled + pressed + ">" +
        '<span class="option-letter" aria-hidden="true">' + String.fromCharCode(65 + optionIndex) + "</span>" +
        "<span>" + escapeHTML(option) + "</span></button>";
    }).join("");

    if (answerIsValid) {
      const isCorrect = answeredOption === item.answer;
      detectiveFeedback.hidden = false;
      detectiveFeedback.className = "quiz-feedback " + (isCorrect ? "is-correct" : "is-wrong");
      detectiveFeedbackIcon.textContent = isCorrect ? "✓" : "✕";
      detectiveFeedbackTitle.textContent = isCorrect ? "Correct!" : "Not quite.";
      detectiveFeedbackText.textContent = item.explanation;
      detectiveNextBtn.hidden = false;
      detectiveNextBtn.textContent = index === total - 1 ? "See my score" : "Next case";
    } else {
      detectiveFeedback.hidden = true;
      detectiveFeedback.className = "quiz-feedback";
      detectiveNextBtn.hidden = true;
    }
  }

  detectiveOptions.addEventListener("click", (event) => {
    const button = event.target.closest(".option-btn");
    if (!button || button.disabled) return;
    const index = state.detective.answers.length;
    if (index >= DETECTIVE.length) return;
    const choice = Number(button.dataset.option);
    if (!Number.isInteger(choice) || choice < 0 || choice >= DETECTIVE[index].options.length) return;

    state.detective.answers.push(choice);
    persist();
    renderDetective(choice);
    detectiveNextBtn.focus({ preventScroll: true });
    ensureQuizVisible(detectiveFeedback);
  });

  detectiveNextBtn.addEventListener("click", () => {
    renderDetective();
    if (state.detective.answers.length >= DETECTIVE.length) {
      detectiveDoneTitle.focus({ preventScroll: true });
      ensureQuizVisible(detectiveDone);
      return;
    }
    const firstOption = $(".option-btn", detectiveOptions);
    if (firstOption) firstOption.focus({ preventScroll: true });
    ensureQuizVisible(detectiveTitle);
  });

  detectiveResetBtn.addEventListener("click", () => {
    state.detective.answers = [];
    persist();
    renderDetective();
    ensureQuizVisible(detectiveTitle);
    const firstOption = $(".option-btn", detectiveOptions);
    if (firstOption) firstOption.focus({ preventScroll: true });
  });

  /* ------------------------------------------------------------------------
     Activity 2 — Order the Loop
     ------------------------------------------------------------------------ */

  const sequenceCount = $("#sequenceCount");
  const sequencePool = $("#sequencePool");
  const sequenceOrder = $("#sequenceOrder");
  const sequenceFeedback = $("#sequenceFeedback");
  const sequenceResetBtn = $("#sequenceResetBtn");

  function sequenceStepById(id) {
    return SEQUENCE_STEPS.find((step) => step.id === id) || null;
  }

  function renderSequence(message, type) {
    const placed = state.sequence.placed;
    const total = SEQUENCE_STEPS.length;
    const done = placed.length === total;

    sequenceCount.textContent = done ? "Loop complete" : placed.length + " of " + total + " steps";
    sequenceCount.classList.toggle("is-complete", done);

    sequencePool.innerHTML = SEQUENCE_START.map((id) => {
      const step = sequenceStepById(id);
      if (!step || placed.includes(id)) return "";
      return '<button type="button" class="sequence-step" data-step="' + id + '">' + escapeHTML(step.text) + "</button>";
    }).join("");

    sequenceOrder.innerHTML = placed.map((id, index) => {
      const step = sequenceStepById(id);
      return '<li class="sequence-item"><span class="sequence-num" aria-hidden="true">' + (index + 1) + '</span><span>' + escapeHTML(step.text) + "</span></li>";
    }).join("");

    if (message === undefined) {
      if (done) {
        sequenceFeedback.textContent = "Loop complete! You put the convection current in the right order.";
        sequenceFeedback.className = "activity-feedback is-success";
      } else {
        sequenceFeedback.textContent = "";
        sequenceFeedback.className = "activity-feedback";
      }
    } else {
      sequenceFeedback.textContent = message || "";
      sequenceFeedback.className = "activity-feedback" + (type ? " is-" + type : "");
    }
  }

  sequencePool.addEventListener("click", (event) => {
    const button = event.target.closest(".sequence-step");
    if (!button) return;
    const placed = state.sequence.placed;
    const expected = SEQUENCE_STEPS[placed.length];
    if (!expected) return;
    const chosen = button.dataset.step;

    if (chosen === expected.id) {
      placed.push(chosen);
      persist();
      const done = placed.length === SEQUENCE_STEPS.length;
      renderSequence(
        done
          ? "Loop complete! You put the convection current in the right order."
          : "Correct! Step " + placed.length + " is in place. Find the next step.",
        "success"
      );
      const nextButton = $(".sequence-step", sequencePool);
      if (nextButton) nextButton.focus({ preventScroll: true });
      else sequenceResetBtn.focus({ preventScroll: true });
      return;
    }

    renderSequence("Not yet. Think about what must happen first.", "error");
    const stillThere = $('.sequence-step[data-step="' + chosen + '"]', sequencePool);
    if (stillThere) stillThere.focus({ preventScroll: true });
  });

  sequenceResetBtn.addEventListener("click", () => {
    state.sequence.placed = [];
    persist();
    renderSequence("Fresh start! Click the step that happens first.", "info");
    const firstStep = $(".sequence-step", sequencePool);
    if (firstStep) firstStep.focus({ preventScroll: true });
  });

  /* ------------------------------------------------------------------------
     Quiz and results
     ------------------------------------------------------------------------ */

  const quizShell = $("#quizShell");
  const quizQuestionView = $("#quizQuestionView");
  const quizResults = $("#quizResults");
  const quizProgressLabel = $("#quizProgressLabel");
  const quizProgressBar = $("#quizProgressBar");
  const quizKicker = $("#quizKicker");
  const quizQuestion = $("#quizQuestion");
  const quizOptions = $("#quizOptions");
  const quizFeedback = $("#quizFeedback");
  const quizFeedbackIcon = $("#quizFeedbackIcon");
  const quizFeedbackTitle = $("#quizFeedbackTitle");
  const quizFeedbackText = $("#quizFeedbackText");
  const quizCheckBtn = $("#quizCheckBtn");
  const quizNextBtn = $("#quizNextBtn");
  const quizNextLabel = $("#quizNextLabel");
  const quizReview = $("#quizReview");
  const scoreRing = $("#scoreRing");
  const scoreNumber = $("#scoreNumber");
  const scorePercent = $("#scorePercent");
  const resultBadge = $("#resultBadge");
  const resultTitle = $("#resultTitle");
  const resultMessage = $("#resultMessage");
  const retryQuizBtn = $("#retryQuizBtn");

  const resultForm = $("#resultForm");
  const studentName = $("#studentName");
  const studentClass = $("#studentClass");
  const submitResultsBtn = $("#submitResultsBtn");
  const submitBtnLabel = $("#submitBtnLabel");
  const submitStatus = $("#submitStatus");

  let submitMessage = null;
  let submitBusy = false;

  function ensureQuizVisible(element) {
    if (!element) return;
    const rect = element.getBoundingClientRect();
    if (rect.top < 104) {
      window.scrollBy({ top: rect.top - 122, behavior: REDUCE_MOTION ? "auto" : "smooth" });
    }
  }

  function quizScore() {
    return state.quiz.checked.reduce((total, answer, index) => {
      return total + (answer === QUIZ[index].answer ? 1 : 0);
    }, 0);
  }

  function resultCopy(correct, total) {
    if (correct === total) {
      return {
        badge: "Heat Transfer Hero",
        title: "Perfect score!",
        message: "You can spot conduction, convection and radiation in every example. Your thermal skills are red-hot."
      };
    }
    if (correct >= Math.ceil(total * 0.8)) {
      return {
        badge: "Thermal Thinker",
        title: "Strong work!",
        message: "You understand how heat moves. Review the questions you missed, then try the quiz again to reach a perfect score."
      };
    }
    if (correct >= Math.ceil(total * 0.5)) {
      return {
        badge: "Warming Up",
        title: "Good start!",
        message: "You have the basics of heat transfer. Read the review below and run the quiz again to lock it in."
      };
    }
    return {
      badge: "Keep Exploring",
      title: "Keep going!",
      message: "Heat transfer takes practice. Revisit the labs, read the review below, then give the quiz another go."
    };
  }

  function setSubmitStatus(text, type) {
    submitStatus.textContent = text || "";
    submitStatus.className = "form-status" + (type ? " is-" + type : "");
  }

  function renderSubmitState() {
    const quiz = state.quiz;
    const sent = quiz.submitted;
    const hasEndpoint = !!SHEETS_ENDPOINT;

    resultForm.classList.toggle("is-sent", sent);
    studentName.disabled = sent;
    studentClass.disabled = sent;
    studentName.value = state.name;
    studentClass.value = state.className;

    if (sent) {
      submitResultsBtn.disabled = true;
      submitBtnLabel.textContent = quiz.synced ? "Results sent" : "Saved on this device";
      const reference = quiz.attemptId ? quiz.attemptId.slice(0, 8) : "";
      if (quiz.synced) {
        setSubmitStatus("Sent to your teacher's Google Sheet. Reference: " + reference, "success");
      } else {
        setSubmitStatus("Saved on this device. Google Sheets is not connected yet, so your teacher cannot see this result until the endpoint is added.", "info");
      }
      return;
    }

    if (submitBusy) {
      submitResultsBtn.disabled = true;
      submitBtnLabel.textContent = "Sending…";
      setSubmitStatus("Sending your results to Google Sheets…", "info");
      return;
    }

    submitResultsBtn.disabled = false;
    submitBtnLabel.textContent = hasEndpoint
      ? (submitMessage && submitMessage.kind === "network" ? "Try sending again" : "Send my results")
      : "Save my results";

    if (submitMessage) {
      setSubmitStatus(submitMessage.text, submitMessage.type);
    } else if (!hasEndpoint) {
      setSubmitStatus("Google Sheets is not connected yet. Your results will be saved on this device only.", "info");
    } else {
      setSubmitStatus("", "info");
    }
  }

  function renderResults() {
    const correct = quizScore();
    const total = QUIZ.length;
    const percent = Math.round((correct / total) * 100);
    const copy = resultCopy(correct, total);

    scoreRing.style.setProperty("--score", String(percent));
    scoreNumber.textContent = correct + "/" + total;
    scorePercent.textContent = percent + "%";
    resultBadge.textContent = copy.badge;
    resultTitle.textContent = copy.title;
    resultMessage.textContent = copy.message;
    resultTitle.tabIndex = -1;

    quizReview.innerHTML = QUIZ.map((question, index) => {
      const chosen = state.quiz.checked[index];
      const isCorrect = chosen === question.answer;
      const chosenText = chosen === null
        ? "No answer"
        : String.fromCharCode(65 + chosen) + ". " + question.options[chosen];
      const correctText = String.fromCharCode(65 + question.answer) + ". " + question.options[question.answer];
      const answerLine = isCorrect
        ? "<strong>Your answer:</strong> " + escapeHTML(chosenText)
        : "<strong>Your answer:</strong> " + escapeHTML(chosenText) + " · <strong>Correct answer:</strong> " + escapeHTML(correctText);
      const explanationLine = isCorrect ? "" : '<p class="review-exp">' + escapeHTML(question.explanation) + "</p>";

      return '<div class="review-item ' + (isCorrect ? "is-correct" : "is-wrong") + '">' +
        '<span class="review-mark" aria-hidden="true">' + (isCorrect ? "✓" : "✕") + "</span>" +
        '<div><p class="review-q">' + (index + 1) + ". " + escapeHTML(question.question) + "</p>" +
        '<p class="review-ans">' + answerLine + "</p>" + explanationLine + "</div></div>";
    }).join("");

    renderSubmitState();
  }

  function renderQuiz(options) {
    const opts = options || {};
    const quiz = state.quiz;

    if (quiz.completed) {
      quizQuestionView.hidden = true;
      quizResults.hidden = false;
      quizProgressLabel.textContent = "Quiz complete";
      quizProgressBar.style.width = "100%";
      renderResults();
      return;
    }

    quizResults.hidden = true;
    quizQuestionView.hidden = false;

    const index = clamp(quiz.index, 0, QUIZ.length - 1);
    const question = QUIZ[index];
    const checkedChoice = quiz.checked[index];

    quizProgressLabel.textContent = "Question " + (index + 1) + " of " + QUIZ.length;
    quizProgressBar.style.width = (((index + 1) / QUIZ.length) * 100) + "%";
    quizKicker.textContent = "Question " + (index + 1);
    quizQuestion.textContent = question.question;

    quizOptions.innerHTML = question.options.map((option, optionIndex) => {
      let className = "option-btn";
      let disabled = "";
      let pressed = "";

      if (checkedChoice !== null) {
        disabled = " disabled";
        if (optionIndex === question.answer) className += " is-correct";
        else if (optionIndex === checkedChoice) className += " is-wrong";
        else className += " is-muted";
      } else {
        if (optionIndex === quiz.selected) className += " is-selected";
        pressed = ' aria-pressed="' + (optionIndex === quiz.selected ? "true" : "false") + '"';
      }

      return '<button type="button" class="' + className + '" data-option="' + optionIndex + '"' + disabled + pressed + ">" +
        '<span class="option-letter" aria-hidden="true">' + String.fromCharCode(65 + optionIndex) + "</span>" +
        "<span>" + escapeHTML(option) + "</span></button>";
    }).join("");

    if (checkedChoice !== null) {
      const isCorrect = checkedChoice === question.answer;
      quizFeedback.hidden = false;
      quizFeedback.className = "quiz-feedback " + (isCorrect ? "is-correct" : "is-wrong");
      quizFeedbackIcon.textContent = isCorrect ? "✓" : "✕";
      quizFeedbackTitle.textContent = isCorrect ? "Correct!" : "Not quite.";
      quizFeedbackText.textContent = question.explanation;
      quizCheckBtn.hidden = true;
      quizNextBtn.hidden = false;
      quizNextLabel.textContent = index === QUIZ.length - 1 ? "See my results" : "Next question";
    } else {
      quizFeedback.hidden = true;
      quizCheckBtn.hidden = false;
      quizCheckBtn.disabled = quiz.selected === null;
      quizNextBtn.hidden = true;
    }

    if (opts.focusQuestion) {
      quizQuestion.tabIndex = -1;
      quizQuestion.focus({ preventScroll: true });
    }
  }

  quizOptions.addEventListener("click", (event) => {
    const button = event.target.closest(".option-btn");
    if (!button || button.disabled) return;
    const quiz = state.quiz;
    const index = quiz.index;
    if (quiz.checked[index] !== null) return;

    quiz.selected = Number(button.dataset.option);
    persist();

    $$(".option-btn", quizOptions).forEach((optionButton) => {
      const isSelected = Number(optionButton.dataset.option) === quiz.selected;
      optionButton.classList.toggle("is-selected", isSelected);
      optionButton.setAttribute("aria-pressed", isSelected ? "true" : "false");
    });
    quizCheckBtn.disabled = false;
  });

  quizCheckBtn.addEventListener("click", () => {
    const quiz = state.quiz;
    const index = quiz.index;
    if (quiz.selected === null || quiz.checked[index] !== null) return;

    quiz.checked[index] = quiz.selected;
    quiz.selected = null;
    persist();
    renderQuiz();
    quizNextBtn.focus({ preventScroll: true });
    ensureQuizVisible(quizFeedback);
  });

  quizNextBtn.addEventListener("click", () => {
    const quiz = state.quiz;
    const index = quiz.index;
    if (quiz.checked[index] === null) return;

    if (index < QUIZ.length - 1) {
      quiz.index = index + 1;
      quiz.selected = null;
      persist();
      renderQuiz({ focusQuestion: true });
      ensureQuizVisible(quizQuestion);
      return;
    }

    quiz.completed = true;
    quiz.resultsSeen = true;
    quiz.selected = null;
    submitMessage = null;
    persist();
    updateProgress();
    renderQuiz();
    ensureQuizVisible(quizShell);
    const heading = $("#resultTitle");
    if (heading) heading.focus({ preventScroll: true });
  });

  retryQuizBtn.addEventListener("click", () => {
    const resultsSeen = state.quiz.resultsSeen;
    state.quiz = freshQuiz();
    state.quiz.resultsSeen = resultsSeen;
    submitMessage = null;
    submitBusy = false;
    persist();
    updateProgress();
    setSaveStatus(SHEETS_ENDPOINT ? "ready" : (storageOk ? "local" : "notsaved"));
    renderQuiz();
    ensureQuizVisible(quizShell);
    quizQuestion.tabIndex = -1;
    quizQuestion.focus({ preventScroll: true });
  });

  studentName.addEventListener("input", () => {
    state.name = studentName.value.slice(0, 80);
    studentName.closest(".field").classList.remove("has-error");
    studentName.removeAttribute("aria-invalid");
    if (submitMessage && submitMessage.kind === "validation") {
      submitMessage = null;
      setSubmitStatus(SHEETS_ENDPOINT ? "" : "Google Sheets is not connected yet. Your results will be saved on this device only.", "info");
    }
    persist();
  });

  studentClass.addEventListener("input", () => {
    state.className = studentClass.value.slice(0, 60);
    persist();
  });

  async function postToSheets(payload) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch(SHEETS_ENDPOINT, {
        method: "POST",
        redirect: "follow",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
        signal: controller.signal
      });

      if (!response.ok) {
        throw new Error("The server replied with HTTP " + response.status + ".");
      }

      const text = await response.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch (error) {
        throw new Error("The server sent an unexpected reply. Check that the Web app URL ends in /exec and is deployed for Anyone.");
      }

      if (!data || data.ok !== true) {
        throw new Error((data && data.error) || "The Google Sheet did not accept the result.");
      }
      return data;
    } finally {
      window.clearTimeout(timer);
    }
  }

  resultForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (submitBusy || state.quiz.submitted) return;

    const name = studentName.value.trim().replace(/\s+/g, " ");
    const className = studentClass.value.trim().replace(/\s+/g, " ");
    state.name = name;
    state.className = className;
    persist();

    if (name.length < 2) {
      studentName.closest(".field").classList.add("has-error");
      studentName.setAttribute("aria-invalid", "true");
      submitMessage = {
        text: "Please enter your name before sending your results.",
        type: "error",
        kind: "validation"
      };
      setSubmitStatus(submitMessage.text, "error");
      studentName.focus();
      return;
    }

    studentName.closest(".field").classList.remove("has-error");
    studentName.removeAttribute("aria-invalid");

    const quiz = state.quiz;

    if (!SHEETS_ENDPOINT) {
      quiz.submitted = true;
      quiz.synced = false;
      submitMessage = null;
      persist();
      setSaveStatus(storageOk ? "local" : "notsaved");
      renderSubmitState();
      submitStatus.tabIndex = -1;
      submitStatus.focus({ preventScroll: true });
      return;
    }

    submitBusy = true;
    submitMessage = null;
    setSaveStatus("sending");
    renderSubmitState();

    const payload = {
      action: "submit",
      attemptId: quiz.attemptId,
      studentName: name,
      classGroup: className,
      quizAnswers: quiz.checked.map((value) => (value === null ? -1 : value)),
      sortCorrect: countSortCorrect(),
      sortTotal: SORT_CARDS.length,
      timeSpentSeconds: Math.max(0, Math.round(state.timeSpentSeconds)),
      completedAt: new Date().toISOString(),
      pageUrl: window.location.href
    };

    try {
      const data = await postToSheets(payload);
      submitBusy = false;
      quiz.submitted = true;
      quiz.synced = true;
      if (Number.isInteger(data.score)) quiz.serverScore = data.score;
      submitMessage = null;
      persist();
      setSaveStatus("synced");
      renderSubmitState();
      submitStatus.tabIndex = -1;
      submitStatus.focus({ preventScroll: true });
    } catch (error) {
      submitBusy = false;
      setSaveStatus(storageOk ? "error" : "notsaved");
      let reason;
      if (error && error.name === "AbortError") {
        reason = "The request timed out.";
      } else if (error instanceof TypeError) {
        reason = "Could not reach Google Sheets. Check your internet connection and the Web app URL.";
      } else {
        reason = (error && error.message) || "Something went wrong.";
      }
      submitMessage = {
        text: "We could not send your results. " + reason + " Your answers are saved in this browser. Check your connection, then try again.",
        type: "error",
        kind: "network"
      };
      renderSubmitState();
      submitStatus.tabIndex = -1;
      submitStatus.focus({ preventScroll: true });
    }
  });

  /* ------------------------------------------------------------------------
     Header, navigation and time on task
     ------------------------------------------------------------------------ */

  const siteHeader = $(".site-header");
  const navLinks = $$(".nav-link");
  const navSections = ["learn", "examples", "labs", "sort", "activities", "worksheets", "quiz"].map((id) => document.getElementById(id));

  function updateOnScroll() {
    siteHeader.classList.toggle("is-scrolled", window.scrollY > 8);
    let current = "";
    navSections.forEach((section) => {
      if (section && section.getBoundingClientRect().top <= 180) current = section.id;
    });
    navLinks.forEach((link) => {
      link.classList.toggle("is-current", link.getAttribute("href") === "#" + current);
    });
  }

  window.addEventListener("scroll", updateOnScroll, { passive: true });

  window.setInterval(() => {
    if (document.hidden) return;
    state.timeSpentSeconds = Math.min(86400, state.timeSpentSeconds + 1);
    if (state.timeSpentSeconds % 5 === 0) persist();
  }, 1000);

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) persist();
  });
  window.addEventListener("beforeunload", persist);

  /* ------------------------------------------------------------------------
     Start the lesson
     ------------------------------------------------------------------------ */

  function init() {
    // Restore tabs
    LAB_IDS.forEach((lab) => {
      const tab = document.getElementById("tab-" + lab);
      if (tab) tab.classList.toggle("is-explored", !!state.labs[lab]);
    });
    setActiveLab(state.activeLab, { persist: false });

    // Initial canvas sizing
    window.requestAnimationFrame(() => {
      fitAllCanvases();
      updateOnScroll();
    });

    // Header save state
    if (SHEETS_ENDPOINT) {
      setSaveStatus(state.quiz.submitted && state.quiz.synced ? "synced" : "ready");
    } else {
      setSaveStatus(storageOk ? "local" : "notsaved");
    }
    updateProgress();

    // Labs: prepare controls, show saved explored checks and fit the visible canvas
    $$(".mat-btn").forEach((button) => {
      button.setAttribute("aria-pressed", button.dataset.material === COND.material ? "true" : "false");
    });
    resetConduction({ note: false });
    resetConvection({ note: false });
    resetRadiation({ note: false });

    // Sort, activities and quiz
    renderSort();
    renderDetective();
    renderSequence();
    studentName.value = state.name;
    studentClass.value = state.className;
    renderQuiz();

    if (state.quiz.completed) {
      window.requestAnimationFrame(() => renderSubmitState());
    }

    persist();
  }

  init();
  window.requestAnimationFrame(simulationLoop);
})();
