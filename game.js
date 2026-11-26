(() => {
  "use strict";

  // =========================================================
  // KONFIGURASI & KONSTANTA GAME
  // =========================================================
  const CANVAS_W = 800;
  const CANVAS_H = 600;

  const PLAYER_RADIUS = 11;
  const PLAYER_SPEED = 188;
  const BOX_HALF_SIZE = 13;
  const BOX_MAX_DURATION = 2.0;
  const BOX_COOLDOWN = 3.0;

  const SMOKE_DURATION = 3.8;
  const SMOKE_RADIUS = 64;

  const GUARD_RADIUS = 13;
  const DIAMOND_RADIUS = 14;
  const SWITCH_RADIUS = 15;
  const LASER_HIT_RADIUS = 9;

  const STORAGE_RECORDS_KEY = "shadow_thief_records_v1";
  const STORAGE_CUSTOM_LVL_KEY = "shadow_thief_custom_lvl_v1";

  const audio = window.ShadowAudio;

  // =========================================================
  // DEFINISI 5 LEVEL CAMPAIGN
  // =========================================================
  const OUTER_WALLS = [
    { x: 0, y: 0, w: 800, h: 20, outer: true },
    { x: 0, y: 580, w: 800, h: 20, outer: true },
    { x: 0, y: 0, w: 20, h: 600, outer: true },
    { x: 780, y: 0, w: 20, h: 600, outer: true },
  ];

  const LEVELS = [
    // LEVEL 1: THE LOBBY
    {
      name: "The Lobby",
      panicOnDiamond: false,
      playerStart: { x: 66, y: 530 },
      exit: { x: 36, y: 500, w: 60, h: 60 },
      diamond: { x: 720, y: 105 },
      carpets: [
        { x: 195, y: 263, w: 430, h: 44 },
        { x: 388, y: 55, w: 44, h: 480 },
        { x: 688, y: 75, w: 64, h: 225 },
      ],
      walls: [
        ...OUTER_WALLS,
        { x: 155, y: 120, w: 22, h: 350 },
        { x: 255, y: 110, w: 110, h: 125 },
        { x: 455, y: 110, w: 110, h: 125 },
        { x: 255, y: 335, w: 110, h: 135 },
        { x: 455, y: 335, w: 110, h: 135 },
        { x: 635, y: 20, w: 22, h: 215 },
        { x: 635, y: 335, w: 22, h: 155 },
      ],
      switches: [],
      lasers: [],
      guards: [
        {
          speed: 112,
          fov: (46 * Math.PI) / 180,
          range: 205,
          waypoints: [
            { x: 215, y: 285 },
            { x: 600, y: 285 },
          ],
        },
        {
          speed: 118,
          fov: (46 * Math.PI) / 180,
          range: 205,
          waypoints: [
            { x: 410, y: 65 },
            { x: 410, y: 525 },
          ],
        },
      ],
      cctvs: [
        {
          mountX: 718,
          mountY: 20,
          originX: 718,
          originY: 24,
          baseAngle: Math.PI * 0.54,
          sweepHalfAngle: 0.62,
          sweepSpeed: 1.35,
          phase: 0,
          fov: (36 * Math.PI) / 180,
          range: 240,
        },
      ],
    },

    // LEVEL 2: LASER CORRIDOR
    {
      name: "Laser Corridor",
      panicOnDiamond: false,
      playerStart: { x: 66, y: 70 },
      exit: { x: 36, y: 40, w: 60, h: 60 },
      diamond: { x: 675, y: 80 },
      carpets: [
        { x: 270, y: 90, w: 245, h: 420 },
        { x: 642, y: 60, w: 66, h: 470 },
      ],
      walls: [
        ...OUTER_WALLS,
        { x: 20, y: 125, w: 78, h: 22 },
        { x: 230, y: 20, w: 22, h: 210 },
        { x: 230, y: 330, w: 22, h: 250 },
        { x: 375, y: 235, w: 50, h: 115 },
        { x: 545, y: 20, w: 22, h: 435 },
      ],
      switches: [],
      lasers: [
        {
          x1: 567,
          y1: 355,
          x2: 780,
          y2: 355,
          type: "timed",
          onDuration: 1.5,
          offDuration: 1.5,
          phaseOffset: 0.0,
        },
        {
          x1: 567,
          y1: 200,
          x2: 780,
          y2: 200,
          type: "timed",
          onDuration: 1.5,
          offDuration: 1.5,
          phaseOffset: 0.75,
        },
      ],
      guards: [
        {
          speed: 144,
          fov: (50 * Math.PI) / 180,
          range: 205,
          waypoints: [
            { x: 150, y: 505 },
            { x: 150, y: 90 },
          ],
        },
        {
          speed: 150,
          fov: (50 * Math.PI) / 180,
          range: 215,
          waypoints: [
            { x: 305, y: 115 },
            { x: 485, y: 115 },
            { x: 485, y: 495 },
            { x: 305, y: 495 },
          ],
        },
      ],
      cctvs: [
        {
          mountX: 400,
          mountY: 20,
          originX: 400,
          originY: 24,
          baseAngle: Math.PI / 2,
          sweepHalfAngle: 0.82,
          sweepSpeed: 1.32,
          phase: 0,
          fov: (54 * Math.PI) / 180,
          range: 225,
        },
        {
          mountX: 780,
          mountY: 278,
          originX: 776,
          originY: 278,
          baseAngle: Math.PI,
          sweepHalfAngle: 0.68,
          sweepSpeed: 1.25,
          phase: 1.1,
          fov: (54 * Math.PI) / 180,
          range: 210,
        },
      ],
    },

    // LEVEL 3: THE SWITCH VAULT
    {
      name: "The Switch Vault",
      panicOnDiamond: false,
      playerStart: { x: 400, y: 535 },
      exit: { x: 370, y: 505, w: 60, h: 60 },
      diamond: { x: 715, y: 300 },
      carpets: [
        { x: 374, y: 165, w: 52, h: 335 },
        { x: 185, y: 276, w: 555, h: 48 },
      ],
      walls: [
        ...OUTER_WALLS,
        { x: 20, y: 195, w: 150, h: 22 },
        { x: 20, y: 385, w: 150, h: 22 },
        { x: 615, y: 195, w: 165, h: 22 },
        { x: 615, y: 385, w: 165, h: 22 },
        { x: 300, y: 110, w: 200, h: 24 },
        { x: 275, y: 255, w: 48, h: 90 },
        { x: 477, y: 255, w: 48, h: 90 },
      ],
      switches: [
        {
          id: "vaultGate",
          x: 92,
          y: 325,
          color: "#f59e0b",
          label: "GATE",
        },
      ],
      lasers: [
        {
          x1: 626,
          y1: 217,
          x2: 626,
          y2: 385,
          type: "switch",
          switchId: "vaultGate",
          color: "#f59e0b",
        },
      ],
      guards: [
        {
          speed: 128,
          fov: (48 * Math.PI) / 180,
          range: 210,
          waypoints: [
            { x: 215, y: 70 },
            { x: 560, y: 70 },
            { x: 215, y: 70 },
            { x: 215, y: 445 },
          ],
        },
        {
          speed: 132,
          fov: (48 * Math.PI) / 180,
          range: 210,
          waypoints: [
            { x: 570, y: 445 },
            { x: 570, y: 200 },
            { x: 405, y: 200 },
            { x: 405, y: 445 },
          ],
        },
      ],
      cctvs: [
        {
          mountX: 92,
          mountY: 217,
          originX: 92,
          originY: 221,
          baseAngle: Math.PI / 2,
          sweepHalfAngle: 0.78,
          sweepSpeed: 1.4,
          phase: 0,
          fov: (36 * Math.PI) / 180,
          range: 160,
        },
        {
          mountX: 695,
          mountY: 20,
          originX: 695,
          originY: 24,
          baseAngle: Math.PI * 0.68,
          sweepHalfAngle: 0.65,
          sweepSpeed: 1.35,
          phase: 0.9,
          fov: (40 * Math.PI) / 180,
          range: 230,
        },
      ],
    },

    // LEVEL 4: CROSSFIRE GALLERY
    {
      name: "Crossfire Gallery",
      panicOnDiamond: false,
      playerStart: { x: 63, y: 533 },
      exit: { x: 34, y: 504, w: 58, h: 58 },
      diamond: { x: 725, y: 75 },
      carpets: [
        { x: 70, y: 95, w: 46, h: 390 },
        { x: 408, y: 75, w: 44, h: 455 },
        { x: 695, y: 65, w: 58, h: 460 },
      ],
      walls: [
        ...OUTER_WALLS,
        { x: 20, y: 290, w: 52, h: 22 },
        { x: 165, y: 115, w: 22, h: 465 },
        { x: 335, y: 20, w: 22, h: 205 },
        { x: 335, y: 315, w: 22, h: 165 },
        { x: 505, y: 120, w: 22, h: 210 },
        { x: 505, y: 420, w: 22, h: 160 },
        { x: 645, y: 20, w: 22, h: 455 },
      ],
      switches: [],
      lasers: [
        {
          x1: 667,
          y1: 415,
          x2: 780,
          y2: 415,
          type: "timed",
          onDuration: 1.3,
          offDuration: 1.4,
          phaseOffset: 0.0,
        },
        {
          x1: 667,
          y1: 295,
          x2: 780,
          y2: 295,
          type: "timed",
          onDuration: 1.3,
          offDuration: 1.4,
          phaseOffset: 0.9,
        },
        {
          x1: 667,
          y1: 175,
          x2: 780,
          y2: 175,
          type: "timed",
          onDuration: 1.3,
          offDuration: 1.4,
          phaseOffset: 1.8,
        },
      ],
      guards: [
        {
          speed: 96,
          fov: (46 * Math.PI) / 180,
          range: 195,
          waypoints: [
            { x: 260, y: 525 },
            { x: 260, y: 70 },
            { x: 95, y: 70 },
            { x: 260, y: 70 },
          ],
        },
        {
          speed: 132,
          fov: (48 * Math.PI) / 180,
          range: 205,
          waypoints: [
            { x: 430, y: 80 },
            { x: 430, y: 525 },
          ],
        },
        {
          speed: 164,
          fov: (46 * Math.PI) / 180,
          range: 205,
          waypoints: [
            { x: 585, y: 525 },
            { x: 585, y: 75 },
          ],
        },
      ],
      cctvs: [
        {
          mountX: 92,
          mountY: 20,
          originX: 92,
          originY: 24,
          baseAngle: Math.PI / 2,
          sweepHalfAngle: 0.62,
          sweepSpeed: 1.3,
          phase: 0,
          fov: (38 * Math.PI) / 180,
          range: 215,
        },
        {
          mountX: 357,
          mountY: 160,
          originX: 361,
          originY: 160,
          baseAngle: 0,
          sweepHalfAngle: 0.7,
          sweepSpeed: 1.45,
          phase: 0.7,
          fov: (40 * Math.PI) / 180,
          range: 165,
        },
        {
          mountX: 780,
          mountY: 235,
          originX: 776,
          originY: 235,
          baseAngle: Math.PI,
          sweepHalfAngle: 0.62,
          sweepSpeed: 1.25,
          phase: 1.4,
          fov: (38 * Math.PI) / 180,
          range: 125,
        },
      ],
    },

    // LEVEL 5: THE GRAND HEIST
    {
      name: "The Grand Heist",
      panicOnDiamond: true,
      playerStart: { x: 400, y: 538 },
      exit: { x: 370, y: 510, w: 60, h: 56 },
      diamond: { x: 400, y: 76 },
      carpets: [
        { x: 368, y: 60, w: 64, h: 445 },
        { x: 195, y: 225, w: 410, h: 50 },
      ],
      walls: [
        ...OUTER_WALLS,
        { x: 310, y: 20, w: 22, h: 175 },
        { x: 468, y: 20, w: 22, h: 175 },
        { x: 165, y: 155, w: 22, h: 275 },
        { x: 613, y: 155, w: 22, h: 275 },
        { x: 275, y: 315, w: 85, h: 80 },
        { x: 440, y: 315, w: 85, h: 80 },
      ],
      switches: [
        {
          id: "swWest",
          x: 54,
          y: 58,
          color: "#f59e0b",
          label: "SW-A",
        },
        {
          id: "swEast",
          x: 746,
          y: 58,
          color: "#c084fc",
          label: "SW-B",
        },
      ],
      lasers: [
        {
          x1: 332,
          y1: 182,
          x2: 468,
          y2: 182,
          type: "switch",
          switchId: "swWest",
          color: "#f59e0b",
        },
        {
          x1: 332,
          y1: 146,
          x2: 468,
          y2: 146,
          type: "switch",
          switchId: "swEast",
          color: "#c084fc",
        },
      ],
      guards: [
        {
          speed: 120,
          fov: (48 * Math.PI) / 180,
          range: 205,
          waypoints: [
            { x: 92, y: 485 },
            { x: 92, y: 95 },
            { x: 230, y: 95 },
            { x: 230, y: 485 },
          ],
        },
        {
          speed: 122,
          fov: (48 * Math.PI) / 180,
          range: 205,
          waypoints: [
            { x: 708, y: 95 },
            { x: 708, y: 485 },
            { x: 570, y: 485 },
            { x: 570, y: 95 },
          ],
        },
        {
          speed: 126,
          fov: (48 * Math.PI) / 180,
          range: 205,
          waypoints: [
            { x: 235, y: 250 },
            { x: 565, y: 250 },
            { x: 565, y: 445 },
            { x: 235, y: 445 },
          ],
        },
      ],
      cctvs: [
        {
          mountX: 20,
          mountY: 135,
          originX: 24,
          originY: 135,
          baseAngle: -0.45,
          sweepHalfAngle: 0.6,
          sweepSpeed: 1.35,
          phase: 0,
          fov: (38 * Math.PI) / 180,
          range: 165,
        },
        {
          mountX: 780,
          mountY: 135,
          originX: 776,
          originY: 135,
          baseAngle: Math.PI + 0.45,
          sweepHalfAngle: 0.6,
          sweepSpeed: 1.35,
          phase: 1.2,
          fov: (38 * Math.PI) / 180,
          range: 165,
        },
        {
          mountX: 400,
          mountY: 20,
          originX: 400,
          originY: 24,
          baseAngle: Math.PI / 2,
          sweepHalfAngle: 0.52,
          sweepSpeed: 1.5,
          phase: 0.5,
          fov: (34 * Math.PI) / 180,
          range: 210,
        },
      ],
    },
  ];

  // =========================================================
  // PENYIMPANAN LOCALSTORAGE (BEST TIME & CUSTOM LEVEL)
  // =========================================================
  function loadRecords() {
    try {
      const raw = localStorage.getItem(STORAGE_RECORDS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          levels: parsed.levels || {},
          fullRun: typeof parsed.fullRun === "number" ? parsed.fullRun : null,
        };
      }
    } catch (_) {}
    return { levels: {}, fullRun: null };
  }

  function saveRecords(rec) {
    try {
      localStorage.setItem(STORAGE_RECORDS_KEY, JSON.stringify(rec));
    } catch (_) {}
  }

  function createBlankCustomLevel() {
    return {
      name: "Custom Heist",
      panicOnDiamond: false,
      playerStart: { x: 80, y: 520 },
      exit: { x: 50, y: 490, w: 60, h: 60 },
      diamond: { x: 700, y: 100 },
      carpets: [{ x: 140, y: 275, w: 520, h: 50 }],
      walls: [
        ...OUTER_WALLS.map((w) => ({ ...w })),
        { x: 380, y: 210, w: 40, h: 180 },
      ],
      switches: [],
      lasers: [],
      guards: [
        {
          speed: 120,
          fov: (48 * Math.PI) / 180,
          range: 205,
          waypoints: [
            { x: 260, y: 150 },
            { x: 540, y: 150 },
            { x: 540, y: 450 },
            { x: 260, y: 450 },
          ],
        },
      ],
      cctvs: [],
    };
  }

  function cloneLevelData(lvl) {
    return JSON.parse(JSON.stringify(lvl));
  }

  function loadSavedCustomLevel() {
    try {
      const raw = localStorage.getItem(STORAGE_CUSTOM_LVL_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.walls && parsed.playerStart && parsed.diamond) {
          return parsed;
        }
      }
    } catch (_) {}
    return createBlankCustomLevel();
  }

  function saveCustomLevelToStorage(lvl) {
    try {
      localStorage.setItem(STORAGE_CUSTOM_LVL_KEY, JSON.stringify(lvl));
      return true;
    } catch (_) {
      return false;
    }
  }

  const records = loadRecords();

  // =========================================================
  // REFERENSI DOM & CANVAS
  // =========================================================
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const floorCache = document.createElement("canvas");
  floorCache.width = CANVAS_W;
  floorCache.height = CANVAS_H;
  const floorCtx = floorCache.getContext("2d");

  const hudLevel = document.getElementById("hudLevel");
  const hudLevelName = document.getElementById("hudLevelName");
  const hudTimer = document.getElementById("hudTimer");
  const hudBestTime = document.getElementById("hudBestTime");
  const hudDiamond = document.getElementById("hudDiamond");
  const hudDiamondText = document.getElementById("hudDiamondText");
  const hudSmoke = document.getElementById("hudSmoke");
  const hudSmokeText = document.getElementById("hudSmokeText");
  const hudBoxStatus = document.getElementById("hudBoxStatus");
  const hudBoxBar = document.getElementById("hudBoxBar");

  const btnEditor = document.getElementById("btnEditor");
  const editorBtnLabel = document.getElementById("editorBtnLabel");
  const editorPanel = document.getElementById("editorPanel");
  const editorHint = document.getElementById("editorHint");
  const chkEditorPanic = document.getElementById("chkEditorPanic");
  const btnEditorPlay = document.getElementById("btnEditorPlay");
  const btnEditorSave = document.getElementById("btnEditorSave");
  const btnEditorTemplate = document.getElementById("btnEditorTemplate");
  const btnEditorClear = document.getElementById("btnEditorClear");
  const playtestBar = document.getElementById("playtestBar");
  const btnBackToEdit = document.getElementById("btnBackToEdit");
  const btnExitEditor = document.getElementById("btnExitEditor");

  const btnMute = document.getElementById("btnMute");
  const muteIcon = document.getElementById("muteIcon");
  const muteLabel = document.getElementById("muteLabel");

  const touchControls = document.getElementById("touchControls");
  const joystickZone = document.getElementById("joystickZone");
  const joystickKnob = document.getElementById("joystickKnob");
  const btnTouchSmoke = document.getElementById("btnTouchSmoke");
  const touchSmokeBadge = document.getElementById("touchSmokeBadge");
  const btnTouchBox = document.getElementById("btnTouchBox");
  const touchBoxLbl = document.getElementById("touchBoxLbl");
  const btnToggleTouch = document.getElementById("btnToggleTouch");

  const victoryOverlay = document.getElementById("victoryOverlay");
  const finalTimeEl = document.getElementById("finalTime");
  const finalBestTotalEl = document.getElementById("finalBestTotal");
  const finalCaughtEl = document.getElementById("finalCaught");
  const bestTimesListEl = document.getElementById("bestTimesList");
  const btnReplay = document.getElementById("btnReplay");

  function setupCanvasDPI() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = CANVAS_W * dpr;
    canvas.height = CANVAS_H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  setupCanvasDPI();
  window.addEventListener("resize", setupCanvasDPI);

  // =========================================================
  // STATE PERMAINAN, SMOKE BOMB, TOUCH & LEVEL EDITOR
  // =========================================================
  const keys = new Set();

  const state = {
    levelIndex: 0,
    levelTime: 0,
    accumulatedTime: 0,
    cleanFullRun: true,
    totalCaught: 0,
    gameWon: false,
    diamondCollected: false,
    panicMode: false,
    redFlash: 0,
    greenFlash: 0,
    shakeTime: 0,
    shakeIntensity: 5,
    alertBannerTimer: 0,
    alertBannerColor: "red",
    alertReason: "",
    boxDenyFlash: 0,
    animClock: 0,

    // Mode Editor & Custom Playtest
    editorActive: false,
    isCustomPlaytest: false,
    customLevel: loadSavedCustomLevel(),

    player: {
      x: 0,
      y: 0,
      angle: -Math.PI / 2,
      isMoving: false,
      walkPhase: 0,
      stepTimer: 0,
      boxState: "ready",
      boxTimer: 0,
      boxAnimTime: 0,
      smokeCharges: 1,
    },
    smokeClouds: [],
    guards: [],
    cctvs: [],
    walls: [],
    wallCorners: [],
    switches: [],
    lasers: [],
    carpets: [],
    exit: null,
    diamond: null,
  };

  // State Virtual Joystick Layar Sentuh
  const touchState = {
    mode: "auto", // 'auto' | 'on' | 'off'
    detectedTouchDevice:
      window.matchMedia && window.matchMedia("(pointer: coarse)").matches,
    activePointerId: null,
    originX: 0,
    originY: 0,
    vecX: 0,
    vecY: 0,
  };

  // State Interaksi Level Editor
  const editorState = {
    tool: "wall",
    isDragging: false,
    startX: 0,
    startY: 0,
    curX: 0,
    curY: 0,
    activeGuard: null, // Penjaga yang sedang ditambahkan waypoint-nya
    pendingSwitchId: null, // Saklar yang menunggu penempatan laser pasangannya
  };

  const TOOL_HINTS = {
    wall: "Klik & seret di kanvas untuk membuat dinding 3D. Klik kanan objek apa pun untuk menghapus.",
    carpet: "Klik & seret di kanvas untuk menggelar karpet merah museum.",
    start: "Klik di lantai untuk memindahkan posisi awal pencuri.",
    exit: "Klik di lantai untuk memindahkan pintu keluar (Exit).",
    diamond: "Klik di lantai untuk memindahkan pedestal Berlian.",
    guard: "Klik untuk menaruh Penjaga, lalu klik titik-titik berikutnya untuk rute patroli (tekan Enter / ganti alat jika selesai).",
    cctv: "Klik titik pasang lalu seret ke arah sorotan untuk menaruh kamera CCTV.",
    laser_timed: "Klik & seret dari ujung ke ujung untuk membuat Laser Berkedip (1.5d).",
    switch_laser: "Langkah 1: Klik lantai untuk menaruh Saklar -> Langkah 2: Klik & seret untuk menaruh Laser penguncinya.",
    erase: "Klik pada dinding, karpet, penjaga, CCTV, saklar, atau laser untuk menghapusnya.",
  };

  // =========================================================
  // AUDIO MUTE & KEYBOARD INPUT
  // =========================================================
  function syncMuteUI() {
    if (!audio) return;
    const muted = audio.isMuted();
    btnMute.classList.toggle("muted", muted);
    muteIcon.textContent = muted ? "🔇" : "🔊";
    muteLabel.textContent = muted ? "OFF" : "ON";
  }

  btnMute.addEventListener("click", () => {
    if (audio) {
      audio.toggleMute();
      syncMuteUI();
    }
    btnMute.blur();
  });

  window.addEventListener("keydown", (e) => {
    const code = e.code;
    if (
      [
        "ArrowUp",
        "ArrowDown",
        "ArrowLeft",
        "ArrowRight",
        "Space",
        "KeyW",
        "KeyA",
        "KeyS",
        "KeyD",
      ].includes(code)
    ) {
      e.preventDefault();
    }

    if (e.repeat) return;

    if (code === "KeyM") {
      if (audio) {
        audio.toggleMute();
        syncMuteUI();
      }
      return;
    }

    if (state.editorActive) {
      if (code === "Enter" || code === "Escape") {
        finishPendingEditorChain();
      }
      return;
    }

    if (state.gameWon) {
      if (code === "Space" || code === "Enter") {
        if (audio) audio.playUIClick();
        restartFullGame();
      }
      return;
    }

    if (code === "Space") {
      toggleCardboardBox();
      return;
    }

    if (code === "KeyE") {
      deploySmokeBomb();
      return;
    }

    if (code === "KeyR") {
      if (audio) audio.playUIClick();
      reloadActiveStage();
      return;
    }

    const digitMatch = /^Digit([1-5])$/.exec(code);
    if (digitMatch && !state.isCustomPlaytest) {
      const idx = Number(digitMatch[1]) - 1;
      if (idx >= 0 && idx < LEVELS.length) {
        if (audio) audio.playUIClick();
        state.accumulatedTime = 0;
        state.cleanFullRun = idx === 0;
        loadLevel(idx);
      }
      return;
    }

    keys.add(code);
  });

  window.addEventListener("keyup", (e) => {
    keys.delete(e.code);
  });

  window.addEventListener("blur", () => {
    keys.clear();
    resetJoystick();
  });

  btnReplay.addEventListener("click", () => {
    if (audio) audio.playUIClick();
    restartFullGame();
  });

  // =========================================================
  // KONTROL LAYAR SENTUH (VIRTUAL JOYSTICK & TOMBOL AKSI)
  // =========================================================
  function syncTouchVisibility() {
    const shouldShow =
      !state.editorActive &&
      !state.gameWon &&
      (touchState.mode === "on" ||
        (touchState.mode === "auto" && touchState.detectedTouchDevice));

    touchControls.classList.toggle("hidden", !shouldShow);
    btnToggleTouch.textContent = `📱 Kontrol HP: ${touchState.mode.toUpperCase()}`;
  }

  window.addEventListener(
    "touchstart",
    () => {
      if (!touchState.detectedTouchDevice) {
        touchState.detectedTouchDevice = true;
        syncTouchVisibility();
      }
    },
    { passive: true }
  );

  btnToggleTouch.addEventListener("click", () => {
    if (audio) audio.playUIClick();
    if (touchState.mode === "auto") touchState.mode = "on";
    else if (touchState.mode === "on") touchState.mode = "off";
    else touchState.mode = "auto";
    resetJoystick();
    syncTouchVisibility();
  });

  function resetJoystick() {
    touchState.activePointerId = null;
    touchState.vecX = 0;
    touchState.vecY = 0;
    joystickKnob.style.transform = "translate(0px, 0px)";
  }

  joystickZone.addEventListener("pointerdown", (e) => {
    if (state.editorActive || state.gameWon) return;
    e.preventDefault();
    joystickZone.setPointerCapture(e.pointerId);
    const rect = joystickZone.getBoundingClientRect();
    touchState.activePointerId = e.pointerId;
    touchState.originX = rect.left + rect.width / 2;
    touchState.originY = rect.top + rect.height / 2;
    updateJoystickFromEvent(e);
  });

  joystickZone.addEventListener("pointermove", (e) => {
    if (e.pointerId !== touchState.activePointerId) return;
    e.preventDefault();
    updateJoystickFromEvent(e);
  });

  joystickZone.addEventListener("pointerup", (e) => {
    if (e.pointerId === touchState.activePointerId) {
      resetJoystick();
    }
  });

  joystickZone.addEventListener("pointercancel", (e) => {
    if (e.pointerId === touchState.activePointerId) {
      resetJoystick();
    }
  });

  function updateJoystickFromEvent(e) {
    const maxR = 36;
    const dx = e.clientX - touchState.originX;
    const dy = e.clientY - touchState.originY;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, maxR);
    const angle = dist > 0.001 ? Math.atan2(dy, dx) : 0;

    const kx = Math.cos(angle) * clamped;
    const ky = Math.sin(angle) * clamped;
    joystickKnob.style.transform = `translate(${kx.toFixed(1)}px, ${ky.toFixed(
      1
    )}px)`;

    const norm = clamped / maxR;
    if (norm < 0.14) {
      touchState.vecX = 0;
      touchState.vecY = 0;
    } else {
      touchState.vecX = Math.cos(angle) * norm;
      touchState.vecY = Math.sin(angle) * norm;
    }
  }

  btnTouchBox.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    if (!state.editorActive && !state.gameWon) {
      toggleCardboardBox();
    }
  });

  btnTouchSmoke.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    if (!state.editorActive && !state.gameWon) {
      deploySmokeBomb();
    }
  });

  // =========================================================
  // INTERACTIVE LEVEL EDITOR
  // =========================================================
  function getCanvasCoords(e) {
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * CANVAS_W;
    const y = ((e.clientY - rect.top) / rect.height) * CANVAS_H;
    return {
      x: clamp(x, 22, CANVAS_W - 22),
      y: clamp(y, 22, CANVAS_H - 22),
      rawX: clamp(x, 0, CANVAS_W),
      rawY: clamp(y, 0, CANVAS_H),
    };
  }

  function snap10(v) {
    return Math.round(v / 10) * 10;
  }

  function finishPendingEditorChain() {
    if (editorState.activeGuard) {
      if (editorState.activeGuard.waypoints.length < 2) {
        const p0 = editorState.activeGuard.waypoints[0];
        const nx = p0.x + 80 < 750 ? p0.x + 80 : p0.x - 80;
        editorState.activeGuard.waypoints.push({ x: nx, y: p0.y });
      }
      editorState.activeGuard = null;
      syncEditorPreviewState();
    }
    editorState.pendingSwitchId = null;
    editorHint.textContent = TOOL_HINTS[editorState.tool] || "";
  }

  function enterEditorMode() {
    state.editorActive = true;
    state.isCustomPlaytest = false;
    state.gameWon = false;
    victoryOverlay.classList.add("hidden");
    playtestBar.classList.add("hidden");
    editorPanel.classList.remove("hidden");
    btnEditor.classList.add("active");
    editorBtnLabel.textContent = "TUTUP";
    chkEditorPanic.checked = !!state.customLevel.panicOnDiamond;
    editorState.activeGuard = null;
    editorState.pendingSwitchId = null;
    keys.clear();
    resetJoystick();
    if (audio) audio.setBGMMode("normal");
    syncTouchVisibility();
    syncEditorPreviewState();
  }

  function exitEditorToCampaign() {
    finishPendingEditorChain();
    state.editorActive = false;
    state.isCustomPlaytest = false;
    editorPanel.classList.add("hidden");
    playtestBar.classList.add("hidden");
    btnEditor.classList.remove("active");
    editorBtnLabel.textContent = "EDITOR";
    syncTouchVisibility();
    loadLevel(state.levelIndex);
  }

  function startCustomPlaytest() {
    finishPendingEditorChain();
    saveCustomLevelToStorage(state.customLevel);
    state.editorActive = false;
    state.isCustomPlaytest = true;
    editorPanel.classList.add("hidden");
    playtestBar.classList.remove("hidden");
    btnEditor.classList.add("active");
    editorBtnLabel.textContent = "EDIT";
    syncTouchVisibility();
    loadStageFromDefinition(state.customLevel, false);
  }

  function syncEditorPreviewState() {
    loadStageFromDefinition(state.customLevel, false);
    // Tampilkan kerucut cahaya pratinjau penjaga & CCTV saat mengedit
    for (const g of state.guards) {
      const fwdX = Math.cos(g.angle);
      const fwdY = Math.sin(g.angle);
      g.lightOx = g.x + fwdX * 12 - fwdY * 6;
      g.lightOy = g.y + fwdY * 12 + fwdX * 6;
      g.conePoly = computeConePolygon(
        g.lightOx,
        g.lightOy,
        g.angle,
        g.fov / 2,
        g.range,
        state.walls,
        state.wallCorners,
        []
      );
    }
    for (const c of state.cctvs) {
      c.conePoly = computeConePolygon(
        c.originX,
        c.originY,
        c.baseAngle,
        c.fov / 2,
        c.range,
        state.walls,
        state.wallCorners,
        []
      );
    }
  }

  btnEditor.addEventListener("click", () => {
    if (audio) audio.playUIClick();
    if (state.editorActive) {
      exitEditorToCampaign();
    } else {
      enterEditorMode();
    }
  });

  document.querySelectorAll(".ed-tool").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (audio) audio.playUIClick();
      finishPendingEditorChain();
      document.querySelectorAll(".ed-tool").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      editorState.tool = btn.dataset.tool;
      editorHint.textContent = TOOL_HINTS[editorState.tool] || "";
    });
  });

  chkEditorPanic.addEventListener("change", () => {
    state.customLevel.panicOnDiamond = chkEditorPanic.checked;
  });

  btnEditorPlay.addEventListener("click", () => {
    if (audio) audio.playUIClick();
    startCustomPlaytest();
  });

  btnEditorSave.addEventListener("click", () => {
    if (audio) audio.playUIClick();
    finishPendingEditorChain();
    const ok = saveCustomLevelToStorage(state.customLevel);
    showBanner(
      ok ? "✓ CUSTOM LEVEL TERSIMPAN DI BROWSER!" : "GAGAL MENYIMPAN LEVEL",
      ok ? "gold" : "red",
      1.6
    );
  });

  btnEditorTemplate.addEventListener("click", () => {
    if (audio) audio.playUIClick();
    finishPendingEditorChain();
    const copy = cloneLevelData(LEVELS[state.levelIndex]);
    copy.name = `Remix ${LEVELS[state.levelIndex].name}`;
    state.customLevel = copy;
    chkEditorPanic.checked = !!copy.panicOnDiamond;
    syncEditorPreviewState();
    showBanner(`📋 DISALIN DARI LEVEL ${state.levelIndex + 1}`, "gold", 1.4);
  });

  btnEditorClear.addEventListener("click", () => {
    if (audio) audio.playUIClick();
    finishPendingEditorChain();
    state.customLevel = createBlankCustomLevel();
    state.customLevel.walls = OUTER_WALLS.map((w) => ({ ...w }));
    state.customLevel.guards = [];
    state.customLevel.cctvs = [];
    state.customLevel.carpets = [];
    chkEditorPanic.checked = false;
    syncEditorPreviewState();
    showBanner("🧹 RUANGAN DIKOSONGKAN", "amber", 1.2);
  });

  btnBackToEdit.addEventListener("click", () => {
    if (audio) audio.playUIClick();
    enterEditorMode();
  });

  btnExitEditor.addEventListener("click", () => {
    if (audio) audio.playUIClick();
    exitEditorToCampaign();
  });

  function eraseObjectAt(px, py) {
    const cl = state.customLevel;

    // 1. Hapus Penjaga
    for (let i = cl.guards.length - 1; i >= 0; i--) {
      const g = cl.guards[i];
      if (g.waypoints.some((wp) => Math.hypot(px - wp.x, py - wp.y) < 18)) {
        if (editorState.activeGuard === g) editorState.activeGuard = null;
        cl.guards.splice(i, 1);
        syncEditorPreviewState();
        return true;
      }
    }

    // 2. Hapus CCTV
    for (let i = cl.cctvs.length - 1; i >= 0; i--) {
      const c = cl.cctvs[i];
      if (
        Math.hypot(px - c.mountX, py - c.mountY) < 18 ||
        Math.hypot(px - c.originX, py - c.originY) < 18
      ) {
        cl.cctvs.splice(i, 1);
        syncEditorPreviewState();
        return true;
      }
    }

    // 3. Hapus Laser
    for (let i = cl.lasers.length - 1; i >= 0; i--) {
      const ls = cl.lasers[i];
      if (segmentIntersectsCircle(ls.x1, ls.y1, ls.x2, ls.y2, px, py, 10)) {
        if (ls.type === "switch" && ls.switchId) {
          cl.switches = cl.switches.filter((s) => s.id !== ls.switchId);
        }
        cl.lasers.splice(i, 1);
        syncEditorPreviewState();
        return true;
      }
    }

    // 4. Hapus Saklar (+ laser terkaitnya)
    for (let i = cl.switches.length - 1; i >= 0; i--) {
      const sw = cl.switches[i];
      if (Math.hypot(px - sw.x, py - sw.y) < 20) {
        cl.lasers = cl.lasers.filter((l) => l.switchId !== sw.id);
        cl.switches.splice(i, 1);
        syncEditorPreviewState();
        return true;
      }
    }

    // 5. Hapus Dinding Dalam (bukan dinding batas luar)
    for (let i = cl.walls.length - 1; i >= 0; i--) {
      const w = cl.walls[i];
      if (w.outer || i < 4) continue;
      if (px >= w.x && px <= w.x + w.w && py >= w.y && py <= w.y + w.h) {
        cl.walls.splice(i, 1);
        syncEditorPreviewState();
        return true;
      }
    }

    // 6. Hapus Karpet
    for (let i = cl.carpets.length - 1; i >= 0; i--) {
      const cp = cl.carpets[i];
      if (px >= cp.x && px <= cp.x + cp.w && py >= cp.y && py <= cp.y + cp.h) {
        cl.carpets.splice(i, 1);
        syncEditorPreviewState();
        return true;
      }
    }

    return false;
  }

  canvas.addEventListener("contextmenu", (e) => {
    if (!state.editorActive) return;
    e.preventDefault();
    const pos = getCanvasCoords(e);
    if (eraseObjectAt(pos.rawX, pos.rawY) && audio) {
      audio.playUIClick();
    }
  });

  canvas.addEventListener("pointerdown", (e) => {
    if (!state.editorActive || e.button === 2) return;
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);

    const pos = getCanvasCoords(e);
    const cl = state.customLevel;
    const tool = editorState.tool;

    if (tool === "erase") {
      if (eraseObjectAt(pos.rawX, pos.rawY) && audio) audio.playUIClick();
      return;
    }

    if (tool === "start") {
      cl.playerStart = { x: snap10(pos.x), y: snap10(pos.y) };
      if (audio) audio.playUIClick();
      syncEditorPreviewState();
      return;
    }

    if (tool === "exit") {
      cl.exit = {
        x: clamp(snap10(pos.x - 30), 20, CANVAS_W - 80),
        y: clamp(snap10(pos.y - 30), 20, CANVAS_H - 80),
        w: 60,
        h: 60,
      };
      if (audio) audio.playUIClick();
      syncEditorPreviewState();
      return;
    }

    if (tool === "diamond") {
      cl.diamond = {
        x: clamp(snap10(pos.x), 42, CANVAS_W - 42),
        y: clamp(snap10(pos.y), 42, CANVAS_H - 42),
      };
      if (audio) audio.playUIClick();
      syncEditorPreviewState();
      return;
    }

    if (tool === "guard") {
      const gx = clamp(snap10(pos.x), 36, CANVAS_W - 36);
      const gy = clamp(snap10(pos.y), 36, CANVAS_H - 36);
      if (!editorState.activeGuard) {
        const newGuard = {
          speed: 124,
          fov: (48 * Math.PI) / 180,
          range: 205,
          waypoints: [{ x: gx, y: gy }],
        };
        cl.guards.push(newGuard);
        editorState.activeGuard = newGuard;
        editorHint.textContent =
          "Klik titik berikutnya untuk rute patroli penjaga ini (klik titik awal atau tekan Enter jika selesai).";
      } else {
        const first = editorState.activeGuard.waypoints[0];
        if (
          editorState.activeGuard.waypoints.length >= 2 &&
          Math.hypot(gx - first.x, gy - first.y) < 20
        ) {
          finishPendingEditorChain();
        } else {
          editorState.activeGuard.waypoints.push({ x: gx, y: gy });
        }
      }
      if (audio) audio.playUIClick();
      syncEditorPreviewState();
      return;
    }

    if (tool === "switch_laser" && !editorState.pendingSwitchId) {
      const swId = `sw_${Date.now()}`;
      const colors = ["#f59e0b", "#c084fc", "#38bdf8"];
      const col = colors[cl.switches.length % colors.length];
      cl.switches.push({
        id: swId,
        x: clamp(snap10(pos.x), 40, CANVAS_W - 40),
        y: clamp(snap10(pos.y), 40, CANVAS_H - 40),
        color: col,
        label: `SW-${cl.switches.length + 1}`,
      });
      editorState.pendingSwitchId = swId;
      editorHint.textContent =
        "Saklar terpasang! Sekarang klik & seret di lokasi mana saja untuk menaruh Laser penguncinya.";
      if (audio) audio.playSwitchClick();
      syncEditorPreviewState();
      return;
    }

    // Alat berbasis drag: wall, carpet, cctv, laser_timed, atau tahap 2 switch_laser
    editorState.isDragging = true;
    editorState.startX = snap10(pos.rawX);
    editorState.startY = snap10(pos.rawY);
    editorState.curX = editorState.startX;
    editorState.curY = editorState.startY;
  });

  canvas.addEventListener("pointermove", (e) => {
    if (!state.editorActive || !editorState.isDragging) return;
    const pos = getCanvasCoords(e);
    editorState.curX = snap10(pos.rawX);
    editorState.curY = snap10(pos.rawY);
  });

  canvas.addEventListener("pointerup", () => {
    if (!state.editorActive || !editorState.isDragging) return;
    editorState.isDragging = false;

    const cl = state.customLevel;
    const tool = editorState.tool;
    const x1 = editorState.startX;
    const y1 = editorState.startY;
    const x2 = editorState.curX;
    const y2 = editorState.curY;

    if (tool === "wall" || tool === "carpet") {
      const rx = clamp(Math.min(x1, x2), 20, CANVAS_W - 40);
      const ry = clamp(Math.min(y1, y2), 20, CANVAS_H - 40);
      const rw = clamp(Math.abs(x2 - x1), 20, CANVAS_W - 20 - rx);
      const rh = clamp(Math.abs(y2 - y1), 20, CANVAS_H - 20 - ry);

      if (tool === "wall") {
        cl.walls.push({ x: rx, y: ry, w: rw, h: rh });
      } else {
        cl.carpets.push({ x: rx, y: ry, w: rw, h: rh });
      }
      if (audio) audio.playUIClick();
      syncEditorPreviewState();
      return;
    }

    if (tool === "cctv") {
      const mx = clamp(x1, 20, CANVAS_W - 20);
      const my = clamp(y1, 20, CANVAS_H - 20);
      const ang =
        Math.hypot(x2 - x1, y2 - y1) > 8
          ? Math.atan2(y2 - y1, x2 - x1)
          : Math.PI / 2;

      // Geser titik origin keluar sedikit jika dipasang menempel di dinding
      let ox = mx + Math.cos(ang) * 5;
      let oy = my + Math.sin(ang) * 5;
      ox = clamp(ox, 24, CANVAS_W - 24);
      oy = clamp(oy, 24, CANVAS_H - 24);

      cl.cctvs.push({
        mountX: mx,
        mountY: my,
        originX: ox,
        originY: oy,
        baseAngle: ang,
        sweepHalfAngle: 0.65,
        sweepSpeed: 1.35,
        phase: 0,
        fov: (40 * Math.PI) / 180,
        range: 215,
      });
      if (audio) audio.playUIClick();
      syncEditorPreviewState();
      return;
    }

    if (tool === "laser_timed" || (tool === "switch_laser" && editorState.pendingSwitchId)) {
      if (Math.hypot(x2 - x1, y2 - y1) >= 24) {
        if (tool === "laser_timed") {
          cl.lasers.push({
            x1: clamp(x1, 20, CANVAS_W - 20),
            y1: clamp(y1, 20, CANVAS_H - 20),
            x2: clamp(x2, 20, CANVAS_W - 20),
            y2: clamp(y2, 20, CANVAS_H - 20),
            type: "timed",
            onDuration: 1.5,
            offDuration: 1.5,
            phaseOffset: 0,
          });
        } else {
          const sw = cl.switches.find((s) => s.id === editorState.pendingSwitchId);
          cl.lasers.push({
            x1: clamp(x1, 20, CANVAS_W - 20),
            y1: clamp(y1, 20, CANVAS_H - 20),
            x2: clamp(x2, 20, CANVAS_W - 20),
            y2: clamp(y2, 20, CANVAS_H - 20),
            type: "switch",
            switchId: editorState.pendingSwitchId,
            color: sw ? sw.color : "#f59e0b",
          });
          editorState.pendingSwitchId = null;
          editorHint.textContent = TOOL_HINTS.switch_laser;
        }
        if (audio) audio.playLaserToggle(true, false);
        syncEditorPreviewState();
      }
    }
  });

  // =========================================================
  // MATEMATIKA, KOLISI & RAYCASTING (DINDING + ASAP SMOKE BOMB)
  // =========================================================
  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function normalizeAngle(a) {
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
  }

  function rotateTowards(current, target, maxStep) {
    const diff = normalizeAngle(target - current);
    if (Math.abs(diff) <= maxStep) return target;
    return current + Math.sign(diff) * maxStep;
  }

  function circleIntersectsRect(cx, cy, r, rect) {
    const nearestX = clamp(cx, rect.x, rect.x + rect.w);
    const nearestY = clamp(cy, rect.y, rect.y + rect.h);
    const dx = cx - nearestX;
    const dy = cy - nearestY;
    return dx * dx + dy * dy < r * r;
  }

  function segmentIntersectsCircle(x1, y1, x2, y2, cx, cy, r) {
    const vx = x2 - x1;
    const vy = y2 - y1;
    const lenSq = vx * vx + vy * vy;
    let t = 0;
    if (lenSq > 0.0001) {
      t = clamp(((cx - x1) * vx + (cy - y1) * vy) / lenSq, 0, 1);
    }
    const nearX = x1 + t * vx;
    const nearY = y1 + t * vy;
    const dx = cx - nearX;
    const dy = cy - nearY;
    return dx * dx + dy * dy < r * r;
  }

  function resolveCircleWalls(entity, radius, walls) {
    for (let i = 0; i < walls.length; i++) {
      const w = walls[i];
      const nearestX = clamp(entity.x, w.x, w.x + w.w);
      const nearestY = clamp(entity.y, w.y, w.y + w.h);
      const dx = entity.x - nearestX;
      const dy = entity.y - nearestY;
      const distSq = dx * dx + dy * dy;

      if (distSq < radius * radius) {
        const dist = Math.sqrt(distSq);
        if (dist > 0.0001) {
          const overlap = radius - dist;
          entity.x += (dx / dist) * overlap;
          entity.y += (dy / dist) * overlap;
        } else {
          entity.y -= radius;
        }
      }
    }
  }

  // Menghitung jarak sinar ke dinding ATAU gumpalan asap Smoke Bomb aktif
  function rayObstacleDistance(ox, oy, dx, dy, maxDist, walls, smokeClouds) {
    let best = maxDist;

    for (let i = 0; i < walls.length; i++) {
      const w = walls[i];
      let tmin = 0;
      let tmax = best;

      if (Math.abs(dx) < 1e-8) {
        if (ox < w.x || ox > w.x + w.w) continue;
      } else {
        const invDx = 1 / dx;
        let tx1 = (w.x - ox) * invDx;
        let tx2 = (w.x + w.w - ox) * invDx;
        if (tx1 > tx2) {
          const tmp = tx1;
          tx1 = tx2;
          tx2 = tmp;
        }
        if (tx1 > tmin) tmin = tx1;
        if (tx2 < tmax) tmax = tx2;
        if (tmin > tmax) continue;
      }

      if (Math.abs(dy) < 1e-8) {
        if (oy < w.y || oy > w.y + w.h) continue;
      } else {
        const invDy = 1 / dy;
        let ty1 = (w.y - oy) * invDy;
        let ty2 = (w.y + w.h - oy) * invDy;
        if (ty1 > ty2) {
          const tmp = ty1;
          ty1 = ty2;
          ty2 = tmp;
        }
        if (ty1 > tmin) tmin = ty1;
        if (ty2 < tmax) tmax = ty2;
        if (tmin > tmax) continue;
      }

      if (tmin < best) {
        best = tmin;
      }
    }

    // Sinar senter & CCTV terhalang oleh gumpalan Smoke Bomb aktif
    if (smokeClouds && smokeClouds.length > 0) {
      for (let i = 0; i < smokeClouds.length; i++) {
        const sc = smokeClouds[i];
        if (sc.timer <= 0.2) continue;
        const r = sc.currentRadius * 0.85;
        const fx = ox - sc.x;
        const fy = oy - sc.y;
        const c = fx * fx + fy * fy - r * r;

        if (c <= 0) {
          // Sumber cahaya berada tepat di dalam kepulan asap tebal
          best = Math.min(best, 22);
        } else {
          const b = 2 * (fx * dx + fy * dy);
          const disc = b * b - 4 * c;
          if (disc >= 0) {
            const t = (-b - Math.sqrt(disc)) * 0.5;
            if (t >= 0 && t < best) {
              best = t;
            }
          }
        }
      }
    }

    return best;
  }

  function computeConePolygon(
    ox,
    oy,
    dir,
    halfFov,
    range,
    walls,
    corners,
    smokeClouds
  ) {
    const relAngles = [];
    const steps = 56;

    for (let i = 0; i <= steps; i++) {
      relAngles.push(-halfFov + (i / steps) * (halfFov * 2));
    }

    const rangeSq = (range + 40) * (range + 40);
    for (let i = 0; i < corners.length; i++) {
      const c = corners[i];
      const vx = c.x - ox;
      const vy = c.y - oy;
      if (vx * vx + vy * vy > rangeSq) continue;

      const rel = normalizeAngle(Math.atan2(vy, vx) - dir);
      if (Math.abs(rel) < halfFov) {
        const eps = 0.0005;
        if (rel - eps > -halfFov) relAngles.push(rel - eps);
        relAngles.push(rel);
        if (rel + eps < halfFov) relAngles.push(rel + eps);
      }
    }

    // Tambahkan sudut singgung tepi gumpalan asap agar bayangan asap mulus
    if (smokeClouds) {
      for (const sc of smokeClouds) {
        if (sc.timer <= 0.2) continue;
        const dist = Math.hypot(sc.x - ox, sc.y - oy);
        const r = sc.currentRadius * 0.85;
        if (dist > r && dist < range + r) {
          const centerRel = normalizeAngle(
            Math.atan2(sc.y - oy, sc.x - ox) - dir
          );
          const tang = Math.asin(clamp(r / dist, -1, 1));
          [-tang - 0.01, -tang, tang, tang + 0.01].forEach((off) => {
            const candidate = centerRel + off;
            if (Math.abs(candidate) < halfFov) relAngles.push(candidate);
          });
        }
      }
    }

    relAngles.sort((a, b) => a - b);

    const pts = [{ x: ox, y: oy }];
    for (let i = 0; i < relAngles.length; i++) {
      const a = dir + relAngles[i];
      const dx = Math.cos(a);
      const dy = Math.sin(a);
      const dist = rayObstacleDistance(
        ox,
        oy,
        dx,
        dy,
        range,
        walls,
        smokeClouds
      );
      pts.push({
        x: ox + dx * dist,
        y: oy + dy * dist,
      });
    }

    return pts;
  }

  function isPlayerInSmoke(px, py) {
    for (const sc of state.smokeClouds) {
      if (sc.timer <= 0.2) continue;
      if (Math.hypot(px - sc.x, py - sc.y) <= sc.currentRadius * 0.92) {
        return true;
      }
    }
    return false;
  }

  function isPlayerInLightCone(
    px,
    py,
    radius,
    ox,
    oy,
    dir,
    halfFov,
    range,
    walls,
    smokeClouds
  ) {
    const sampleRadius = radius * 0.7;
    for (let i = -1; i < 6; i++) {
      let sx = px;
      let sy = py;
      if (i >= 0) {
        const a = (i * Math.PI) / 3;
        sx += Math.cos(a) * sampleRadius;
        sy += Math.sin(a) * sampleRadius;
      }

      const vx = sx - ox;
      const vy = sy - oy;
      const distSq = vx * vx + vy * vy;
      if (distSq > range * range) continue;

      const dist = Math.sqrt(distSq);
      if (dist < 0.001) return true;

      const relAngle = Math.abs(normalizeAngle(Math.atan2(vy, vx) - dir));
      if (relAngle > halfFov) continue;

      const hitDist = rayObstacleDistance(
        ox,
        oy,
        vx / dist,
        vy / dist,
        dist,
        walls,
        smokeClouds
      );
      if (hitDist >= dist - 0.5) {
        return true;
      }
    }
    return false;
  }

  // =========================================================
  // PRE-RENDER LANTAI MARMER GELAP & KARPET MERAH MUSEUM
  // =========================================================
  function buildFloorCache(carpets, seedOffset) {
    const tile = 40;
    floorCtx.fillStyle = "#12131b";
    floorCtx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    for (let gy = 0; gy < CANVAS_H; gy += tile) {
      for (let gx = 0; gx < CANVAS_W; gx += tile) {
        const ix = gx / tile;
        const iy = gy / tile;
        const hash =
          Math.sin(ix * 127.1 + iy * 311.7 + seedOffset * 19.3) * 43758.5453;
        const rnd = hash - Math.floor(hash);

        const isAlt = (ix + iy) % 2 === 0;
        floorCtx.fillStyle = isAlt ? "#141620" : "#11131b";
        floorCtx.fillRect(gx, gy, tile, tile);

        floorCtx.fillStyle = "rgba(255, 255, 255, 0.018)";
        floorCtx.fillRect(gx + 1, gy + 1, tile - 2, 1);
        floorCtx.fillRect(gx + 1, gy + 1, 1, tile - 2);

        if (rnd > 0.28) {
          floorCtx.save();
          floorCtx.beginPath();
          floorCtx.rect(gx + 1, gy + 1, tile - 2, tile - 2);
          floorCtx.clip();

          floorCtx.strokeStyle =
            rnd > 0.65
              ? "rgba(148, 163, 184, 0.055)"
              : "rgba(100, 116, 139, 0.04)";
          floorCtx.lineWidth = 1;
          floorCtx.beginPath();
          const startX = gx + rnd * 18;
          const startY = gy + (1 - rnd) * 14;
          floorCtx.moveTo(startX, startY);
          floorCtx.bezierCurveTo(
            gx + 14,
            gy + 22,
            gx + 26,
            gy + 16,
            gx + tile - 2,
            gy + tile - rnd * 14
          );
          floorCtx.stroke();
          floorCtx.restore();
        }

        floorCtx.strokeStyle = "#0b0c12";
        floorCtx.lineWidth = 1;
        floorCtx.strokeRect(gx + 0.5, gy + 0.5, tile, tile);
      }
    }

    for (const cp of carpets) {
      floorCtx.save();
      floorCtx.fillStyle = "rgba(0, 0, 0, 0.35)";
      floorCtx.fillRect(cp.x + 2, cp.y + 2, cp.w, cp.h);

      const cGrad = floorCtx.createLinearGradient(
        cp.x,
        cp.y,
        cp.x + cp.w,
        cp.y + cp.h
      );
      cGrad.addColorStop(0, "#591321");
      cGrad.addColorStop(0.5, "#741a2b");
      cGrad.addColorStop(1, "#52111e");
      floorCtx.fillStyle = cGrad;
      floorCtx.fillRect(cp.x, cp.y, cp.w, cp.h);

      floorCtx.strokeStyle = "rgba(255, 200, 210, 0.04)";
      floorCtx.lineWidth = 1;
      floorCtx.beginPath();
      for (let y = cp.y + 6; y < cp.y + cp.h - 4; y += 6) {
        floorCtx.moveTo(cp.x + 6, y);
        floorCtx.lineTo(cp.x + cp.w - 6, y);
      }
      floorCtx.stroke();

      floorCtx.strokeStyle = "#c9a227";
      floorCtx.lineWidth = 1.5;
      floorCtx.strokeRect(cp.x + 3, cp.y + 3, cp.w - 6, cp.h - 6);

      floorCtx.strokeStyle = "rgba(250, 204, 21, 0.35)";
      floorCtx.lineWidth = 1;
      floorCtx.strokeRect(cp.x + 6, cp.y + 6, cp.w - 12, cp.h - 12);

      floorCtx.restore();
    }
  }

  // =========================================================
  // MANAJEMEN LEVEL, SMOKE BOMB & BANNER
  // =========================================================
  function showBanner(text, color = "red", duration = 1.4) {
    state.alertReason = text;
    state.alertBannerColor = color;
    state.alertBannerTimer = duration;
  }

  function getActiveLevelKey() {
    return state.isCustomPlaytest ? "custom" : `lvl_${state.levelIndex}`;
  }

  function getActiveLevelDef() {
    return state.isCustomPlaytest ? state.customLevel : LEVELS[state.levelIndex];
  }

  function reloadActiveStage(keepFlash = false) {
    if (state.isCustomPlaytest) {
      loadStageFromDefinition(state.customLevel, keepFlash);
    } else {
      loadLevel(state.levelIndex, keepFlash);
    }
  }

  function loadLevel(index, keepFlash = false) {
    state.levelIndex = index;
    loadStageFromDefinition(LEVELS[index], keepFlash);
  }

  function loadStageFromDefinition(lvl, keepFlash = false) {
    state.levelTime = 0;
    state.diamondCollected = false;
    state.panicMode = false;
    state.boxDenyFlash = 0;
    state.smokeClouds = [];

    if (audio) {
      audio.setBGMMode("normal");
    }

    if (!keepFlash) {
      state.redFlash = 0;
      state.shakeTime = 0;
      state.alertBannerTimer = 0;
    }

    state.player.x = lvl.playerStart.x;
    state.player.y = lvl.playerStart.y;
    state.player.angle = -Math.PI / 2;
    state.player.isMoving = false;
    state.player.walkPhase = 0;
    state.player.stepTimer = 0.05;
    state.player.boxState = "ready";
    state.player.boxTimer = 0;
    state.player.boxAnimTime = 0;
    state.player.smokeCharges = 1;

    state.exit = { ...lvl.exit };
    state.diamond = { ...lvl.diamond };
    state.walls = lvl.walls.map((w) => ({ ...w }));
    state.carpets = (lvl.carpets || []).map((c) => ({ ...c }));

    buildFloorCache(state.carpets, state.isCustomPlaytest ? 9 : state.levelIndex + 1);

    state.wallCorners = [];
    for (const w of state.walls) {
      state.wallCorners.push(
        { x: w.x, y: w.y },
        { x: w.x + w.w, y: w.y },
        { x: w.x, y: w.y + w.h },
        { x: w.x + w.w, y: w.y + w.h }
      );
    }

    state.switches = (lvl.switches || []).map((sw) => ({
      ...sw,
      activated: false,
      animPop: 0,
    }));

    state.lasers = (lvl.lasers || []).map((ls) => {
      let active = true;
      if (ls.type === "timed") {
        const period = ls.onDuration + ls.offDuration;
        active = ls.phaseOffset % period < ls.onDuration;
      }
      return {
        ...ls,
        active,
        warningSoon: false,
      };
    });

    state.guards = (lvl.guards || []).map((g) => {
      const wps =
        g.waypoints && g.waypoints.length > 0
          ? g.waypoints
          : [{ x: 400, y: 300 }];
      const start = wps[0];
      const next = wps[1 % wps.length];
      return {
        x: start.x,
        y: start.y,
        angle: Math.atan2(next.y - start.y, next.x - start.x),
        baseSpeed: g.speed || 120,
        speed: g.speed || 120,
        fov: g.fov || (48 * Math.PI) / 180,
        range: g.range || 205,
        waypoints: wps,
        targetIdx: 1 % wps.length,
        waitTimer: 0,
        walkPhase: 0,
        inSmoke: false,
        lightOx: start.x,
        lightOy: start.y,
        conePoly: [],
      };
    });

    state.cctvs = (lvl.cctvs || []).map((c) => ({
      ...c,
      angle: c.baseAngle + Math.sin(c.phase || 0) * c.sweepHalfAngle,
      conePoly: [],
    }));

    updateHUD();
  }

  function restartFullGame() {
    state.gameWon = false;
    state.isCustomPlaytest = false;
    state.accumulatedTime = 0;
    state.cleanFullRun = true;
    state.totalCaught = 0;
    victoryOverlay.classList.add("hidden");
    playtestBar.classList.add("hidden");
    syncTouchVisibility();
    loadLevel(0);
  }

  function toggleCardboardBox() {
    const p = state.player;
    if (p.boxState === "ready") {
      p.boxState = "active";
      p.boxTimer = BOX_MAX_DURATION;
      p.boxAnimTime = 0;
      p.isMoving = false;
      if (audio) audio.playBoxEnter();
    } else if (p.boxState === "active") {
      p.boxState = "cooldown";
      p.boxTimer = BOX_COOLDOWN;
      if (audio) audio.playBoxExit();
    } else if (p.boxState === "cooldown") {
      state.boxDenyFlash = 0.28;
      if (audio) audio.playBoxDeny();
    }
  }

  function deploySmokeBomb() {
    const p = state.player;
    if (p.smokeCharges <= 0) {
      if (audio) audio.playBoxDeny();
      showBanner("SMOKE BOMB SUDAH HABIS!", "red", 0.9);
      return;
    }

    p.smokeCharges -= 1;
    if (audio) audio.playSmokeBomb();

    const puffs = [];
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
      puffs.push({
        angle: a,
        distRatio: i < 4 ? 0.25 + Math.random() * 0.2 : 0.52 + Math.random() * 0.36,
        radius: 18 + Math.random() * 14,
        spin: (Math.random() - 0.5) * 0.9,
      });
    }

    state.smokeClouds.push({
      x: p.x,
      y: p.y,
      timer: SMOKE_DURATION,
      maxTimer: SMOKE_DURATION,
      currentRadius: 16,
      puffs,
    });
  }

  function triggerCaught(reasonText) {
    state.totalCaught += 1;
    state.redFlash = 0.9;
    state.shakeTime = 0.32;
    state.shakeIntensity = 7.5;
    showBanner(reasonText, "red", 1.25);
    if (audio) audio.playCaught();
    reloadActiveStage(true);
  }

  function completeCurrentLevel() {
    const clearTime = state.levelTime;
    const lvlKey = getActiveLevelKey();
    const prevBest = records.levels[lvlKey];
    let isNewLevelBest = false;

    if (typeof prevBest !== "number" || clearTime < prevBest) {
      records.levels[lvlKey] = clearTime;
      saveRecords(records);
      isNewLevelBest = true;
    }

    if (state.isCustomPlaytest) {
      if (audio) {
        audio.playLevelWin(false);
        if (isNewLevelBest) audio.playNewRecord();
      }
      state.greenFlash = 0.6;
      showBanner(
        isNewLevelBest
          ? `★ CUSTOM CLEAR! REKOR BARU ${formatTime(clearTime)}`
          : `✓ CUSTOM LEVEL SELESAI (${formatTime(clearTime)})`,
        "gold",
        2.2
      );
      loadStageFromDefinition(state.customLevel, true);
      return;
    }

    state.accumulatedTime += clearTime;
    const isFinal = state.levelIndex + 1 >= LEVELS.length;

    if (audio) {
      audio.playLevelWin(isFinal);
      if (isNewLevelBest) audio.playNewRecord();
    }

    if (!isFinal) {
      state.greenFlash = 0.55;
      const clearedNum = state.levelIndex + 1;
      loadLevel(state.levelIndex + 1, true);
      if (isNewLevelBest) {
        showBanner(
          `★ REKOR BARU LEVEL ${clearedNum}: ${formatTime(clearTime)}!`,
          "gold",
          1.9
        );
      }
    } else {
      state.gameWon = true;
      state.panicMode = false;
      if (audio) audio.setBGMMode("normal");
      keys.clear();
      resetJoystick();
      syncTouchVisibility();

      if (state.cleanFullRun) {
        if (
          typeof records.fullRun !== "number" ||
          state.accumulatedTime < records.fullRun
        ) {
          records.fullRun = state.accumulatedTime;
          saveRecords(records);
        }
      }

      finalTimeEl.textContent = formatTime(state.accumulatedTime);
      finalBestTotalEl.textContent =
        typeof records.fullRun === "number"
          ? formatTime(records.fullRun)
          : formatTime(state.accumulatedTime);
      finalCaughtEl.textContent = `${state.totalCaught}x`;
      renderVictoryBestList();
      victoryOverlay.classList.remove("hidden");
    }
  }

  function renderVictoryBestList() {
    bestTimesListEl.innerHTML = "";
    LEVELS.forEach((lvl, idx) => {
      const row = document.createElement("div");
      row.className = "best-row";
      const best = records.levels[`lvl_${idx}`];
      const left = document.createElement("span");
      left.textContent = `L${idx + 1} · ${lvl.name}`;
      const right = document.createElement("span");
      right.textContent = typeof best === "number" ? `★ ${formatTime(best)}` : "--:--.-";
      row.appendChild(left);
      row.appendChild(right);
      bestTimesListEl.appendChild(row);
    });
  }

  // =========================================================
  // UPDATE LOOP
  // =========================================================
  function update(dt) {
    state.animClock += dt;

    if (state.redFlash > 0) state.redFlash = Math.max(0, state.redFlash - dt * 2.3);
    if (state.greenFlash > 0) state.greenFlash = Math.max(0, state.greenFlash - dt * 2.0);
    if (state.shakeTime > 0) state.shakeTime = Math.max(0, state.shakeTime - dt);
    if (state.alertBannerTimer > 0) {
      state.alertBannerTimer = Math.max(0, state.alertBannerTimer - dt);
    }
    if (state.boxDenyFlash > 0) {
      state.boxDenyFlash = Math.max(0, state.boxDenyFlash - dt);
    }

    if (state.editorActive || state.gameWon) return;

    state.levelTime += dt;
    const p = state.player;

    // 1. Update Smoke Clouds
    for (let i = state.smokeClouds.length - 1; i >= 0; i--) {
      const sc = state.smokeClouds[i];
      sc.timer -= dt;
      const age = sc.maxTimer - sc.timer;
      const grow = clamp(age / 0.28, 0, 1);
      sc.currentRadius = SMOKE_RADIUS * (0.3 + 0.7 * grow);
      if (sc.timer <= 0) {
        state.smokeClouds.splice(i, 1);
      }
    }

    // 2. Update Mode Kardus
    if (p.boxState === "active") {
      p.boxAnimTime += dt;
      p.boxTimer -= dt;
      if (p.boxTimer <= 0) {
        p.boxState = "cooldown";
        p.boxTimer = BOX_COOLDOWN;
        if (audio) audio.playBoxExit();
      }
    } else if (p.boxState === "cooldown") {
      p.boxTimer -= dt;
      if (p.boxTimer <= 0) {
        p.boxState = "ready";
        p.boxTimer = 0;
        if (audio) audio.playBoxReady();
      }
    }

    // 3. Pergerakan Pemain (Keyboard WASD/Panah + Virtual Joystick)
    p.isMoving = false;
    if (p.boxState !== "active") {
      let moveX = touchState.vecX;
      let moveY = touchState.vecY;

      if (keys.has("KeyW") || keys.has("ArrowUp")) moveY -= 1;
      if (keys.has("KeyS") || keys.has("ArrowDown")) moveY += 1;
      if (keys.has("KeyA") || keys.has("ArrowLeft")) moveX -= 1;
      if (keys.has("KeyD") || keys.has("ArrowRight")) moveX += 1;

      const mag = Math.hypot(moveX, moveY);
      if (mag > 0.05) {
        p.isMoving = true;
        const speedFactor = Math.min(1, mag);
        const nx = moveX / mag;
        const ny = moveY / mag;

        p.x += nx * PLAYER_SPEED * speedFactor * dt;
        resolveCircleWalls(p, PLAYER_RADIUS, state.walls);

        p.y += ny * PLAYER_SPEED * speedFactor * dt;
        resolveCircleWalls(p, PLAYER_RADIUS, state.walls);

        const targetAngle = Math.atan2(ny, nx);
        p.angle = rotateTowards(p.angle, targetAngle, 15 * dt);

        p.walkPhase += dt * 15 * speedFactor;
        p.stepTimer -= dt * speedFactor;
        if (p.stepTimer <= 0) {
          p.stepTimer = 0.24;
          if (audio) audio.playFootstep();
        }
      }
    }

    if (!p.isMoving) {
      p.walkPhase += (0 - Math.sin(p.walkPhase)) * Math.min(1, dt * 10);
      p.stepTimer = 0.06;
    }

    // 4. Cek Saklar Lantai
    for (const sw of state.switches) {
      if (sw.animPop > 0) sw.animPop = Math.max(0, sw.animPop - dt * 4);
      if (!sw.activated) {
        const distSw = Math.hypot(p.x - sw.x, p.y - sw.y);
        if (distSw <= PLAYER_RADIUS + SWITCH_RADIUS) {
          sw.activated = true;
          sw.animPop = 1.0;
          if (audio) {
            audio.playSwitchClick();
            audio.playLaserToggle(false, false);
          }
        }
      }
    }

    // 5. Update Laser
    for (const ls of state.lasers) {
      const prevActive = ls.active;

      if (ls.type === "timed") {
        const period = ls.onDuration + ls.offDuration;
        const cyclePos = (state.levelTime + ls.phaseOffset) % period;
        ls.active = cyclePos < ls.onDuration;
        ls.warningSoon = !ls.active && period - cyclePos <= 0.35;

        if (ls.active !== prevActive && audio) {
          audio.playLaserToggle(ls.active, true);
        }
      } else if (ls.type === "switch") {
        const linkedSwitch = state.switches.find((s) => s.id === ls.switchId);
        ls.active = linkedSwitch ? !linkedSwitch.activated : true;
        ls.warningSoon = false;
      }
    }

    // 6. Update Penjaga Patroli (termasuk efek pelambatan di dalam asap Smoke Bomb)
    for (let i = 0; i < state.guards.length; i++) {
      const g = state.guards[i];
      g.inSmoke = isPlayerInSmoke(g.x, g.y);

      let spd = state.panicMode ? g.baseSpeed * 1.3 : g.baseSpeed;
      if (g.inSmoke) spd *= 0.4; // Penjaga kebingungan/batuk di dalam asap
      g.speed = spd;

      const wp = g.waypoints[g.targetIdx];
      const dx = wp.x - g.x;
      const dy = wp.y - g.y;
      const dist = Math.hypot(dx, dy);

      if (g.waypoints.length < 2) {
        // Penjaga statis
      } else if (g.waitTimer > 0) {
        g.waitTimer -= dt;
        const desiredAngle = Math.atan2(dy, dx);
        g.angle = rotateTowards(g.angle, desiredAngle, 7.5 * dt);
      } else if (dist < 4) {
        g.x = wp.x;
        g.y = wp.y;
        g.targetIdx = (g.targetIdx + 1) % g.waypoints.length;
        g.waitTimer = state.panicMode ? 0.12 : 0.22;
      } else {
        const desiredAngle = Math.atan2(dy, dx);
        g.angle = rotateTowards(g.angle, desiredAngle, 8.5 * dt);
        const step = Math.min(dist, g.speed * dt);
        g.x += (dx / dist) * step;
        g.y += (dy / dist) * step;
        g.walkPhase += dt * (g.speed * 0.11);
      }

      const fwdX = Math.cos(g.angle);
      const fwdY = Math.sin(g.angle);
      const rightX = -fwdY;
      const rightY = fwdX;
      g.lightOx = g.x + fwdX * 12 + rightX * 6;
      g.lightOy = g.y + fwdY * 12 + rightY * 6;

      g.conePoly = computeConePolygon(
        g.lightOx,
        g.lightOy,
        g.angle,
        g.fov / 2,
        g.range,
        state.walls,
        state.wallCorners,
        state.smokeClouds
      );
    }

    // 7. Update Kamera CCTV
    for (let i = 0; i < state.cctvs.length; i++) {
      const c = state.cctvs[i];
      const speedMul = state.panicMode ? 1.2 : 1.0;
      c.angle =
        c.baseAngle +
        Math.sin(state.levelTime * c.sweepSpeed * speedMul + (c.phase || 0)) *
          c.sweepHalfAngle;
      c.conePoly = computeConePolygon(
        c.originX,
        c.originY,
        c.angle,
        c.fov / 2,
        c.range,
        state.walls,
        state.wallCorners,
        state.smokeClouds
      );
    }

    // 8. Cek Pengambilan Berlian
    if (!state.diamondCollected) {
      const distDiamond = Math.hypot(p.x - state.diamond.x, p.y - state.diamond.y);
      if (distDiamond <= PLAYER_RADIUS + DIAMOND_RADIUS) {
        state.diamondCollected = true;
        const lvl = getActiveLevelDef();

        if (lvl.panicOnDiamond) {
          state.panicMode = true;
          state.shakeTime = 0.24;
          state.shakeIntensity = 4.5;
          showBanner("⚠ PANIC MODE! PENJAGA +30% LEBIH CEPAT!", "amber", 2.4);
          if (audio) {
            audio.setBGMMode("panic");
            audio.playDiamondAndDoor(true);
          }
        } else if (audio) {
          audio.setBGMMode("alert");
          audio.playDiamondAndDoor(false);
        }
      }
    }

    // 9. Cek Pintu Keluar
    if (state.diamondCollected) {
      if (circleIntersectsRect(p.x, p.y, PLAYER_RADIUS, state.exit)) {
        completeCurrentLevel();
        return;
      }
    }

    // 10. Cek Kolisi Laser Aktif
    for (let i = 0; i < state.lasers.length; i++) {
      const ls = state.lasers[i];
      if (!ls.active) continue;
      if (
        segmentIntersectsCircle(
          ls.x1,
          ls.y1,
          ls.x2,
          ls.y2,
          p.x,
          p.y,
          LASER_HIT_RADIUS
        )
      ) {
        triggerCaught("TERKENA SINAR LASER KEAMANAN!");
        return;
      }
    }

    // 11. Cek Deteksi Penjaga & CCTV (Kardus & Smoke Bomb menyembunyikan dari sorotan cahaya!)
    const isBoxed = p.boxState === "active";
    const hiddenBySmoke = isPlayerInSmoke(p.x, p.y);
    const hiddenFromLights = isBoxed || hiddenBySmoke;

    for (let i = 0; i < state.guards.length; i++) {
      const g = state.guards[i];

      if (isBoxed) {
        const boxRect = {
          x: p.x - BOX_HALF_SIZE,
          y: p.y - BOX_HALF_SIZE,
          w: BOX_HALF_SIZE * 2,
          h: BOX_HALF_SIZE * 2,
        };
        if (circleIntersectsRect(g.x, g.y, GUARD_RADIUS, boxRect)) {
          triggerCaught("KARDUS DITABRAK PENJAGA!");
          return;
        }
      } else {
        const distGuard = Math.hypot(p.x - g.x, p.y - g.y);
        if (distGuard < PLAYER_RADIUS + GUARD_RADIUS) {
          triggerCaught("TERTANGKAP PENJAGA!");
          return;
        }
      }

      if (!hiddenFromLights) {
        const seenByGuard = isPlayerInLightCone(
          p.x,
          p.y,
          PLAYER_RADIUS,
          g.lightOx,
          g.lightOy,
          g.angle,
          g.fov / 2,
          g.range,
          state.walls,
          state.smokeClouds
        );
        if (seenByGuard) {
          triggerCaught("TERSOROT SENTER PENJAGA!");
          return;
        }
      }
    }

    if (!hiddenFromLights) {
      for (let i = 0; i < state.cctvs.length; i++) {
        const c = state.cctvs[i];
        const seenByCCTV = isPlayerInLightCone(
          p.x,
          p.y,
          PLAYER_RADIUS,
          c.originX,
          c.originY,
          c.angle,
          c.fov / 2,
          c.range,
          state.walls,
          state.smokeClouds
        );
        if (seenByCCTV) {
          triggerCaught("TERDETEKSI KAMERA CCTV!");
          return;
        }
      }
    }

    updateHUD();
  }

  // =========================================================
  // RENDERING VISUAL DETAIL (HTML5 CANVAS)
  // =========================================================
  function render() {
    ctx.save();

    if (state.shakeTime > 0) {
      const ratio = clamp(state.shakeTime / 0.32, 0, 1);
      const mag = ratio * state.shakeIntensity;
      ctx.translate(
        (Math.random() - 0.5) * mag * 2,
        (Math.random() - 0.5) * mag * 2
      );
    }

    // 1. Lantai Marmer & Karpet Merah
    ctx.drawImage(floorCache, 0, 0);

    // 2. Jalur Patroli & Kabel Saklar
    drawPatrolPaths(state.editorActive);
    drawSwitchWires();

    // 3. Pintu Keluar & Lampu Indikator
    drawExitZone();

    // 4. Saklar Lantai
    drawSwitches();

    // 5. Pedestal & Berlian Berkilau
    drawDiamondAndPedestal();

    // 6. Bayangan Dinding
    drawWallShadows();

    // 7. Sorotan Cahaya Senter & CCTV
    for (const g of state.guards) {
      drawLightCone(
        g.conePoly,
        g.lightOx,
        g.lightOy,
        g.range,
        state.panicMode
          ? "rgba(255, 195, 85, 0.42)"
          : "rgba(255, 232, 98, 0.36)",
        "rgba(255, 210, 55, 0.14)",
        "rgba(255, 200, 40, 0.01)",
        "rgba(255, 232, 110, 0.2)"
      );
    }

    for (const c of state.cctvs) {
      drawLightCone(
        c.conePoly,
        c.originX,
        c.originY,
        c.range,
        "rgba(255, 55, 75, 0.40)",
        "rgba(239, 68, 68, 0.16)",
        "rgba(239, 68, 68, 0.01)",
        "rgba(255, 92, 108, 0.24)"
      );
    }

    // 8. Sinar Laser
    drawLasers();

    // 9. Dinding 3D
    drawWalls3D();

    // 10. Kamera CCTV
    for (const c of state.cctvs) {
      drawCCTVBody(c);
    }

    // 11. Karakter Pencuri & Penjaga
    drawPlayer();
    for (const g of state.guards) {
      drawGuard(g);
    }

    // 12. Gumpalan Asap Smoke Bomb Volumetrik (di atas karakter agar menyelimuti area)
    drawSmokeClouds();

    // 13. Overlay Pratinjau saat Mode Level Editor Aktif
    if (state.editorActive) {
      drawEditorOverlay();
    }

    // 14. Efek Panic Mode
    if (state.panicMode && !state.gameWon && !state.editorActive) {
      const pulse = 0.5 + 0.5 * Math.sin(state.animClock * 9.5);
      const grad = ctx.createRadialGradient(
        CANVAS_W / 2,
        CANVAS_H / 2,
        180,
        CANVAS_W / 2,
        CANVAS_H / 2,
        500
      );
      grad.addColorStop(0, `rgba(239, 68, 68, ${0.02 + pulse * 0.04})`);
      grad.addColorStop(1, `rgba(220, 38, 38, ${0.1 + pulse * 0.14})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    }

    // 15. Banner Notifikasi
    if (state.alertBannerTimer > 0 && state.alertReason) {
      const alpha = Math.min(1, state.alertBannerTimer * 1.6);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = "700 12.5px 'Segoe UI', system-ui, sans-serif";
      const textW = ctx.measureText(state.alertReason).width;
      const boxW = textW + 30;
      const boxX = (CANVAS_W - boxW) / 2;

      if (state.alertBannerColor === "gold") {
        ctx.fillStyle = "rgba(66, 32, 6, 0.92)";
        ctx.strokeStyle = "rgba(250, 204, 21, 0.85)";
      } else if (state.alertBannerColor === "amber") {
        ctx.fillStyle = "rgba(120, 53, 15, 0.92)";
        ctx.strokeStyle = "rgba(251, 191, 36, 0.8)";
      } else {
        ctx.fillStyle = "rgba(127, 29, 29, 0.92)";
        ctx.strokeStyle = "rgba(248, 113, 113, 0.75)";
      }

      ctx.lineWidth = 1.2;
      roundRect(ctx, boxX, 30, boxW, 28, 14);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle =
        state.alertBannerColor === "gold" || state.alertBannerColor === "amber"
          ? "#fde68a"
          : "#fecaca";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(state.alertReason, CANVAS_W / 2, 44);
      ctx.restore();
    }

    if (state.redFlash > 0) {
      ctx.fillStyle = `rgba(239, 68, 68, ${state.redFlash * 0.56})`;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    }

    if (state.greenFlash > 0) {
      ctx.fillStyle = `rgba(34, 197, 94, ${state.greenFlash * 0.35})`;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    }

    ctx.restore();
  }

  function drawSmokeClouds() {
    for (const sc of state.smokeClouds) {
      const fadeOut = clamp(sc.timer / 0.75, 0, 1);
      ctx.save();
      ctx.translate(sc.x, sc.y);

      // Halo kabut dasar
      const baseGrad = ctx.createRadialGradient(
        0,
        0,
        6,
        0,
        0,
        sc.currentRadius * 1.15
      );
      baseGrad.addColorStop(0, `rgba(148, 163, 184, ${0.72 * fadeOut})`);
      baseGrad.addColorStop(0.65, `rgba(100, 116, 139, ${0.52 * fadeOut})`);
      baseGrad.addColorStop(1, "rgba(71, 85, 105, 0)");
      ctx.fillStyle = baseGrad;
      ctx.beginPath();
      ctx.arc(0, 0, sc.currentRadius * 1.15, 0, Math.PI * 2);
      ctx.fill();

      // Gumpalan-gumpalan asap berputar lembut
      const elapsed = sc.maxTimer - sc.timer;
      for (const pf of sc.puffs) {
        const a = pf.angle + elapsed * pf.spin;
        const d = sc.currentRadius * pf.distRatio;
        const px = Math.cos(a) * d;
        const py = Math.sin(a) * d;
        const pr = pf.radius * (sc.currentRadius / SMOKE_RADIUS);

        ctx.fillStyle = `rgba(203, 213, 225, ${0.34 * fadeOut})`;
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
      }

      // Lingkaran tipis sisa waktu asap
      const ratio = clamp(sc.timer / sc.maxTimer, 0, 1);
      ctx.strokeStyle = `rgba(125, 211, 252, ${0.42 * fadeOut})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(
        0,
        0,
        sc.currentRadius * 0.9,
        -Math.PI / 2,
        -Math.PI / 2 + ratio * Math.PI * 2
      );
      ctx.stroke();

      ctx.restore();
    }
  }

  function drawEditorOverlay() {
    ctx.save();

    // Grid bantu tipis 20px
    ctx.strokeStyle = "rgba(56, 189, 248, 0.06)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 20; x < CANVAS_W; x += 20) {
      ctx.moveTo(x, 20);
      ctx.lineTo(x, CANVAS_H - 20);
    }
    for (let y = 20; y < CANVAS_H; y += 20) {
      ctx.moveTo(20, y);
      ctx.lineTo(CANVAS_W - 20, y);
    }
    ctx.stroke();

    // Titik-titik waypoint penjaga agar mudah diedit
    for (const g of state.customLevel.guards) {
      const isEditingThis = editorState.activeGuard === g;
      g.waypoints.forEach((wp, idx) => {
        ctx.fillStyle = isEditingThis ? "#38bdf8" : "#fbbf24";
        ctx.beginPath();
        ctx.arc(wp.x, wp.y, 4.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = "700 9px 'Consolas', monospace";
        ctx.fillStyle = "#e2e8f0";
        ctx.fillText(String(idx + 1), wp.x + 6, wp.y - 5);
      });
    }

    // Pratinjau saat sedang drag di kanvas
    if (editorState.isDragging) {
      const x1 = editorState.startX;
      const y1 = editorState.startY;
      const x2 = editorState.curX;
      const y2 = editorState.curY;
      const tool = editorState.tool;

      if (tool === "wall" || tool === "carpet") {
        const rx = Math.min(x1, x2);
        const ry = Math.min(y1, y2);
        const rw = Math.max(20, Math.abs(x2 - x1));
        const rh = Math.max(20, Math.abs(y2 - y1));
        ctx.fillStyle =
          tool === "wall"
            ? "rgba(56, 189, 248, 0.22)"
            : "rgba(225, 29, 72, 0.28)";
        ctx.strokeStyle = tool === "wall" ? "#38bdf8" : "#fb7185";
        ctx.lineWidth = 1.8;
        ctx.setLineDash([5, 4]);
        ctx.fillRect(rx, ry, rw, rh);
        ctx.strokeRect(rx, ry, rw, rh);
      } else if (
        tool === "cctv" ||
        tool === "laser_timed" ||
        tool === "switch_laser"
      ) {
        ctx.strokeStyle = tool === "cctv" ? "#fbbf24" : "#ff2d46";
        ctx.lineWidth = 2.2;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  function drawPatrolPaths(bright = false) {
    ctx.save();
    ctx.strokeStyle = bright
      ? "rgba(56, 189, 248, 0.35)"
      : "rgba(148, 163, 184, 0.08)";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 7]);

    for (const g of state.guards) {
      if (g.waypoints.length < 2) continue;
      ctx.beginPath();
      ctx.moveTo(g.waypoints[0].x, g.waypoints[0].y);
      for (let i = 1; i < g.waypoints.length; i++) {
        ctx.lineTo(g.waypoints[i].x, g.waypoints[i].y);
      }
      if (g.waypoints.length > 2) ctx.closePath();
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawSwitchWires() {
    if (!state.switches.length) return;
    ctx.save();
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);

    for (const ls of state.lasers) {
      if (ls.type !== "switch") continue;
      const sw = state.switches.find((s) => s.id === ls.switchId);
      if (!sw) continue;

      const midX = (ls.x1 + ls.x2) / 2;
      const midY = (ls.y1 + ls.y2) / 2;
      ctx.strokeStyle = sw.activated
        ? "rgba(34, 197, 94, 0.18)"
        : "rgba(245, 158, 11, 0.16)";
      ctx.beginPath();
      ctx.moveTo(sw.x, sw.y);
      ctx.lineTo(midX, sw.y);
      ctx.lineTo(midX, midY);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawExitZone() {
    const ex = state.exit;
    const unlocked = state.diamondCollected;
    const pulse = 0.5 + 0.5 * Math.sin(state.animClock * 5.5);
    const cx = ex.x + ex.w / 2;
    const cy = ex.y + ex.h / 2;

    ctx.save();

    ctx.fillStyle = unlocked ? "rgba(20, 83, 45, 0.42)" : "rgba(15, 23, 42, 0.72)";
    ctx.strokeStyle = unlocked ? "#22c55e" : "#475569";
    ctx.lineWidth = 2;
    roundRect(ctx, ex.x, ex.y, ex.w, ex.h, 8);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = unlocked
      ? `rgba(74, 222, 128, ${0.35 + pulse * 0.35})`
      : "rgba(239, 68, 68, 0.28)";
    ctx.lineWidth = 1.2;
    roundRect(ctx, ex.x + 5, ex.y + 5, ex.w - 10, ex.h - 10, 5);
    ctx.stroke();

    if (!unlocked) {
      ctx.strokeStyle = "rgba(239, 68, 68, 0.45)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(ex.x + 10, cy - 10);
      ctx.lineTo(ex.x + ex.w - 10, cy - 10);
      ctx.moveTo(ex.x + 10, cy + 14);
      ctx.lineTo(ex.x + ex.w - 10, cy + 14);
      ctx.stroke();
    } else {
      const gGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 44);
      gGrad.addColorStop(0, `rgba(34, 197, 94, ${0.28 + pulse * 0.16})`);
      gGrad.addColorStop(1, "rgba(34, 197, 94, 0)");
      ctx.fillStyle = gGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, 44, 0, Math.PI * 2);
      ctx.fill();
    }

    const lampX = cx;
    const lampY = ex.y + 3;
    const lampCol = unlocked ? "#22c55e" : "#ef4444";
    const lampCore = unlocked ? "#bbf7d0" : "#fecaca";

    ctx.fillStyle = "#0f172a";
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 1.2;
    roundRect(ctx, lampX - 11, lampY - 5, 22, 9, 4);
    ctx.fill();
    ctx.stroke();

    const lGlow = ctx.createRadialGradient(lampX, lampY, 1, lampX, lampY, 18);
    lGlow.addColorStop(
      0,
      unlocked
        ? `rgba(34, 197, 94, ${0.75 + pulse * 0.25})`
        : `rgba(239, 68, 68, ${0.65 + pulse * 0.25})`
    );
    lGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = lGlow;
    ctx.beginPath();
    ctx.arc(lampX, lampY, 18, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = lampCol;
    ctx.beginPath();
    ctx.arc(lampX, lampY, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = lampCore;
    ctx.beginPath();
    ctx.arc(lampX - 0.8, lampY - 0.8, 1.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = "800 10.5px 'Consolas', monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = unlocked ? "#bbf7d0" : "#94a3b8";
    ctx.fillText("EXIT", cx, cy - 2);

    ctx.font = "700 8.5px 'Segoe UI', sans-serif";
    ctx.fillStyle = unlocked ? "#4ade80" : "#f87171";
    ctx.fillText(unlocked ? "OPEN" : "LOCKED", cx, cy + 10);

    ctx.restore();
  }

  function drawSwitches() {
    for (const sw of state.switches) {
      ctx.save();
      ctx.translate(sw.x, sw.y);

      ctx.fillStyle = "#1e2436";
      ctx.strokeStyle = sw.activated ? "#22c55e" : "#475569";
      ctx.lineWidth = 2;
      roundRect(ctx, -17, -17, 34, 34, 6);
      ctx.fill();
      ctx.stroke();

      const activeCol = sw.activated ? "#22c55e" : sw.color || "#f59e0b";
      ctx.shadowColor = activeCol;
      ctx.shadowBlur = sw.activated ? 8 : 12;

      const btnR = sw.activated ? 9.5 : 11;
      ctx.fillStyle = sw.activated ? "#15803d" : activeCol;
      ctx.beginPath();
      ctx.arc(0, 0, btnR, 0, Math.PI * 2);
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.fillStyle = sw.activated ? "#86efac" : "#fef3c7";
      ctx.beginPath();
      ctx.arc(0, 0, 4, 0, Math.PI * 2);
      ctx.fill();

      if (sw.label) {
        ctx.font = "700 8.5px 'Consolas', monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = sw.activated ? "#86efac" : "#cbd5e1";
        ctx.fillText(sw.activated ? "OFF" : sw.label, 0, 25);
      }

      ctx.restore();
    }
  }

  function drawLasers() {
    for (const ls of state.lasers) {
      ctx.save();

      if (!ls.active && ls.warningSoon) {
        const blink = 0.35 + 0.45 * Math.abs(Math.sin(state.animClock * 24));
        ctx.strokeStyle = `rgba(248, 113, 113, ${blink})`;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 5]);
        ctx.beginPath();
        ctx.moveTo(ls.x1, ls.y1);
        ctx.lineTo(ls.x2, ls.y2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      if (ls.active) {
        const flicker = 0.85 + 0.15 * Math.sin(state.animClock * 42);

        ctx.strokeStyle = `rgba(239, 68, 68, ${0.28 * flicker})`;
        ctx.lineWidth = 8;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(ls.x1, ls.y1);
        ctx.lineTo(ls.x2, ls.y2);
        ctx.stroke();

        ctx.strokeStyle = `rgba(255, 45, 70, ${0.92 * flicker})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(ls.x1, ls.y1);
        ctx.lineTo(ls.x2, ls.y2);
        ctx.stroke();

        ctx.strokeStyle = "#ffe4e6";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(ls.x1, ls.y1);
        ctx.lineTo(ls.x2, ls.y2);
        ctx.stroke();
      }

      [
        { x: ls.x1, y: ls.y1 },
        { x: ls.x2, y: ls.y2 },
      ].forEach((node) => {
        ctx.fillStyle = "#1e293b";
        ctx.strokeStyle = "#64748b";
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(node.x, node.y, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = ls.active
          ? "#ff2d46"
          : ls.warningSoon
          ? "#fbbf24"
          : "#22c55e";
        ctx.beginPath();
        ctx.arc(node.x, node.y, 2, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.restore();
    }
  }

  function drawDiamondAndPedestal() {
    const d = state.diamond;

    ctx.save();
    ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
    ctx.beginPath();
    ctx.arc(d.x + 3, d.y + 4, 21, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#222638";
    ctx.strokeStyle = "#525b7a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(d.x, d.y, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#4c1322";
    ctx.strokeStyle = "#b89228";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(d.x, d.y, 13.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (!state.diamondCollected) {
      const pulse = 0.5 + 0.5 * Math.sin(state.animClock * 4.2);
      const rot = state.animClock * 0.9;
      const rOuter = 12.5 + pulse * 1.2;

      const grad = ctx.createRadialGradient(d.x, d.y, 2, d.x, d.y, 38);
      grad.addColorStop(0, "rgba(0, 229, 255, 0.6)");
      grad.addColorStop(0.5, "rgba(56, 189, 248, 0.18)");
      grad.addColorStop(1, "rgba(0, 229, 255, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(d.x, d.y, 38, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.rotate(rot);

      ctx.shadowColor = "#00e5ff";
      ctx.shadowBlur = 14;

      ctx.fillStyle = "#06b6d4";
      ctx.strokeStyle = "#e0faff";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const rad = i % 2 === 0 ? rOuter : rOuter * 0.82;
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.shadowBlur = 0;

      ctx.strokeStyle = "rgba(224, 250, 255, 0.75)";
      ctx.lineWidth = 0.9;
      const rInner = rOuter * 0.46;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const rad = i % 2 === 0 ? rOuter : rOuter * 0.82;
        ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        ctx.lineTo(Math.cos(a) * rInner, Math.sin(a) * rInner);
      }
      ctx.stroke();

      ctx.fillStyle = "#e0faff";
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const px = Math.cos(a) * rInner;
        const py = Math.sin(a) * rInner;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      for (let i = 0; i < 4; i++) {
        const phase = state.animClock * 3.1 + i * 1.57;
        const twinkle = Math.max(0, Math.sin(phase));
        if (twinkle <= 0.08) continue;

        const orbitAngle = i * 1.57 + state.animClock * 0.55;
        const orbitDist = 13 + (i % 2) * 7;
        const sx = d.x + Math.cos(orbitAngle) * orbitDist;
        const sy = d.y + Math.sin(orbitAngle) * orbitDist;
        drawSparkleStar(sx, sy, 4.8 * twinkle, twinkle);
      }
    }

    ctx.restore();
  }

  function drawSparkleStar(x, y, size, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.quadraticCurveTo(0, 0, size, 0);
    ctx.quadraticCurveTo(0, 0, 0, size);
    ctx.quadraticCurveTo(0, 0, -size, 0);
    ctx.quadraticCurveTo(0, 0, 0, -size);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawLightCone(poly, ox, oy, range, c0, cMid, cEnd, strokeCol) {
    if (!poly || poly.length < 3) return;

    ctx.save();
    const grad = ctx.createRadialGradient(ox, oy, 4, ox, oy, range);
    grad.addColorStop(0, c0);
    grad.addColorStop(0.55, cMid);
    grad.addColorStop(1, cEnd);

    ctx.beginPath();
    ctx.moveTo(poly[0].x, poly[0].y);
    for (let i = 1; i < poly.length; i++) {
      ctx.lineTo(poly[i].x, poly[i].y);
    }
    ctx.closePath();

    ctx.fillStyle = grad;
    ctx.fill();

    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }

  function drawWallShadows() {
    ctx.save();
    ctx.fillStyle = "rgba(0, 0, 0, 0.46)";
    for (const w of state.walls) {
      ctx.fillRect(w.x + 6, w.y + 8, w.w, w.h);
    }
    ctx.restore();
  }

  function drawWalls3D() {
    ctx.save();
    for (const w of state.walls) {
      const depth = Math.min(9, Math.floor(w.h * 0.42));
      const topH = Math.max(2, w.h - depth);

      ctx.fillStyle = "#181b28";
      ctx.fillRect(w.x, w.y + topH, w.w, depth);

      ctx.strokeStyle = "rgba(10, 12, 18, 0.55)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let sx = w.x + 32; sx < w.x + w.w - 8; sx += 32) {
        ctx.moveTo(sx, w.y + topH);
        ctx.lineTo(sx, w.y + w.h);
      }
      ctx.stroke();

      const topGrad = ctx.createLinearGradient(w.x, w.y, w.x, w.y + topH);
      topGrad.addColorStop(0, "#343a52");
      topGrad.addColorStop(1, "#272c3f");
      ctx.fillStyle = topGrad;
      ctx.fillRect(w.x, w.y, w.w, topH);

      ctx.strokeStyle = "#525b7e";
      ctx.lineWidth = 1.2;
      ctx.strokeRect(w.x + 0.5, w.y + 0.5, w.w - 1, topH - 1);

      ctx.strokeStyle = "#11131d";
      ctx.lineWidth = 1;
      ctx.strokeRect(w.x + 0.5, w.y + 0.5, w.w - 1, w.h - 1);
    }
    ctx.restore();
  }

  function drawCCTVBody(c) {
    ctx.save();
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(c.mountX, c.mountY, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(c.mountX, c.mountY);
    ctx.lineTo(c.originX, c.originY);
    ctx.stroke();

    ctx.translate(c.originX, c.originY);
    ctx.rotate(state.editorActive ? c.baseAngle : c.angle);

    ctx.fillStyle = "#334155";
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1.2;
    roundRect(ctx, -6, -5.5, 16, 11, 3);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#0f172a";
    ctx.fillRect(8, -4.5, 4, 9);

    const blink = Math.sin(state.animClock * 7) > -0.25;
    ctx.fillStyle = blink ? "#ff3b4e" : "#7f1d1d";
    ctx.beginPath();
    ctx.arc(4, -2.5, 1.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#fb7185";
    ctx.beginPath();
    ctx.arc(11.5, 0, 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // =========================================================
  // RENDERING KARAKTER DETAIL (PENCURI, KARDUS, PENJAGA)
  // =========================================================
  function drawPlayer() {
    const p = state.player;
    if (p.boxState === "active") {
      drawCardboardBox(p);
      return;
    }

    ctx.save();
    ctx.translate(p.x, p.y);

    ctx.fillStyle = "rgba(0, 0, 0, 0.46)";
    ctx.beginPath();
    ctx.ellipse(2, 4, 12.5, 10.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(p.angle);

    const swing = p.isMoving ? Math.sin(p.walkPhase) : 0;

    if (p.isMoving) {
      ctx.fillStyle = "#0b0e17";
      roundRect(ctx, swing * 4.5 - 2, -8.5, 7, 4.2, 2);
      ctx.fill();
      roundRect(ctx, -swing * 4.5 - 2, 4.3, 7, 4.2, 2);
      ctx.fill();
    }

    const leftArmX = swing * 5.0;
    const rightArmX = -swing * 5.0;

    ctx.fillStyle = "#1c2233";
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1;
    roundRect(ctx, leftArmX - 4, -13.2, 9.5, 4.8, 2.4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#090c14";
    ctx.beginPath();
    ctx.arc(leftArmX + 4.2, -10.8, 2.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#1c2233";
    roundRect(ctx, rightArmX - 4, 8.4, 9.5, 4.8, 2.4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#090c14";
    ctx.beginPath();
    ctx.arc(rightArmX + 4.2, 10.8, 2.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.rotate(swing * 0.08);
    ctx.fillStyle = "#161b29";
    ctx.strokeStyle = state.diamondCollected ? "#00e5ff" : "#3b445e";
    ctx.lineWidth = 1.5;
    roundRect(ctx, -7.5, -10.5, 14.5, 21, 6.5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#0d101a";
    roundRect(ctx, -8.5, -5.5, 5.5, 11, 2.2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = "#0a0c12";
    ctx.strokeStyle = "#262c3f";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(1, 0, 7.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "#1b2030";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(1, 0, 6.2, Math.PI * 0.65, -Math.PI * 0.65);
    ctx.stroke();

    ctx.shadowColor = "#22c55e";
    ctx.shadowBlur = 9;
    ctx.fillStyle = "#16a34a";
    roundRect(ctx, 4.8, -5.8, 3.8, 11.6, 1.8);
    ctx.fill();

    ctx.fillStyle = "#bbf7d0";
    ctx.beginPath();
    ctx.arc(7.1, -2.7, 1.35, 0, Math.PI * 2);
    ctx.arc(7.1, 2.7, 1.35, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.restore();
  }

  function drawCardboardBox(p) {
    const t = p.boxAnimTime;
    const wave = Math.exp(-t * 7.5) * Math.sin(t * 26);
    const scaleX = 1 + wave * 0.24;
    const scaleY = 1 - wave * 0.2;

    const s = BOX_HALF_SIZE + 1;

    ctx.save();
    ctx.translate(p.x, p.y);

    ctx.fillStyle = "rgba(0, 0, 0, 0.48)";
    roundRect(ctx, -s + 2, -s + 4, s * 2, s * 2, 4);
    ctx.fill();

    ctx.save();
    ctx.scale(scaleX, scaleY);

    const boxGrad = ctx.createLinearGradient(-s, -s, s, s);
    boxGrad.addColorStop(0, "#c8884b");
    boxGrad.addColorStop(0.5, "#b37439");
    boxGrad.addColorStop(1, "#955c28");
    ctx.fillStyle = boxGrad;
    ctx.strokeStyle = "#5c3614";
    ctx.lineWidth = 2;
    roundRect(ctx, -s, -s, s * 2, s * 2, 3);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "rgba(92, 54, 20, 0.25)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let y = -s + 4; y < s - 2; y += 4) {
      ctx.moveTo(-s + 2, y);
      ctx.lineTo(s - 2, y);
    }
    ctx.stroke();

    ctx.strokeStyle = "#6e4219";
    ctx.lineWidth = 1.2;
    ctx.strokeRect(-s + 2.5, -s + 2.5, s * 2 - 5, s * 2 - 5);
    ctx.beginPath();
    ctx.moveTo(-s + 2, 0);
    ctx.lineTo(s - 2, 0);
    ctx.stroke();

    ctx.fillStyle = "#e5c89e";
    ctx.fillRect(-3.5, -s - 0.5, 7, s * 2 + 1);
    ctx.strokeStyle = "rgba(120, 72, 28, 0.45)";
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.lineTo(0, s);
    ctx.stroke();

    ctx.fillStyle = "rgba(92, 54, 20, 0.65)";
    ctx.fillRect(5.5, 5, 4, 4);

    ctx.restore();

    const ratio = clamp(p.boxTimer / BOX_MAX_DURATION, 0, 1);
    const ringR = s + 7.5;
    const startAng = -Math.PI / 2;
    const endAng = startAng + ratio * Math.PI * 2;

    ctx.strokeStyle = "rgba(15, 23, 42, 0.78)";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, ringR, 0, Math.PI * 2);
    ctx.stroke();

    let ringColor = "#22c55e";
    if (ratio < 0.55) ringColor = "#fbbf24";
    if (ratio < 0.28) ringColor = "#ef4444";

    ctx.strokeStyle = ringColor;
    ctx.lineWidth = 3.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(0, 0, ringR, startAng, endAng);
    ctx.stroke();

    ctx.restore();
  }

  function drawGuard(g) {
    ctx.save();
    ctx.translate(g.x, g.y);

    ctx.fillStyle = "rgba(0, 0, 0, 0.46)";
    ctx.beginPath();
    ctx.ellipse(2, 4, 13.5, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(g.angle);

    const stride = g.waitTimer > 0 || state.editorActive ? 0 : Math.sin(g.walkPhase);

    ctx.fillStyle = "#090d16";
    roundRect(ctx, stride * 5.5 - 2, -9.2, 8, 4.6, 2);
    ctx.fill();
    roundRect(ctx, -stride * 5.5 - 2, 4.6, 8, 4.6, 2);
    ctx.fill();

    ctx.fillStyle = "#1d3b6e";
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 1;
    roundRect(ctx, -stride * 4 - 3, -13.5, 8.5, 4.8, 2.2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#1d3b6e";
    roundRect(ctx, 1, 7.2, 10.5, 5, 2.2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#0f172a";
    roundRect(ctx, 8.5, 4.5, 7.5, 3.8, 1.2);
    ctx.fill();
    ctx.fillStyle = "#fef08a";
    ctx.fillRect(15, 4.8, 2, 3.2);

    ctx.fillStyle = "#172e57";
    ctx.strokeStyle = state.panicMode ? "#f87171" : "#3b66a8";
    ctx.lineWidth = 1.5;
    roundRect(ctx, -8, -11.2, 15.5, 22.4, 7);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#fbbf24";
    ctx.fillRect(-1.5, -10.2, 3, 2.2);
    ctx.fillRect(-1.5, 8.0, 3, 2.2);
    ctx.beginPath();
    ctx.arc(4.8, -4.5, 1.9, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#050811";
    ctx.beginPath();
    ctx.ellipse(5.8, 0, 5.2, 6.2, 0, -Math.PI * 0.55, Math.PI * 0.55);
    ctx.fill();

    ctx.fillStyle = "#0f1f3d";
    ctx.strokeStyle = "#3b66a8";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(0.5, 0, 7.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#fbbf24";
    ctx.beginPath();
    ctx.arc(5.5, 0, 1.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    if (g.inSmoke) {
      ctx.save();
      ctx.font = "800 12px 'Consolas', monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = "#cbd5e1";
      ctx.fillText("?", g.x, g.y - 18);
      ctx.restore();
    } else if (state.panicMode && !state.editorActive) {
      ctx.save();
      ctx.font = "900 12px 'Consolas', monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = "#f87171";
      ctx.fillText("!", g.x, g.y - 18);
      ctx.restore();
    }
  }

  function roundRect(context, x, y, w, h, r) {
    context.beginPath();
    context.moveTo(x + r, y);
    context.arcTo(x + w, y, x + w, y + h, r);
    context.arcTo(x + w, y + h, x, y + h, r);
    context.arcTo(x, y + h, x, y, r);
    context.arcTo(x, y, x + w, y, r);
    context.closePath();
  }

  // =========================================================
  // UPDATE HUD ATAS & TOMBOL TOUCH
  // =========================================================
  function formatTime(sec) {
    const mins = Math.floor(sec / 60);
    const rem = sec - mins * 60;
    const whole = Math.floor(rem);
    const tenths = Math.floor((rem - whole) * 10);
    return `${String(mins).padStart(2, "0")}:${String(whole).padStart(
      2,
      "0"
    )}.${tenths}`;
  }

  function updateHUD() {
    const lvl = getActiveLevelDef();
    if (state.editorActive) {
      hudLevel.textContent = "EDIT";
      hudLevelName.textContent = "Custom Room";
    } else if (state.isCustomPlaytest) {
      hudLevel.textContent = "CUSTOM";
      hudLevelName.textContent = lvl.name || "Custom Heist";
    } else {
      hudLevel.textContent = `${state.levelIndex + 1} / ${LEVELS.length}`;
      hudLevelName.textContent = lvl.name;
    }

    hudTimer.textContent = formatTime(state.levelTime);

    const best = records.levels[getActiveLevelKey()];
    if (typeof best === "number") {
      hudBestTime.className = "hud-best has-record mono";
      hudBestTime.textContent = `★ BEST ${formatTime(best)}`;
    } else {
      hudBestTime.className = "hud-best mono";
      hudBestTime.textContent = "BEST --:--.-";
    }

    if (state.panicMode) {
      hudDiamond.className = "hud-badge panic";
      hudDiamondText.textContent = "PANIC! → EXIT!";
    } else if (state.diamondCollected) {
      hudDiamond.className = "hud-badge secured";
      hudDiamondText.textContent = "DIAMANKAN → EXIT!";
    } else {
      hudDiamond.className = "hud-badge locked";
      hudDiamondText.textContent = "BELUM DIAMBIL";
    }

    const p = state.player;
    // Status Smoke Bomb di HUD & Tombol Sentuh
    if (state.smokeClouds.length > 0) {
      const rem = state.smokeClouds[0].timer;
      hudSmoke.className = "hud-smoke active";
      hudSmokeText.textContent = `${rem.toFixed(1)}d`;
    } else if (p.smokeCharges > 0) {
      hudSmoke.className = "hud-smoke ready";
      hudSmokeText.textContent = `${p.smokeCharges}x [E]`;
    } else {
      hudSmoke.className = "hud-smoke empty";
      hudSmokeText.textContent = "HABIS";
    }

    touchSmokeBadge.textContent = String(p.smokeCharges);
    btnTouchSmoke.classList.toggle("empty", p.smokeCharges <= 0);

    // Status Mode Kardus di HUD & Tombol Sentuh
    if (p.boxState === "ready") {
      hudBoxStatus.className = "hud-meter-text ready";
      hudBoxStatus.textContent = "SIAP [SPASI]";
      hudBoxBar.className = "meter-fill ready";
      hudBoxBar.style.width = "100%";
      btnTouchBox.className = "touch-btn box";
      touchBoxLbl.textContent = "KARDUS";
    } else if (p.boxState === "active") {
      const pct = clamp((p.boxTimer / BOX_MAX_DURATION) * 100, 0, 100);
      hudBoxStatus.className = "hud-meter-text active";
      hudBoxStatus.textContent = `AKTIF ${p.boxTimer.toFixed(1)}d`;
      hudBoxBar.className = "meter-fill active";
      hudBoxBar.style.width = `${pct}%`;
      btnTouchBox.className = "touch-btn box active";
      touchBoxLbl.textContent = `${p.boxTimer.toFixed(1)}d`;
    } else {
      const elapsed = BOX_COOLDOWN - p.boxTimer;
      const pct = clamp((elapsed / BOX_COOLDOWN) * 100, 0, 100);
      const isDenied = state.boxDenyFlash > 0;
      hudBoxStatus.className = isDenied
        ? "hud-meter-text deny"
        : "hud-meter-text cooldown";
      hudBoxStatus.textContent = `COOLDOWN ${p.boxTimer.toFixed(1)}d`;
      hudBoxBar.className = isDenied
        ? "meter-fill deny"
        : "meter-fill cooldown";
      hudBoxBar.style.width = `${pct}%`;
      btnTouchBox.className = "touch-btn box cooldown";
      touchBoxLbl.textContent = `${p.boxTimer.toFixed(1)}d`;
    }
  }

  // =========================================================
  // MAIN GAME LOOP
  // =========================================================
  let lastTimestamp = performance.now();

  function frame(now) {
    const rawDt = (now - lastTimestamp) / 1000;
    lastTimestamp = now;
    const dt = Math.min(rawDt, 0.05);

    update(dt);
    render();

    requestAnimationFrame(frame);
  }

  syncMuteUI();
  syncTouchVisibility();
  loadLevel(0);
  requestAnimationFrame(frame);
})();
