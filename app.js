/* ==========================================================================
   Kerstdiner Familie Veenstra & Pasmans (2026) — Applicatielogica
   ========================================================================== */

(function () {
  "use strict";

  const CFG = window.KERST_CONFIG || {};
  const LOCAL_STORAGE_KEY = "kerstdiner_vp_2026_state_v1";
  const SESSION_AUTH_KEY = "kerstdiner_vp_2026_auth";
  const SESSION_USER_KEY = "kerstdiner_vp_2026_user";
  const SESSION_ADMIN_KEY = "kerstdiner_vp_2026_admin";

  const DIET_TAGS = [
    "Vegetarisch",
    "Veganistisch",
    "Glutenvrij",
    "Lactosevrij",
    "Notenallergie",
    "Geen vis / schaaldieren"
  ];

  const DRINK_OPTIONS = [
    "Witte wijn",
    "Rode wijn",
    "Bier",
    "Fris",
    "Alcoholvrij / thee / water"
  ];

  const SERVIES_OPTIONS = [
    "Kleine borden",
    "Grote borden",
    "Soepkommen",
    "Dessertbakjes / -bordjes",
    "Speciaal bestek",
    "Opscheplepels",
    "Serveerplanken / schalen"
  ];

  const KITCHEN_OPTIONS = [
    "Oven",
    "Gasfornuis",
    "Magnetron",
    "Koelkastruimte",
    "Vriesruimte"
  ];

  // --------------------------------------------------------------------------
  // Standaard begindata (gebaseerd op organisatie.xlsx + Plan van Aanpak)
  // --------------------------------------------------------------------------
  function createDefaultState() {
    return {
      version: 2,
      guests: [
        makeGuest("jenny", "Jenny", "Hosts", 1, false, true, "ja", "15:00", "Host"),
        makeGuest("bart", "Bart", "Hosts", 1, false, true, "ja", "15:00", "Host"),
        makeGuest("ben", "Ben", "Hosts", 0.5, true, false, "ja", "15:00", "9 jaar (telt voor 0,5)"),
        makeGuest("tim", "Tim", "Hosts", 0.5, true, false, "ja", "15:00", "11 jaar (telt voor 0,5)"),
        makeGuest("christien", "Christien", "Christien & Pierre", 1, false, false, "", "", "Veenstra"),
        makeGuest("pierre", "Pierre", "Christien & Pierre", 1, false, false, "", "", "Pasmans"),
        makeGuest("roel", "Roel", "Roel & Mariëlle", 1, false, false, "", "", ""),
        makeGuest("marielle", "Mariëlle", "Roel & Mariëlle", 1, false, false, "", "", ""),
        makeGuest("veerle", "Veerle", "Veerle, Jelle & Hugo", 1, false, false, "", "", ""),
        makeGuest("jelle", "Jelle", "Veerle, Jelle & Hugo", 1, false, false, "", "", "Evt. met +1", true),
        makeGuest("hugo", "Hugo", "Veerle, Jelle & Hugo", 1, false, false, "", "", ""),
        makeGuest("jose", "José", "José", 1, false, false, "", "", ""),
        makeGuest("fieke", "Fieke", "Fieke & Rik", 1, false, false, "", "", ""),
        makeGuest("rik", "Rik", "Fieke & Rik", 1, false, false, "", "", "")
      ],
      plusOne: {
        active: false,
        id: "jelle_plus1",
        name: "",
        invitedBy: "jelle",
        weight: 1,
        rsvp: "ja",
        arrival: "15:00",
        dietTags: [],
        dietNote: "",
        drinks: [],
        sodaNote: "",
        mainChoice: ""
      },
      mainCourseOptions: {
        vlees: { label: "Vlees", description: "" },
        vis: { label: "Vis", description: "" },
        vega: { label: "Vega", description: "" }
      },
      courses: [
        makeCourse("koffie-taart", 1, "± 15:00 • Bij de koffie", "Taart / cake bij de koffie", "christien", false, false),
        makeCourse("koud-voorgerecht", 2, "± 17:00 • Voorgerecht", "Koud voorgerecht", "", true, false),
        makeCourse("soep", 3, "Soep", "Soep", "jose", true, false),
        makeCourse("warm-tussengerecht", 4, "Tussengerecht", "Warm tussengerecht", "", true, false),
        makeCourse("hoofdgerecht", 5, "Hoofdgerecht", "Hoofdgerecht", "jenny", false, true),
        makeCourse("nagerecht", 6, "Nagerecht", "Nagerecht", "fieke", false, false),
        makeCourse("borrelplanken", 7, "Later op de avond", "Borrelplanken", "", false, false)
      ],
      hostCosts: [
        { id: "hc-1", label: "Wijn (wit & rood)", amount: "", paidBy: "bart" },
        { id: "hc-2", label: "Bier & frisdrank", amount: "", paidBy: "bart" },
        { id: "hc-3", label: "Koffie, thee & overige boodschappen", amount: "", paidBy: "bart" }
      ],
      requests: [],
      payerOverrides: getDefaultPayerMap(),
      costScope: "rsvp", // 'rsvp' | 'all'
      printLayout: "double" // 'double' (2x A5 op A4 liggend) | 'single' (1x A4)
    };
  }

  function makeGuest(id, name, household, weight, isChild, isHost, rsvp, arrival, note, canHavePlusOne) {
    return {
      id,
      name,
      household,
      weight,
      isChild: !!isChild,
      isHost: !!isHost,
      rsvp: rsvp || "", // 'ja' | 'nee' | 'misschien' | ''
      arrival: arrival || "", // '15:00' | '17:00' | ''
      note: note || "",
      canHavePlusOne: !!canHavePlusOne,
      dietTags: [],
      dietNote: "",
      drinks: [],
      sodaNote: "",
      mainChoice: "" // 'vlees' | 'vis' | 'vega' | ''
    };
  }

  function makeCourse(id, order, timing, title, assignedTo, isStarter, isMain) {
    return {
      id,
      order,
      timing,
      title,
      assignedTo: assignedTo || "",
      isStarter: !!isStarter,
      isMain: !!isMain,
      dishName: "",
      dishDescription: "",
      servies: [],
      kitchen: [],
      ovenTemp: "",
      ovenTime: "",
      stoveBurners: "",
      kitchenNote: "",
      specialDrink: "",
      cost: "",
      costNote: ""
    };
  }

  function getDefaultPayerMap() {
    return {
      jenny: "bart",
      bart: "bart",
      ben: "bart",
      tim: "bart",
      christien: "christien",
      pierre: "pierre",
      roel: "roel",
      marielle: "roel",
      veerle: "roel",
      jelle: "roel",
      hugo: "roel",
      jelle_plus1: "roel",
      jose: "pierre",
      fieke: "pierre",
      rik: "pierre"
    };
  }

  // --------------------------------------------------------------------------
  // App-state & Storage (localStorage + optionele Supabase sync)
  // --------------------------------------------------------------------------
  let state = createDefaultState();
  let currentUserId = sessionStorage.getItem(SESSION_USER_KEY) || localStorage.getItem(SESSION_USER_KEY) || "";
  let isUnlocked = localStorage.getItem(SESSION_AUTH_KEY) === "1";
  let isAdminUnlocked = sessionStorage.getItem(SESSION_ADMIN_KEY) === "1";
  let currentScreen = "home";
  let currentAdminTab = "overview";
  let supabaseClient = null;
  let isCloudEnabled = false;

  function initSupabaseIfConfigured() {
    if (CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY && window.supabase && window.supabase.createClient) {
      try {
        supabaseClient = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY);
        isCloudEnabled = true;
      } catch (err) {
        console.warn("Supabase kon niet gestart worden, terugval op lokaal:", err);
        isCloudEnabled = false;
      }
    }
    updateStorageBadge();
  }

  function updateStorageBadge() {
    const badge = document.getElementById("storage-mode-badge");
    if (!badge) return;
    if (isCloudEnabled) {
      badge.className = "badge badge-green";
      badge.textContent = "Live gesynchroniseerd";
    } else {
      badge.className = "badge badge-muted";
      badge.textContent = "Lokaal (teststand)";
    }
  }

  function normalizeState(raw) {
    const def = createDefaultState();
    if (!raw || typeof raw !== "object") return def;
    const merged = Object.assign({}, def, raw);
    if (!Array.isArray(merged.guests) || merged.guests.length === 0) merged.guests = def.guests;
    if (!Array.isArray(merged.courses) || merged.courses.length === 0) merged.courses = def.courses;
    if (!Array.isArray(merged.hostCosts)) merged.hostCosts = def.hostCosts;
    if (!Array.isArray(merged.requests)) merged.requests = [];
    if (!merged.plusOne || typeof merged.plusOne !== "object") merged.plusOne = def.plusOne;
    if (!merged.mainCourseOptions) merged.mainCourseOptions = def.mainCourseOptions;
    if (!merged.payerOverrides) merged.payerOverrides = getDefaultPayerMap();

    // Migratie v1 -> v2: Soep en Warm tussengerecht uit elkaar trekken
    if ((raw.version || 1) < 2) {
      const hasSoep = merged.courses.some((c) => c.id === "soep");
      const oldWarm = merged.courses.find((c) => c.id === "warm-voorgerecht");
      if (!hasSoep && oldWarm) {
        oldWarm.id = "soep";
        oldWarm.timing = "Soep";
        oldWarm.title = "Soep";
        oldWarm.order = 3;
        merged.courses.push(makeCourse("warm-tussengerecht", 4, "Tussengerecht", "Warm tussengerecht", "", true, false));
        merged.courses.forEach((c) => {
          if (c.id === "hoofdgerecht") c.order = 5;
          else if (c.id === "nagerecht") c.order = 6;
          else if (c.id === "borrelplanken") c.order = 7;
        });
      }
      merged.version = 2;
    }

    return merged;
  }

  async function loadState() {
    // Eerst uit localStorage laden zodat de UI direct reageert
    try {
      const localRaw = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (localRaw) {
        state = normalizeState(JSON.parse(localRaw));
      }
    } catch (e) {
      console.warn("Kon lokale data niet lezen:", e);
    }

    // Als Supabase is geconfigureerd, haal live data op
    if (isCloudEnabled && supabaseClient) {
      try {
        const { data, error } = await supabaseClient
          .from("kerstdiner_state")
          .select("data")
          .eq("id", CFG.SUPABASE_STATE_ID || "veenstra-pasmans-2026")
          .maybeSingle();

        if (!error && data && data.data) {
          state = normalizeState(data.data);
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
        } else if (!error && !data) {
          // Eerste keer in Supabase: sla begindata op
          await saveState(false);
        }
      } catch (err) {
        console.warn("Cloud laden mislukt, lokale versie gebruikt:", err);
      }
    }
  }

  async function saveState(showFeedback = true) {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn("Kon niet lokaal opslaan:", e);
    }

    if (isCloudEnabled && supabaseClient) {
      try {
        const { error } = await supabaseClient
          .from("kerstdiner_state")
          .upsert({
            id: CFG.SUPABASE_STATE_ID || "veenstra-pasmans-2026",
            data: state,
            updated_at: new Date().toISOString()
          });
        if (error) throw error;
      } catch (err) {
        console.error("Cloud opslaan mislukt:", err);
        if (showFeedback) showToast("Lokaal opgeslagen, maar cloud-sync gaf een foutmelding.");
        return;
      }
    }
    if (showFeedback) showToast("Opgeslagen!");
  }

  // --------------------------------------------------------------------------
  // Hulpfuncties
  // --------------------------------------------------------------------------
  function esc(str) {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getAllPeople(includeInactivePlusOne = false) {
    const list = state.guests.slice();
    if (state.plusOne && (state.plusOne.active || includeInactivePlusOne)) {
      list.push({
        id: "jelle_plus1",
        name: state.plusOne.name ? `${state.plusOne.name} (+1 van Jelle)` : "+1 van Jelle",
        shortName: state.plusOne.name || "+1 van Jelle",
        household: "Veerle, Jelle & Hugo",
        weight: 1,
        isChild: false,
        isHost: false,
        isPlusOne: true,
        rsvp: state.plusOne.active ? (state.plusOne.rsvp || "ja") : "nee",
        arrival: state.plusOne.arrival || "15:00",
        dietTags: state.plusOne.dietTags || [],
        dietNote: state.plusOne.dietNote || "",
        drinks: state.plusOne.drinks || [],
        sodaNote: state.plusOne.sodaNote || "",
        mainChoice: state.plusOne.mainChoice || ""
      });
    }
    return list;
  }

  function findPerson(id) {
    if (id === "jelle_plus1") {
      return getAllPeople(true).find((p) => p.id === "jelle_plus1");
    }
    return state.guests.find((g) => g.id === id) || null;
  }

  function personName(id) {
    const p = findPerson(id);
    return p ? p.name : "Onbekend";
  }

  function parseEuro(val) {
    if (val === "" || val === null || val === undefined) return 0;
    const cleaned = String(val).replace(",", ".").replace(/[^0-9.\-]/g, "");
    const num = parseFloat(cleaned);
    return Number.isFinite(num) && num >= 0 ? num : 0;
  }

  function formatEuro(num) {
    const n = Number.isFinite(num) ? num : 0;
    return "€ " + n.toFixed(2).replace(".", ",");
  }

  function sortedCourses() {
    return state.courses.slice().sort((a, b) => (a.order || 99) - (b.order || 99));
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function openModal(html) {
    const root = document.getElementById("modal-root");
    root.innerHTML = `<div class="modal-backdrop" id="modal-backdrop"><div class="modal-card">${html}</div></div>`;
    root.classList.remove("hidden");
    document.getElementById("modal-backdrop").addEventListener("click", (e) => {
      if (e.target.id === "modal-backdrop") closeModal();
    });
  }

  function closeModal() {
    const root = document.getElementById("modal-root");
    root.classList.add("hidden");
    root.innerHTML = "";
  }

  // --------------------------------------------------------------------------
  // Aftelklok
  // --------------------------------------------------------------------------
  function startCountdown() {
    const target = new Date(CFG.EVENT_DATE_ISO || "2026-12-24T15:00:00+01:00").getTime();
    function tick() {
      const now = Date.now();
      let diff = Math.max(0, target - now);
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      diff -= days * 1000 * 60 * 60 * 24;
      const hours = Math.floor(diff / (1000 * 60 * 60));
      diff -= hours * 1000 * 60 * 60;
      const mins = Math.floor(diff / (1000 * 60));
      diff -= mins * 1000 * 60;
      const secs = Math.floor(diff / 1000);

      const dEl = document.getElementById("cd-days");
      if (!dEl) return;
      dEl.textContent = String(days);
      document.getElementById("cd-hours").textContent = String(hours).padStart(2, "0");
      document.getElementById("cd-mins").textContent = String(mins).padStart(2, "0");
      document.getElementById("cd-secs").textContent = String(secs).padStart(2, "0");
    }
    tick();
    setInterval(tick, 1000);
  }

  // --------------------------------------------------------------------------
  // Login & Navigatie
  // --------------------------------------------------------------------------
  function renderAuthView() {
    const loginView = document.getElementById("view-login");
    const appShell = document.getElementById("app-shell");
    const stepCode = document.getElementById("login-step-code");
    const stepName = document.getElementById("login-step-name");

    if (!isUnlocked) {
      loginView.classList.remove("hidden");
      appShell.classList.add("hidden");
      stepCode.classList.remove("hidden");
      stepName.classList.add("hidden");
      return;
    }

    if (!currentUserId || !findPerson(currentUserId)) {
      loginView.classList.remove("hidden");
      appShell.classList.add("hidden");
      stepCode.classList.add("hidden");
      stepName.classList.remove("hidden");
      renderGuestPicker();
      return;
    }

    loginView.classList.add("hidden");
    appShell.classList.remove("hidden");
    const user = findPerson(currentUserId);
    document.getElementById("current-user-name").textContent = user ? user.name : "";
    renderCurrentScreen();
  }

  function renderGuestPicker() {
    const grid = document.getElementById("guest-picker-grid");
    const people = getAllPeople(false);
    grid.innerHTML = people.map((p) => `
      <button type="button" class="guest-pick-btn" data-pick-user="${esc(p.id)}">
        <div class="guest-pick-name">${esc(p.name)}</div>
      </button>
    `).join("");

    grid.querySelectorAll("[data-pick-user]").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentUserId = btn.dataset.pickUser;
        localStorage.setItem(SESSION_USER_KEY, currentUserId);
        renderAuthView();
      });
    });
  }

  function switchScreen(screen) {
    currentScreen = screen;
    document.querySelectorAll(".nav-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.screen === screen);
    });
    document.querySelectorAll(".screen-section").forEach((sec) => {
      sec.classList.toggle("hidden", sec.id !== "screen-" + screen);
    });
    renderCurrentScreen();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderCurrentScreen() {
    if (currentScreen === "home") renderHome();
    else if (currentScreen === "mijn") renderMijnDeelname();
    else if (currentScreen === "menu") renderMenu();
    else if (currentScreen === "admin") renderAdmin();
  }

  // --------------------------------------------------------------------------
  // SCHERM 1: STARTPAGINA
  // --------------------------------------------------------------------------
  function renderHome() {
    const user = findPerson(currentUserId);
    if (!user) return;
    document.getElementById("home-welcome-heading").textContent = `Welkom, ${user.name}!`;
    document.getElementById("home-user-first").textContent = user.name;

    // Persoonlijke samenvatting
    const userCourses = sortedCourses().filter((c) => c.assignedTo === user.id);
    const rsvpText = user.rsvp === "ja"
      ? `Aanwezig (${user.arrival ? "rond " + user.arrival + " uur" : "tijd nog kiezen"})`
      : user.rsvp === "nee"
        ? "Kan er helaas niet bij zijn"
        : user.rsvp === "misschien"
          ? "Nog even onder voorbehoud"
          : "Nog niet ingevuld";

    const mainText = user.mainChoice
      ? state.mainCourseOptions[user.mainChoice].label
      : "Nog kiezen (vlees / vis / vega)";

    const drinkText = user.drinks && user.drinks.length
      ? user.drinks.join(", ") + (user.sodaNote ? ` (${user.sodaNote})` : "")
      : "Nog niet ingevuld";

    const courseText = userCourses.length
      ? userCourses.map((c) => `${c.title}${c.dishName ? ": " + c.dishName : " (gerecht nog invullen)"}`).join(" • ")
      : "Nog geen gang gekozen (optioneel / per stel)";

    document.getElementById("home-personal-summary").innerHTML = `
      <div style="display: flex; flex-direction: column; gap: 0.65rem; font-size: 0.9rem;">
        <div><span class="kicker" style="display:block;">Aanwezigheid</span>${esc(rsvpText)}</div>
        <div><span class="kicker" style="display:block;">Hoofdgerecht</span>${esc(mainText)}</div>
        <div><span class="kicker" style="display:block;">Voorkeursdrankje</span>${esc(drinkText)}</div>
        <div><span class="kicker" style="display:block;">Mijn gang</span>${esc(courseText)}</div>
      </div>
      <div style="margin-top: 1.15rem;">
        <button type="button" class="btn btn-primary btn-sm" id="btn-home-to-mijn">Aanvullen of wijzigen</button>
      </div>
    `;
    document.getElementById("btn-home-to-mijn").addEventListener("click", () => switchScreen("mijn"));

    // Groepsoverzicht
    const people = getAllPeople(false);
    const coming = people.filter((p) => p.rsvp === "ja");
    const coming15 = coming.filter((p) => p.arrival === "15:00");
    const coming17 = coming.filter((p) => p.arrival === "17:00");
    document.getElementById("home-rsvp-count").textContent = `${coming.length} van ${people.length} aangemeld`;

    document.getElementById("home-group-summary").innerHTML = `
      <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 0.85rem;">
        <span class="badge badge-green">± 15:00 koffie: ${coming15.length}</span>
        <span class="badge badge-gold">± 17:00 diner: ${coming17.length}</span>
      </div>
      <div style="display: flex; flex-wrap: wrap; gap: 0.45rem;">
        ${people.map((p) => {
          let cls = "badge-muted";
          let label = p.name;
          if (p.rsvp === "ja") {
            cls = "badge-green";
            label = `${p.name}${p.arrival ? " (" + p.arrival + ")" : ""}`;
          } else if (p.rsvp === "nee") {
            cls = "badge-muted";
            label = `${p.name} (niet)`;
          } else if (p.rsvp === "misschien") {
            cls = "badge-gold";
            label = `${p.name} (?)`;
          }
          return `<span class="badge ${cls}">${esc(label)}</span>`;
        }).join("")}
      </div>
    `;
  }

  // --------------------------------------------------------------------------
  // SCHERM 2: MIJN DEELNAME
  // --------------------------------------------------------------------------
  function renderMijnDeelname() {
    const user = findPerson(currentUserId);
    if (!user) return;
    const isPlusOneView = user.id === "jelle_plus1";
    const myCourses = sortedCourses().filter((c) => c.assignedTo === user.id);
    const openCourses = sortedCourses().filter((c) => !c.assignedTo);

    const container = document.getElementById("mijn-content");
    container.innerHTML = `
      <form id="form-mijn" style="display: flex; flex-direction: column; gap: 1.25rem;">

        <!-- Persoonlijke kaart: Aanwezigheid, Dieet, Drank, Hoofdgerecht -->
        <div class="card">
          <div class="card-header">
            <div>
              <p class="kicker">Mijn deelname</p>
              <h2 class="card-title">Gegevens van ${esc(user.name)}</h2>
            </div>
            <button type="button" class="btn btn-outline btn-sm" id="btn-mijn-switch">Voor iemand anders invullen</button>
          </div>

          <div class="grid-2">
            <div>
              <div class="field">
                <label class="field-label">Kom je naar het kerstdiner?</label>
                <div class="pill-group" data-radio-group="rsvp">
                  ${renderRadioPill("rsvp", "ja", "Ja, ik ben erbij!", user.rsvp)}
                  ${renderRadioPill("rsvp", "misschien", "Nog even onder voorbehoud", user.rsvp)}
                  ${renderRadioPill("rsvp", "nee", "Helaas niet", user.rsvp)}
                </div>
              </div>

              <div class="field ${user.rsvp === "nee" ? "hidden" : ""}" id="wrap-arrival">
                <label class="field-label">Hoe laat kom je ongeveer?</label>
                <div class="pill-group" data-radio-group="arrival">
                  ${renderRadioPill("arrival", "15:00", "± 15:00 (koffie & taart)", user.arrival)}
                  ${renderRadioPill("arrival", "17:00", "± 17:00 (voor het diner)", user.arrival)}
                </div>
              </div>

              <div class="field">
                <label class="field-label">Hoofdgerecht voorkeur (Jenny &amp; Bart)</label>
                <div class="pill-group" data-radio-group="mainChoice">
                  ${["vlees", "vis", "vega"].map((key) => {
                    const opt = state.mainCourseOptions[key];
                    const txt = opt.description ? `${opt.label} — ${opt.description}` : opt.label;
                    return renderRadioPill("mainChoice", key, txt, user.mainChoice);
                  }).join("")}
                </div>
              </div>
            </div>

            <div>
              <div class="field">
                <label class="field-label">Dieetwensen &amp; allergieën</label>
                <div class="pill-group" data-check-group="dietTags">
                  ${DIET_TAGS.map((tag) => renderCheckPill("dietTags", tag, tag, (user.dietTags || []).includes(tag))).join("")}
                </div>
              </div>

              <div class="field">
                <label class="field-label" for="input-diet-note">Overige allergieën of dingen die je echt niet lust</label>
                <input type="text" id="input-diet-note" value="${esc(user.dietNote || "")}" placeholder="Bijv. geen champignons, geen koriander, allergisch voor..." />
              </div>

              <div class="field">
                <label class="field-label">Voorkeursdrankje (meerdere mogelijk)</label>
                <p class="muted" style="font-size: 0.78rem; margin: 0 0 0.45rem;">
                  Wij zorgen voor genoeg witte en rode wijn, een simpel biertje, fris en koffie/thee.
                </p>
                <div class="pill-group" data-check-group="drinks">
                  ${DRINK_OPTIONS.map((d) => renderCheckPill("drinks", d, d, (user.drinks || []).includes(d))).join("")}
                </div>
              </div>

              <div class="field ${(user.drinks || []).includes("Fris") ? "" : "hidden"}" id="wrap-soda-note">
                <label class="field-label" for="input-soda-note">Welk fris drink je het liefst?</label>
                <input type="text" id="input-soda-note" value="${esc(user.sodaNote || "")}" placeholder="Bijv. Cola Zero, Spa Rood, Ice Tea, Appelsap..." />
              </div>
            </div>
          </div>

          <!-- Speciaal blok voor Jelle: +1 aan- of afmelden -->
          ${user.canHavePlusOne ? renderPlusOneSection() : ""}

          <div style="margin-top: 1rem; padding-top: 1rem; border-top: 1px solid var(--gold-divider); display: flex; justify-content: flex-end;">
            <button type="submit" class="btn btn-primary">Persoonlijke gegevens opslaan</button>
          </div>
        </div>

        <!-- Gangen-gedeelte -->
        ${!isPlusOneView ? renderMijnGangenCard(user, myCourses, openCourses) : ""}

      </form>
    `;

    bindPillInteractions(container);
    bindMijnEvents(user, myCourses);
  }

  function renderPlusOneSection() {
    const po = state.plusOne;
    return `
      <div class="card-soft" style="margin-top: 1.25rem;">
        <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.75rem; margin-bottom: 0.85rem;">
          <div>
            <p class="kicker">Extra gast</p>
            <strong style="font-size: 1rem;">Neem je een +1 mee, Jelle?</strong>
          </div>
          <label class="pill-choice ${po.active ? "selected" : ""}" id="toggle-plusone-pill">
            <input type="checkbox" id="check-plusone-active" ${po.active ? "checked" : ""} />
            <span>${po.active ? "Ja, +1 komt mee" : "Nee / nog niet aangemeld"}</span>
          </label>
        </div>

        <div id="plusone-fields" class="${po.active ? "" : "hidden"}" style="padding-top: 0.75rem; border-top: 1px solid var(--gold-divider);">
          <div class="grid-2">
            <div>
              <div class="field">
                <label class="field-label" for="po-name">Naam van je +1</label>
                <input type="text" id="po-name" value="${esc(po.name || "")}" placeholder="Voornaam..." />
              </div>
              <div class="field">
                <label class="field-label">Aankomsttijd +1</label>
                <div class="pill-group" data-radio-group="poArrival">
                  ${renderRadioPill("poArrival", "15:00", "± 15:00 (koffie)", po.arrival || "15:00")}
                  ${renderRadioPill("poArrival", "17:00", "± 17:00 (diner)", po.arrival || "15:00")}
                </div>
              </div>
              <div class="field">
                <label class="field-label">Hoofdgerecht +1</label>
                <div class="pill-group" data-radio-group="poMain">
                  ${["vlees", "vis", "vega"].map((k) => renderRadioPill("poMain", k, state.mainCourseOptions[k].label, po.mainChoice)).join("")}
                </div>
              </div>
            </div>
            <div>
              <div class="field">
                <label class="field-label">Dieetwensen +1</label>
                <div class="pill-group" data-check-group="poDietTags">
                  ${DIET_TAGS.map((t) => renderCheckPill("poDietTags", t, t, (po.dietTags || []).includes(t))).join("")}
                </div>
              </div>
              <div class="field">
                <label class="field-label" for="po-diet-note">Overige dieetwensen +1</label>
                <input type="text" id="po-diet-note" value="${esc(po.dietNote || "")}" placeholder="Allergieën of voorkeuren..." />
              </div>
              <div class="field">
                <label class="field-label">Voorkeursdrankje +1</label>
                <div class="pill-group" data-check-group="poDrinks">
                  ${DRINK_OPTIONS.map((d) => renderCheckPill("poDrinks", d, d, (po.drinks || []).includes(d))).join("")}
                </div>
              </div>
              <div class="field ${(po.drinks || []).includes("Fris") ? "" : "hidden"}" id="wrap-po-soda">
                <label class="field-label" for="po-soda-note">Welk fris drinkt +1 graag?</label>
                <input type="text" id="po-soda-note" value="${esc(po.sodaNote || "")}" placeholder="Bijv. Cola, Spa Rood..." />
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderMijnGangenCard(user, myCourses, openCourses) {
    return `
      <div class="card">
        <div class="card-header">
          <div>
            <p class="kicker">Koken &amp; voorbereiding</p>
            <h2 class="card-title">Mijn gang &amp; gerecht</h2>
          </div>
          <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
            <button type="button" class="btn btn-outline btn-sm" id="btn-request-extra">+ Extra gang / eigen inbreng voorstellen</button>
          </div>
        </div>

        ${myCourses.length > 0 ? myCourses.map((c) => renderCourseEditBlock(c)).join("") : `
          <div class="card-soft" style="margin-bottom: 1rem;">
            <p style="margin: 0 0 0.5rem;">
              Je hebt op dit moment nog geen gang op jouw naam staan. De richtlijn is dat ieder stel in ieder geval één gang voor zijn rekening neemt (maar opsplitsen of een extra gang voorstellen mag natuurlijk ook!).
            </p>
          </div>
        `}

        ${openCourses.length > 0 ? `
          <div style="margin-top: ${myCourses.length > 0 ? "1.5rem" : "0.5rem"};">
            <p class="kicker" style="margin-bottom: 0.6rem;">Nog openstaande gangen</p>
            <div class="grid-2">
              ${openCourses.map((c) => `
                <div class="card-soft" style="display: flex; align-items: center; justify-content: space-between; gap: 0.75rem;">
                  <div>
                    <div class="kicker">${esc(c.timing)}</div>
                    <div style="font-weight: 600; font-size: 1rem;">${esc(c.title)}</div>
                    ${c.isStarter ? `<span class="badge badge-green" style="margin-top:0.35rem;">Liefst vegetarisch</span>` : ""}
                  </div>
                  <button type="button" class="btn btn-gold btn-sm" data-claim-course="${esc(c.id)}">Ik doe deze!</button>
                </div>
              `).join("")}
            </div>
          </div>
        ` : ""}
      </div>
    `;
  }

  function renderCourseEditBlock(c) {
    const hasOven = (c.kitchen || []).includes("Oven");
    const hasStove = (c.kitchen || []).includes("Gasfornuis");
    return `
      <div class="card-soft" style="margin-bottom: 1.25rem;" data-course-editor="${esc(c.id)}">
        <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.6rem; padding-bottom: 0.75rem; margin-bottom: 1rem; border-bottom: 1px solid var(--gold-divider);">
          <div>
            <span class="kicker">${esc(c.timing)}</span>
            <h3 class="font-deco" style="font-size: 1.45rem; margin: 0.1rem 0 0; text-transform: uppercase;">${esc(c.title)}</h3>
          </div>
          <div style="display: flex; gap: 0.45rem; flex-wrap: wrap; align-items: center;">
            ${c.isStarter ? `<span class="badge badge-green">Sterke voorkeur: vegetarisch</span>` : ""}
            <button type="button" class="btn btn-outline btn-sm" data-request-swap="${esc(c.id)}">Ruilverzoek aan Jenny</button>
          </div>
        </div>

        ${c.isMain ? `
          <div class="card-sage" style="margin-bottom: 1rem; font-size: 0.86rem;">
            Tip voor jou als host: de concrete <strong>Vlees / Vis / Vega</strong> opties voor het hoofdgerecht kun je instellen in het <strong>Beheer-dashboard</strong> (tab <em>Menu &amp; Verzoeken</em>), zodat gasten ze direct zien bij het kiezen.
          </div>
        ` : ""}

        <div class="grid-2">
          <div>
            <div class="field">
              <label class="field-label">Wat ga je maken? (naam van het gerecht)</label>
              <input type="text" data-cfield="dishName" value="${esc(c.dishName || "")}" placeholder="Bijv. Pompoensoep met geroosterde pitten..." />
            </div>
            <div class="field">
              <label class="field-label">Korte toelichting (voor op het menu)</label>
              <textarea data-cfield="dishDescription" placeholder="Eventueel korte beschrijving of hoofdingrediënten...">${esc(c.dishDescription || "")}</textarea>
            </div>
            <div class="field">
              <label class="field-label">Speciaal drankje bij deze gang? (optioneel)</label>
              <input type="text" data-cfield="specialDrink" value="${esc(c.specialDrink || "")}" placeholder="Alleen invullen als je zelf iets bijzonders meeneemt..." />
              <p class="muted" style="font-size: 0.75rem; margin: 0.3rem 0 0;">
                Zeker niet verplicht! Mocht je een speciaal drankje willen schenken bij je gang, dan neem je dat zelf mee.
              </p>
            </div>
          </div>

          <div>
            <div class="field">
              <label class="field-label">Wat heb je van Jenny &amp; Bart nodig? (servies &amp; bestek)</label>
              <div class="pill-group" data-check-group="servies_${esc(c.id)}">
                ${SERVIES_OPTIONS.map((s) => renderCheckPill("servies_" + c.id, s, s, (c.servies || []).includes(s))).join("")}
              </div>
            </div>

            <div class="field">
              <label class="field-label">Keuken &amp; ruimte nodig?</label>
              <div class="pill-group" data-check-group="kitchen_${esc(c.id)}">
                ${KITCHEN_OPTIONS.map((k) => renderCheckPill("kitchen_" + c.id, k, k, (c.kitchen || []).includes(k))).join("")}
              </div>
            </div>

            <div class="grid-2 ${hasOven ? "" : "hidden"}" data-oven-details="${esc(c.id)}">
              <div class="field">
                <label class="field-label">Oven temperatuur (°C)</label>
                <input type="text" data-cfield="ovenTemp" value="${esc(c.ovenTemp || "")}" placeholder="Bijv. 180 °C" />
              </div>
              <div class="field">
                <label class="field-label">Hoe lang in de oven?</label>
                <input type="text" data-cfield="ovenTime" value="${esc(c.ovenTime || "")}" placeholder="Bijv. 25 min" />
              </div>
            </div>

            <div class="field ${hasStove ? "" : "hidden"}" data-stove-details="${esc(c.id)}">
              <label class="field-label">Gasfornuis (aantal pitten &amp; hoe lang)</label>
              <input type="text" data-cfield="stoveBurners" value="${esc(c.stoveBurners || "")}" placeholder="Bijv. 1 pit, 15 min opwarmen" />
            </div>

            <div class="field">
              <label class="field-label">Overige keuken- of servieswensen</label>
              <input type="text" data-cfield="kitchenNote" value="${esc(c.kitchenNote || "")}" placeholder="Bijv. staafmixer, bakpapier, wijnglazen..." />
            </div>
          </div>
        </div>

        <div style="margin-top: 0.75rem; padding-top: 0.9rem; border-top: 1px solid var(--gold-divider);">
          <div class="grid-2">
            <div class="field" style="margin-bottom: 0;">
              <label class="field-label">Uitgegeven bedrag voor dit gerecht (€)</label>
              <input type="number" step="0.01" min="0" data-cfield="cost" value="${esc(c.cost || "")}" placeholder="0.00 (mag je ook pas na kerst invullen)" />
              <p class="muted" style="font-size: 0.75rem; margin: 0.3rem 0 0;">
                Alleen zichtbaar voor jou en voor Jenny (voor de afrekening achteraf).
              </p>
            </div>
            <div class="field" style="margin-bottom: 0;">
              <label class="field-label">Korte toelichting kosten (optioneel)</label>
              <input type="text" data-cfield="costNote" value="${esc(c.costNote || "")}" placeholder="Bijv. boodschappen + dessertwijn" />
            </div>
          </div>
        </div>

        <div style="margin-top: 1rem; display: flex; justify-content: flex-end;">
          <button type="button" class="btn btn-primary btn-sm" data-save-course="${esc(c.id)}">Gerecht &amp; wensen opslaan</button>
        </div>
      </div>
    `;
  }

  function renderRadioPill(name, value, label, currentVal) {
    const selected = currentVal === value;
    return `
      <label class="pill-choice ${selected ? "selected" : ""}">
        <input type="radio" name="${esc(name)}" value="${esc(value)}" ${selected ? "checked" : ""} />
        <span>${esc(label)}</span>
      </label>
    `;
  }

  function renderCheckPill(name, value, label, isChecked) {
    return `
      <label class="pill-choice ${isChecked ? "selected" : ""}">
        <input type="checkbox" name="${esc(name)}" value="${esc(value)}" ${isChecked ? "checked" : ""} />
        <span>${esc(label)}</span>
      </label>
    `;
  }

  function bindPillInteractions(root) {
    root.querySelectorAll("[data-radio-group]").forEach((group) => {
      group.querySelectorAll("input[type=radio]").forEach((radio) => {
        radio.addEventListener("change", () => {
          group.querySelectorAll(".pill-choice").forEach((lbl) => lbl.classList.remove("selected"));
          if (radio.checked) radio.closest(".pill-choice").classList.add("selected");
        });
      });
    });

    root.querySelectorAll("[data-check-group]").forEach((group) => {
      group.querySelectorAll("input[type=checkbox]").forEach((cb) => {
        cb.addEventListener("change", () => {
          cb.closest(".pill-choice").classList.toggle("selected", cb.checked);
        });
      });
    });
  }

  function readRadio(root, name) {
    const checked = root.querySelector(`input[name="${name}"]:checked`);
    return checked ? checked.value : "";
  }

  function readChecks(root, name) {
    return Array.from(root.querySelectorAll(`input[name="${name}"]:checked`)).map((el) => el.value);
  }

  function bindMijnEvents(user, myCourses) {
    const form = document.getElementById("form-mijn");

    // Wissel persoon knop
    document.getElementById("btn-mijn-switch").addEventListener("click", () => {
      currentUserId = "";
      localStorage.removeItem(SESSION_USER_KEY);
      renderAuthView();
    });

    // RSVP toont/verbergt aankomsttijd
    form.querySelectorAll('input[name="rsvp"]').forEach((r) => {
      r.addEventListener("change", () => {
        document.getElementById("wrap-arrival").classList.toggle("hidden", r.value === "nee");
      });
    });

    // Fris toont/verbergt "Welk fris?"
    form.querySelectorAll('input[name="drinks"]').forEach((cb) => {
      cb.addEventListener("change", () => {
        const hasFris = readChecks(form, "drinks").includes("Fris");
        document.getElementById("wrap-soda-note").classList.toggle("hidden", !hasFris);
      });
    });

    // Jelle's +1 toggle
    const poCheck = document.getElementById("check-plusone-active");
    if (poCheck) {
      poCheck.addEventListener("change", () => {
        const pill = document.getElementById("toggle-plusone-pill");
        pill.classList.toggle("selected", poCheck.checked);
        pill.querySelector("span").textContent = poCheck.checked ? "Ja, +1 komt mee" : "Nee / nog niet aangemeld";
        document.getElementById("plusone-fields").classList.toggle("hidden", !poCheck.checked);
      });
      form.querySelectorAll('input[name="poDrinks"]').forEach((cb) => {
        cb.addEventListener("change", () => {
          const hasFris = readChecks(form, "poDrinks").includes("Fris");
          document.getElementById("wrap-po-soda").classList.toggle("hidden", !hasFris);
        });
      });
    }

    // Oven / gasfornuis detailvelden tonen
    myCourses.forEach((c) => {
      form.querySelectorAll(`input[name="kitchen_${c.id}"]`).forEach((cb) => {
        cb.addEventListener("change", () => {
          const checked = readChecks(form, `kitchen_${c.id}`);
          const ov = form.querySelector(`[data-oven-details="${c.id}"]`);
          const st = form.querySelector(`[data-stove-details="${c.id}"]`);
          if (ov) ov.classList.toggle("hidden", !checked.includes("Oven"));
          if (st) st.classList.toggle("hidden", !checked.includes("Gasfornuis"));
        });
      });
    });

    // Opslaan persoonlijke gegevens (+ eventuele gangen mee opslaan!)
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      collectPersonalFormIntoState(form, user);
      myCourses.forEach((c) => collectCourseEditorIntoState(form, c));
      await saveState(true);
      renderMijnDeelname();
    });

    // Losse knop opslaan per gang
    form.querySelectorAll("[data-save-course]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        collectPersonalFormIntoState(form, user);
        myCourses.forEach((c) => collectCourseEditorIntoState(form, c));
        await saveState(true);
        renderMijnDeelname();
      });
    });

    // Openstaande gang claimen
    form.querySelectorAll("[data-claim-course]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const course = state.courses.find((c) => c.id === btn.dataset.claimCourse);
        if (!course || course.assignedTo) return;
        collectPersonalFormIntoState(form, user);
        course.assignedTo = user.id;
        await saveState(true);
        showToast(`${course.title} staat nu op jouw naam!`);
        renderMijnDeelname();
      });
    });

    // Ruilverzoek
    form.querySelectorAll("[data-request-swap]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const course = state.courses.find((c) => c.id === btn.dataset.requestSwap);
        openRequestModal("ruil", course);
      });
    });

    // Extra gang voorstellen
    const extraBtn = document.getElementById("btn-request-extra");
    if (extraBtn) {
      extraBtn.addEventListener("click", () => openRequestModal("extra", null));
    }
  }

  function collectPersonalFormIntoState(form, user) {
    const rsvp = readRadio(form, "rsvp");
    const arrival = rsvp === "nee" ? "" : readRadio(form, "arrival");
    const mainChoice = readRadio(form, "mainChoice");
    const dietTags = readChecks(form, "dietTags");
    const dietNote = (document.getElementById("input-diet-note")?.value || "").trim();
    const drinks = readChecks(form, "drinks");
    const sodaNote = drinks.includes("Fris") ? (document.getElementById("input-soda-note")?.value || "").trim() : "";

    if (user.id === "jelle_plus1") {
      Object.assign(state.plusOne, { rsvp, arrival, mainChoice, dietTags, dietNote, drinks, sodaNote });
    } else {
      const target = state.guests.find((g) => g.id === user.id);
      if (target) {
        Object.assign(target, { rsvp, arrival, mainChoice, dietTags, dietNote, drinks, sodaNote });
      }
      if (target && target.canHavePlusOne) {
        const active = !!document.getElementById("check-plusone-active")?.checked;
        state.plusOne.active = active;
        if (active) {
          state.plusOne.name = (document.getElementById("po-name")?.value || "").trim();
          state.plusOne.rsvp = "ja";
          state.plusOne.arrival = readRadio(form, "poArrival") || "15:00";
          state.plusOne.mainChoice = readRadio(form, "poMain") || "";
          state.plusOne.dietTags = readChecks(form, "poDietTags");
          state.plusOne.dietNote = (document.getElementById("po-diet-note")?.value || "").trim();
          state.plusOne.drinks = readChecks(form, "poDrinks");
          state.plusOne.sodaNote = state.plusOne.drinks.includes("Fris")
            ? (document.getElementById("po-soda-note")?.value || "").trim()
            : "";
        }
      }
    }
  }

  function collectCourseEditorIntoState(form, course) {
    const box = form.querySelector(`[data-course-editor="${course.id}"]`);
    if (!box) return;
    course.dishName = (box.querySelector('[data-cfield="dishName"]')?.value || "").trim();
    course.dishDescription = (box.querySelector('[data-cfield="dishDescription"]')?.value || "").trim();
    course.specialDrink = (box.querySelector('[data-cfield="specialDrink"]')?.value || "").trim();
    course.servies = readChecks(box, `servies_${course.id}`);
    course.kitchen = readChecks(box, `kitchen_${course.id}`);
    course.ovenTemp = (box.querySelector('[data-cfield="ovenTemp"]')?.value || "").trim();
    course.ovenTime = (box.querySelector('[data-cfield="ovenTime"]')?.value || "").trim();
    course.stoveBurners = (box.querySelector('[data-cfield="stoveBurners"]')?.value || "").trim();
    course.kitchenNote = (box.querySelector('[data-cfield="kitchenNote"]')?.value || "").trim();
    course.cost = (box.querySelector('[data-cfield="cost"]')?.value || "").trim();
    course.costNote = (box.querySelector('[data-cfield="costNote"]')?.value || "").trim();
  }

  function openRequestModal(type, course) {
    const user = findPerson(currentUserId);
    const isSwap = type === "ruil";
    openModal(`
      <p class="kicker">${isSwap ? "Ruilverzoek" : "Eigen inbreng / Extra gang"}</p>
      <h3 class="card-title" style="margin-bottom: 0.75rem;">
        ${isSwap ? `Wisselen van ${esc(course.title)}` : "Stel een extra gang of eigen inbreng voor"}
      </h3>
      <p class="muted" style="font-size: 0.85rem; margin-top: 0;">
        ${isSwap
          ? "Stuur een kort berichtje naar Jenny, dan past zij de gangverdeling netjes voor iedereen aan."
          : "Bijvoorbeeld een klein hapje/amuse vooraf, een los warm voorgerecht naast de soep, of een eigen idee. Jenny ontvangt je voorstel in haar overzicht."}
      </p>
      <form id="form-guest-request">
        ${!isSwap ? `
          <div class="field">
            <label class="field-label" for="req-title">Voorgestelde naam van de gang</label>
            <input type="text" id="req-title" placeholder="Bijv. Klein hapje / amuse vooraf" required />
          </div>
        ` : ""}
        <div class="field">
          <label class="field-label" for="req-message">Bericht voor Jenny</label>
          <textarea id="req-message" placeholder="${isSwap ? "Bijv. Ik zou graag willen ruilen met... of mijn gang weer vrijgeven." : "Vertel kort wat je leuk lijkt om te maken en met wie..."}" required></textarea>
        </div>
        <div style="display: flex; justify-content: flex-end; gap: 0.5rem;">
          <button type="button" class="btn btn-outline btn-sm" id="btn-cancel-modal">Annuleren</button>
          <button type="submit" class="btn btn-primary btn-sm">Versturen naar Jenny</button>
        </div>
      </form>
    `);

    document.getElementById("btn-cancel-modal").addEventListener("click", closeModal);
    document.getElementById("form-guest-request").addEventListener("submit", async (e) => {
      e.preventDefault();
      const proposedTitle = isSwap ? course.title : (document.getElementById("req-title")?.value || "").trim();
      const message = (document.getElementById("req-message")?.value || "").trim();
      if (!message) return;
      state.requests.unshift({
        id: "req-" + Date.now(),
        type,
        fromGuestId: user ? user.id : "",
        fromName: user ? user.name : "Gast",
        courseId: course ? course.id : "",
        proposedTitle,
        message,
        createdAt: new Date().toISOString(),
        status: "open"
      });
      await saveState(false);
      closeModal();
      showToast("Bericht verstuurd naar Jenny!");
    });
  }

  // --------------------------------------------------------------------------
  // SCHERM 3: HET MENU & DIEETWENSEN
  // --------------------------------------------------------------------------
  function renderMenu() {
    const people = getAllPeople(false).filter((p) => p.rsvp !== "nee");
    const diets = people
      .map((p) => {
        const parts = [...(p.dietTags || [])];
        if (p.dietNote) parts.push(p.dietNote);
        return parts.length ? { name: p.name, text: parts.join(" • ") } : null;
      })
      .filter(Boolean);

    const courses = sortedCourses();
    const container = document.getElementById("menu-content");

    container.innerHTML = `
      <div style="display: flex; flex-direction: column; gap: 1.25rem;">

        <!-- Richtlijn + Dieetoverzicht -->
        <div class="card">
          <div class="card-header">
            <div>
              <p class="kicker">Voor alle koks</p>
              <h2 class="card-title">Dieetwensen &amp; afspraken</h2>
            </div>
            <span class="badge badge-green">Voorgerechten graag vegetarisch</span>
          </div>
          <div class="card-sage" style="margin-bottom: 1rem; font-size: 0.9rem;">
            <strong>Richtlijn:</strong> Het menu is open kaart zodat iedereen smaken mooi op elkaar kan afstemmen. Er is een <strong>sterke voorkeur om alle voorgerechten vegetarisch</strong> te maken, zodat iedereen onbezorgd kan mee-eten.
          </div>

          ${diets.length > 0 ? `
            <div style="display: flex; flex-direction: column; gap: 0.5rem;">
              ${diets.map((d) => `
                <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: baseline; padding: 0.45rem 0; border-bottom: 1px solid var(--gold-divider);">
                  <strong style="min-width: 120px;">${esc(d.name)}</strong>
                  <span>${esc(d.text)}</span>
                </div>
              `).join("")}
            </div>
          ` : `
            <p class="muted" style="margin: 0;">Er zijn op dit moment nog geen dieetwensen of allergieën ingevuld.</p>
          `}
        </div>

        <!-- Het volledige Kerstmenu -->
        <div class="card">
          <div class="card-header">
            <div>
              <p class="kicker">Kerstavond • 24 december 2026</p>
              <h2 class="card-title">Het Kerstmenu</h2>
            </div>
            <button type="button" class="btn btn-outline btn-sm" id="btn-menu-request">+ Extra gang / ruilverzoek</button>
          </div>

          <div>
            ${courses.map((c) => {
              const chef = c.assignedTo ? personName(c.assignedTo) : "";
              let mainDetailsHtml = "";
              if (c.isMain) {
                const opts = ["vlees", "vis", "vega"].map((k) => {
                  const o = state.mainCourseOptions[k];
                  return `<span class="badge">${esc(o.label)}${o.description ? ": " + esc(o.description) : ""}</span>`;
                }).join(" ");
                mainDetailsHtml = `<div style="display:flex; flex-wrap:wrap; gap:0.4rem; margin-top:0.5rem;">${opts}</div>`;
              }
              return `
                <div class="course-row">
                  <div style="flex: 1; min-width: 220px;">
                    <div class="kicker">${esc(c.timing)} ${c.isStarter ? "• Liefst vegetarisch" : ""}</div>
                    <h3 class="font-deco" style="font-size: 1.4rem; margin: 0.15rem 0 0.2rem;">${esc(c.title)}</h3>
                    ${c.dishName
                      ? `<div style="font-weight: 600; font-size: 0.96rem;">${esc(c.dishName)}</div>`
                      : `<div class="muted" style="font-style: italic; font-size: 0.9rem;">${chef ? `Wordt nog ingevuld door ${esc(chef)}` : "Nog beschikbaar — wie lijkt dit leuk?"}</div>`}
                    ${c.dishDescription ? `<p class="muted" style="margin: 0.25rem 0 0; font-size: 0.88rem;">${esc(c.dishDescription)}</p>` : ""}
                    ${mainDetailsHtml}
                    ${c.specialDrink ? `<div style="margin-top: 0.4rem; font-size: 0.82rem; color: var(--gold-dark);">🍷 Speciaal drankje (zelf meegenomen): ${esc(c.specialDrink)}</div>` : ""}
                  </div>
                  <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 0.4rem;">
                    ${chef
                      ? `<span class="badge badge-gold">Kok: ${esc(chef)}</span>`
                      : `<button type="button" class="btn btn-gold btn-sm" data-menu-claim="${esc(c.id)}">Kies deze gang</button>`}
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>

      </div>
    `;

    document.getElementById("btn-menu-request").addEventListener("click", () => openRequestModal("extra", null));
    container.querySelectorAll("[data-menu-claim]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const course = state.courses.find((c) => c.id === btn.dataset.menuClaim);
        if (!course || course.assignedTo) return;
        course.assignedTo = currentUserId;
        await saveState(true);
        showToast(`${course.title} staat nu op jouw naam! Vul je gerecht in bij Mijn Deelname.`);
        switchScreen("mijn");
      });
    });
  }

  // --------------------------------------------------------------------------
  // SCHERM 4: HOST-DASHBOARD (BEHEER)
  // --------------------------------------------------------------------------
  function renderAdmin() {
    const lockEl = document.getElementById("admin-lock");
    const dashEl = document.getElementById("admin-dashboard");

    if (!isAdminUnlocked) {
      lockEl.classList.remove("hidden");
      dashEl.classList.add("hidden");
      return;
    }

    lockEl.classList.add("hidden");
    dashEl.classList.remove("hidden");

    const openReqCount = state.requests.filter((r) => r.status === "open").length;

    dashEl.innerHTML = `
      <div class="card">
        <div class="card-header">
          <div>
            <p class="kicker">Alleen voor hosts (Jenny &amp; Bart)</p>
            <h2 class="card-title">Host-dashboard</h2>
          </div>
          <button type="button" class="btn btn-outline btn-sm" id="btn-admin-lock">Dashboard vergrendelen</button>
        </div>

        <div class="admin-tabs">
          <button type="button" class="admin-tab ${currentAdminTab === "overview" ? "active" : ""}" data-atab="overview">1. Overzicht &amp; Boodschappen</button>
          <button type="button" class="admin-tab ${currentAdminTab === "menu" ? "active" : ""}" data-atab="menu">2. Menu &amp; Verzoeken ${openReqCount ? `(${openReqCount})` : ""}</button>
          <button type="button" class="admin-tab ${currentAdminTab === "kitchen" ? "active" : ""}" data-atab="kitchen">3. Keuken &amp; Servies</button>
          <button type="button" class="admin-tab ${currentAdminTab === "costs" ? "active" : ""}" data-atab="costs">4. Kosten &amp; Afrekening</button>
          <button type="button" class="admin-tab ${currentAdminTab === "print" ? "active" : ""}" data-atab="print">5. Menukaart Printen</button>
          <button type="button" class="admin-tab ${currentAdminTab === "settings" ? "active" : ""}" data-atab="settings">6. Instellingen &amp; Backup</button>
        </div>

        <div id="admin-tab-body"></div>
      </div>
    `;

    document.getElementById("btn-admin-lock").addEventListener("click", () => {
      isAdminUnlocked = false;
      sessionStorage.removeItem(SESSION_ADMIN_KEY);
      renderAdmin();
    });

    dashEl.querySelectorAll("[data-atab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentAdminTab = btn.dataset.atab;
        renderAdmin();
      });
    });

    const body = document.getElementById("admin-tab-body");
    if (currentAdminTab === "overview") renderAdminOverview(body);
    else if (currentAdminTab === "menu") renderAdminMenu(body);
    else if (currentAdminTab === "kitchen") renderAdminKitchen(body);
    else if (currentAdminTab === "costs") renderAdminCosts(body);
    else if (currentAdminTab === "print") renderAdminPrint(body);
    else if (currentAdminTab === "settings") renderAdminSettings(body);
  }

  // --- Admin Tab 1: Overzicht & Boodschappen ---
  function renderAdminOverview(body) {
    const people = getAllPeople(false);
    const coming = people.filter((p) => p.rsvp === "ja");
    const coming15 = coming.filter((p) => p.arrival === "15:00");
    const coming17 = coming.filter((p) => p.arrival === "17:00");
    const pending = people.filter((p) => !p.rsvp || p.rsvp === "misschien");

    const vlees = coming.filter((p) => p.mainChoice === "vlees");
    const vis = coming.filter((p) => p.mainChoice === "vis");
    const vega = coming.filter((p) => p.mainChoice === "vega");

    const drinkCounts = {};
    DRINK_OPTIONS.forEach((d) => { drinkCounts[d] = []; });
    const sodaWishes = [];
    coming.forEach((p) => {
      (p.drinks || []).forEach((d) => {
        if (!drinkCounts[d]) drinkCounts[d] = [];
        drinkCounts[d].push(p.name);
      });
      if (p.sodaNote) sodaWishes.push(`${p.name}: ${p.sodaNote}`);
    });

    body.innerHTML = `
      <div class="grid-4" style="margin-bottom: 1.25rem;">
        <div class="stat-box">
          <div class="stat-value">${coming.length}</div>
          <div class="stat-label">Aangemeld (${people.length} totaal)</div>
        </div>
        <div class="stat-box">
          <div class="stat-value">${coming15.length}</div>
          <div class="stat-label">± 15:00 Koffie</div>
        </div>
        <div class="stat-box">
          <div class="stat-value">${coming17.length}</div>
          <div class="stat-label">± 17:00 Diner</div>
        </div>
        <div class="stat-box">
          <div class="stat-value">${pending.length}</div>
          <div class="stat-label">Nog geen definitieve RSVP</div>
        </div>
      </div>

      <div class="grid-2" style="margin-bottom: 1.25rem;">
        <div class="card-soft">
          <p class="kicker">Hoofdgerecht telling</p>
          <h3 class="font-deco" style="font-size: 1.35rem; margin: 0.15rem 0 0.75rem;">Vlees / Vis / Vega</h3>
          <div style="display: flex; flex-direction: column; gap: 0.5rem; font-size: 0.88rem;">
            <div><strong>Vlees (${vlees.length}):</strong> ${esc(vlees.map((p) => p.name).join(", ") || "—")}</div>
            <div><strong>Vis (${vis.length}):</strong> ${esc(vis.map((p) => p.name).join(", ") || "—")}</div>
            <div><strong>Vega (${vega.length}):</strong> ${esc(vega.map((p) => p.name).join(", ") || "—")}</div>
          </div>
        </div>

        <div class="card-soft">
          <p class="kicker">Drank-boodschappenlijst</p>
          <h3 class="font-deco" style="font-size: 1.35rem; margin: 0.15rem 0 0.75rem;">Voorkeursdrankjes</h3>
          <div style="display: flex; flex-direction: column; gap: 0.45rem; font-size: 0.88rem;">
            ${Object.entries(drinkCounts).map(([drink, names]) => `
              <div><strong>${esc(drink)} (${names.length}):</strong> ${esc(names.join(", ") || "—")}</div>
            `).join("")}
            ${sodaWishes.length ? `<div style="margin-top: 0.4rem; padding-top: 0.4rem; border-top: 1px solid var(--gold-divider);"><strong>Specifieke friswensen:</strong><br/>${sodaWishes.map((s) => esc(s)).join("<br/>")}</div>` : ""}
          </div>
        </div>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Naam</th>
              <th>Status</th>
              <th>Tijd</th>
              <th>Hoofdgerecht</th>
              <th>Dieetwensen</th>
              <th>Drank</th>
            </tr>
          </thead>
          <tbody>
            ${people.map((p) => {
              const diet = [...(p.dietTags || []), p.dietNote].filter(Boolean).join(", ");
              const drinksList = (p.drinks || []).map((d) => (d === "Fris" && p.sodaNote ? `Fris (${p.sodaNote})` : d));
              const drinks = drinksList.join(", ");
              return `
                <tr>
                  <td><strong>${esc(p.name)}</strong>${p.isChild ? ` <span class="muted">(0,5)</span>` : ""}</td>
                  <td>${p.rsvp === "ja" ? `<span class="badge badge-green">Komt</span>` : p.rsvp === "nee" ? `<span class="badge badge-muted">Niet</span>` : `<span class="badge badge-gold">${p.rsvp === "misschien" ? "Misschien" : "Open"}</span>`}</td>
                  <td>${esc(p.arrival || "—")}</td>
                  <td>${p.mainChoice ? esc(state.mainCourseOptions[p.mainChoice].label) : "—"}</td>
                  <td>${esc(diet || "—")}</td>
                  <td>${esc(drinks || "—")}</td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  // --- Admin Tab 2: Menu, Verzoeken & Hoofdgerecht ---
  function renderAdminMenu(body) {
    const courses = sortedCourses();
    const openReqs = state.requests.filter((r) => r.status === "open");
    const people = getAllPeople(false);

    body.innerHTML = `
      <!-- Verzoeken van familie -->
      <div class="card-soft" style="margin-bottom: 1.25rem;">
        <p class="kicker">Binnengekomen verzoeken</p>
        <h3 class="font-deco" style="font-size: 1.35rem; margin: 0.15rem 0 0.75rem;">Ruilverzoeken &amp; voorstellen voor extra gangen</h3>
        ${openReqs.length === 0 ? `<p class="muted" style="margin:0; font-size:0.88rem;">Geen openstaande verzoeken op dit moment.</p>` : `
          <div style="display: flex; flex-direction: column; gap: 0.75rem;">
            ${openReqs.map((r) => `
              <div class="card" style="padding: 1rem;">
                <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:0.5rem;">
                  <div>
                    <span class="badge ${r.type === "extra" ? "badge-green" : "badge-gold"}">${r.type === "extra" ? "Extra gang voorstel" : "Ruilverzoek"}</span>
                    <strong style="margin-left: 0.4rem;">${esc(r.fromName)}</strong>
                    ${r.proposedTitle ? ` — <em>${esc(r.proposedTitle)}</em>` : ""}
                  </div>
                  <div style="display:flex; gap:0.4rem;">
                    ${r.type === "extra" ? `<button type="button" class="btn btn-primary btn-sm" data-approve-extra="${esc(r.id)}">Toevoegen als gang</button>` : ""}
                    <button type="button" class="btn btn-outline btn-sm" data-dismiss-req="${esc(r.id)}">Afgehandeld</button>
                  </div>
                </div>
                <p style="margin: 0.5rem 0 0; font-size: 0.88rem;">${esc(r.message)}</p>
              </div>
            `).join("")}
          </div>
        `}
      </div>

      <!-- Hoofdgerecht opties -->
      <div class="card-soft" style="margin-bottom: 1.25rem;">
        <p class="kicker">Hoofdgerecht opties voor de gasten</p>
        <h3 class="font-deco" style="font-size: 1.35rem; margin: 0.15rem 0 0.75rem;">Vlees, Vis &amp; Vega omschrijvingen</h3>
        <div class="grid-3">
          <div class="field" style="margin-bottom:0;">
            <label class="field-label" for="adm-main-vlees">Vlees optie</label>
            <input type="text" id="adm-main-vlees" value="${esc(state.mainCourseOptions.vlees.description || "")}" placeholder="Bijv. Ossenhaas met rode wijnsaus" />
          </div>
          <div class="field" style="margin-bottom:0;">
            <label class="field-label" for="adm-main-vis">Vis optie</label>
            <input type="text" id="adm-main-vis" value="${esc(state.mainCourseOptions.vis.description || "")}" placeholder="Bijv. Zalm uit de oven met kruidenkorst" />
          </div>
          <div class="field" style="margin-bottom:0;">
            <label class="field-label" for="adm-main-vega">Vega optie</label>
            <input type="text" id="adm-main-vega" value="${esc(state.mainCourseOptions.vega.description || "")}" placeholder="Bijv. Paddenstoelen Wellington" />
          </div>
        </div>
        <div style="margin-top: 0.85rem; display: flex; justify-content: flex-end;">
          <button type="button" class="btn btn-primary btn-sm" id="btn-save-main-opts">Hoofdgerecht-opties opslaan</button>
        </div>
      </div>

      <!-- Gangverdeling beheren & extra gangen toevoegen -->
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem; margin-bottom:0.75rem;">
        <div>
          <p class="kicker">Gangindeling</p>
          <h3 class="font-deco" style="font-size: 1.35rem; margin: 0.1rem 0 0;">Alle gangen beheren (${courses.length})</h3>
        </div>
        <button type="button" class="btn btn-gold btn-sm" id="btn-add-course">+ Extra gang toevoegen</button>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Volgorde</th>
              <th>Moment</th>
              <th>Gang</th>
              <th>Toegewezen aan</th>
              <th>Gerecht</th>
              <th>Actie</th>
            </tr>
          </thead>
          <tbody>
            ${courses.map((c) => `
              <tr>
                <td style="width: 72px;">
                  <input type="number" min="1" max="20" value="${esc(c.order)}" data-course-order="${esc(c.id)}" style="padding: 0.35rem 0.45rem;" />
                </td>
                <td>
                  <input type="text" value="${esc(c.timing)}" data-course-timing="${esc(c.id)}" style="padding: 0.35rem 0.5rem;" />
                </td>
                <td>
                  <input type="text" value="${esc(c.title)}" data-course-title="${esc(c.id)}" style="padding: 0.35rem 0.5rem;" />
                </td>
                <td>
                  <select data-course-assign="${esc(c.id)}" style="padding: 0.35rem 0.5rem;">
                    <option value="">— Nog open —</option>
                    ${people.map((p) => `<option value="${esc(p.id)}" ${c.assignedTo === p.id ? "selected" : ""}>${esc(p.name)}</option>`).join("")}
                  </select>
                </td>
                <td>${esc(c.dishName || "—")}</td>
                <td>
                  ${!c.isMain ? `<button type="button" class="btn btn-danger btn-sm" data-del-course="${esc(c.id)}">Verwijder</button>` : `<span class="muted" style="font-size:0.75rem;">Hoofdgerecht</span>`}
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
      <div style="margin-top: 0.85rem; display: flex; justify-content: flex-end;">
        <button type="button" class="btn btn-primary btn-sm" id="btn-save-courses-table">Gangindeling opslaan</button>
      </div>
    `;

    // Events
    document.getElementById("btn-save-main-opts").addEventListener("click", async () => {
      state.mainCourseOptions.vlees.description = document.getElementById("adm-main-vlees").value.trim();
      state.mainCourseOptions.vis.description = document.getElementById("adm-main-vis").value.trim();
      state.mainCourseOptions.vega.description = document.getElementById("adm-main-vega").value.trim();
      await saveState(true);
    });

    document.getElementById("btn-save-courses-table").addEventListener("click", async () => {
      state.courses.forEach((c) => {
        const ord = body.querySelector(`[data-course-order="${c.id}"]`);
        const tim = body.querySelector(`[data-course-timing="${c.id}"]`);
        const tit = body.querySelector(`[data-course-title="${c.id}"]`);
        const asg = body.querySelector(`[data-course-assign="${c.id}"]`);
        if (ord) c.order = parseInt(ord.value, 10) || c.order;
        if (tim) c.timing = tim.value.trim();
        if (tit) c.title = tit.value.trim() || c.title;
        if (asg) c.assignedTo = asg.value;
      });
      await saveState(true);
      renderAdmin();
    });

    body.querySelectorAll("[data-del-course]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.dataset.delCourse;
        if (!confirm("Weet je zeker dat je deze gang wilt verwijderen?")) return;
        state.courses = state.courses.filter((c) => c.id !== id);
        await saveState(true);
        renderAdmin();
      });
    });

    body.querySelectorAll("[data-dismiss-req]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const r = state.requests.find((x) => x.id === btn.dataset.dismissReq);
        if (r) r.status = "done";
        await saveState(true);
        renderAdmin();
      });
    });

    body.querySelectorAll("[data-approve-extra]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const r = state.requests.find((x) => x.id === btn.dataset.approveExtra);
        if (!r) return;
        const maxOrder = Math.max(0, ...state.courses.map((c) => c.order || 0));
        state.courses.push(
          makeCourse("extra-" + Date.now(), maxOrder + 1, "Extra gang", r.proposedTitle || "Extra gang", r.fromGuestId || "", true, false)
        );
        r.status = "done";
        await saveState(true);
        showToast("Extra gang toegevoegd aan het menu!");
        renderAdmin();
      });
    });

    document.getElementById("btn-add-course").addEventListener("click", () => {
      const peopleOpts = getAllPeople(false).map((p) => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join("");
      openModal(`
        <p class="kicker">Nieuwe gang</p>
        <h3 class="card-title" style="margin-bottom:0.75rem;">Extra gang toevoegen</h3>
        <form id="form-new-course">
          <div class="field">
            <label class="field-label">Naam van de gang</label>
            <input type="text" id="nc-title" placeholder="Bijv. Klein hapje / amuse vooraf of Losse soep" required />
          </div>
          <div class="grid-2">
            <div class="field">
              <label class="field-label">Moment</label>
              <input type="text" id="nc-timing" placeholder="Bijv. ± 16:45 • Amuse" value="Voorgerecht" />
            </div>
            <div class="field">
              <label class="field-label">Volgorde nummer</label>
              <input type="number" id="nc-order" value="${state.courses.length + 1}" min="1" max="20" />
            </div>
          </div>
          <div class="field">
            <label class="field-label">Toegewezen aan (optioneel)</label>
            <select id="nc-assign">
              <option value="">— Nog open laten —</option>
              ${peopleOpts}
            </select>
          </div>
          <div class="field">
            <label class="pill-choice selected" id="nc-starter-pill">
              <input type="checkbox" id="nc-starter" checked />
              <span>Voorgerecht (liefst vegetarisch-label tonen)</span>
            </label>
          </div>
          <div style="display:flex; justify-content:flex-end; gap:0.5rem;">
            <button type="button" class="btn btn-outline btn-sm" id="btn-cancel-modal">Annuleren</button>
            <button type="submit" class="btn btn-primary btn-sm">Toevoegen</button>
          </div>
        </form>
      `);
      const cb = document.getElementById("nc-starter");
      cb.addEventListener("change", () => document.getElementById("nc-starter-pill").classList.toggle("selected", cb.checked));
      document.getElementById("btn-cancel-modal").addEventListener("click", closeModal);
      document.getElementById("form-new-course").addEventListener("submit", async (e) => {
        e.preventDefault();
        const title = document.getElementById("nc-title").value.trim();
        if (!title) return;
        const timing = document.getElementById("nc-timing").value.trim() || "Extra gang";
        const order = parseInt(document.getElementById("nc-order").value, 10) || (state.courses.length + 1);
        const assignedTo = document.getElementById("nc-assign").value;
        const isStarter = cb.checked;
        state.courses.push(makeCourse("course-" + Date.now(), order, timing, title, assignedTo, isStarter, false));
        await saveState(true);
        closeModal();
        renderAdmin();
      });
    });
  }

  // --- Admin Tab 3: Keuken & Serviesplanning ---
  function renderAdminKitchen(body) {
    const courses = sortedCourses();
    const serviesSummary = {};
    courses.forEach((c) => {
      (c.servies || []).forEach((s) => {
        if (!serviesSummary[s]) serviesSummary[s] = [];
        serviesSummary[s].push(c.title);
      });
    });

    body.innerHTML = `
      <div class="card-soft" style="margin-bottom: 1.25rem;">
        <p class="kicker">Totaaloverzicht servies</p>
        <h3 class="font-deco" style="font-size: 1.35rem; margin: 0.15rem 0 0.65rem;">Wat moet er klaarstaan?</h3>
        ${Object.keys(serviesSummary).length === 0
          ? `<p class="muted" style="margin:0; font-size:0.88rem;">Nog geen servieswensen ingevuld door de koks.</p>`
          : `<div style="display:flex; flex-direction:column; gap:0.35rem; font-size:0.88rem;">
              ${Object.entries(serviesSummary).map(([item, gangen]) => `
                <div><strong>${esc(item)}</strong> — nodig bij: ${esc(gangen.join(", "))}</div>
              `).join("")}
            </div>`}
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Gang &amp; Kok</th>
              <th>Gerecht</th>
              <th>Servies &amp; bestek</th>
              <th>Oven / Fornuis / Ruimte</th>
              <th>Speciaal drankje</th>
            </tr>
          </thead>
          <tbody>
            ${courses.map((c) => {
              const kitchenParts = (c.kitchen || []).map((item) => {
                if (item === "Oven" && (c.ovenTemp || c.ovenTime)) {
                  return `Oven (${[c.ovenTemp, c.ovenTime].filter(Boolean).join(", ")})`;
                }
                if (item === "Gasfornuis" && c.stoveBurners) {
                  return `Gasfornuis (${c.stoveBurners})`;
                }
                return item;
              });
              if (c.kitchenNote) kitchenParts.push(`Extra: ${c.kitchenNote}`);
              return `
                <tr>
                  <td>
                    <div class="kicker">${esc(c.timing)}</div>
                    <strong>${esc(c.title)}</strong><br/>
                    <span class="muted">${c.assignedTo ? esc(personName(c.assignedTo)) : "Nog open"}</span>
                  </td>
                  <td>${esc(c.dishName || "—")}</td>
                  <td>${esc((c.servies || []).join(", ") || "—")}</td>
                  <td>${esc(kitchenParts.join(" • ") || "—")}</td>
                  <td>${esc(c.specialDrink || "—")}</td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  // --- Admin Tab 4: Kosten & Afrekening ("Wie betaalt wie wat") ---
  function calculateSettlement() {
    const allPeople = getAllPeople(false);
    const participants = state.costScope === "all"
      ? allPeople
      : allPeople.filter((p) => p.rsvp === "ja");

    // Totale kosten verzamelen
    const expenseLines = [];
    sortedCourses().forEach((c) => {
      const amt = parseEuro(c.cost);
      if (amt > 0) {
        expenseLines.push({
          label: `${c.title}${c.dishName ? " (" + c.dishName + ")" : ""}`,
          paidById: c.assignedTo || "jenny",
          amount: amt
        });
      }
    });
    (state.hostCosts || []).forEach((hc) => {
      const amt = parseEuro(hc.amount);
      if (amt > 0) {
        expenseLines.push({
          label: hc.label || "Algemene kosten hosts",
          paidById: hc.paidBy || "bart",
          amount: amt
        });
      }
    });

    const totalCost = expenseLines.reduce((acc, e) => acc + e.amount, 0);
    const totalWeight = participants.reduce((acc, p) => acc + (p.weight || 1), 0);
    const unitPrice = totalWeight > 0 ? totalCost / totalWeight : 0;

    // Payer mapping
    function getPayer(personId) {
      const mapped = (state.payerOverrides || {})[personId];
      if (mapped && findPerson(mapped)) return mapped;
      return personId;
    }

    const payerBalances = {}; // { [payerId]: { payerId, name, members: [], totalWeight, share, paid } }
    function ensurePayer(pid) {
      if (!payerBalances[pid]) {
        payerBalances[pid] = {
          payerId: pid,
          name: personName(pid),
          members: [],
          totalWeight: 0,
          share: 0,
          paid: 0
        };
      }
      return payerBalances[pid];
    }

    participants.forEach((p) => {
      const pid = getPayer(p.id);
      const grp = ensurePayer(pid);
      grp.members.push(p);
      grp.totalWeight += p.weight || 1;
      grp.share += (p.weight || 1) * unitPrice;
    });

    expenseLines.forEach((e) => {
      const pid = getPayer(e.paidById);
      const grp = ensurePayer(pid);
      grp.paid += e.amount;
    });

    const groups = Object.values(payerBalances).map((g) => ({
      ...g,
      net: g.paid - g.share // > 0 krijgt geld terug, < 0 moet betalen
    }));

    // Minimaal aantal overboekingen berekenen
    const creditors = groups.filter((g) => g.net > 0.005).map((g) => ({ ...g })).sort((a, b) => b.net - a.net);
    const debtors = groups.filter((g) => g.net < -0.005).map((g) => ({ ...g, owes: -g.net })).sort((a, b) => b.owes - a.owes);
    const transfers = [];

    let i = 0;
    let j = 0;
    while (i < debtors.length && j < creditors.length) {
      const pay = Math.min(debtors[i].owes, creditors[j].net);
      if (pay > 0.005) {
        transfers.push({
          from: debtors[i].name,
          to: creditors[j].name,
          amount: pay
        });
      }
      debtors[i].owes -= pay;
      creditors[j].net -= pay;
      if (debtors[i].owes <= 0.005) i++;
      if (creditors[j].net <= 0.005) j++;
    }

    return { participants, expenseLines, totalCost, totalWeight, unitPrice, groups, transfers, getPayer };
  }

  function renderAdminCosts(body) {
    const calc = calculateSettlement();
    const adultPayers = state.guests.filter((g) => !g.isChild);

    body.innerHTML = `
      <!-- KPI balk -->
      <div class="grid-4" style="margin-bottom: 1.25rem;">
        <div class="stat-box">
          <div class="stat-value">${esc(formatEuro(calc.totalCost))}</div>
          <div class="stat-label">Totale kosten</div>
        </div>
        <div class="stat-box">
          <div class="stat-value">${String(calc.totalWeight).replace(".", ",")}</div>
          <div class="stat-label">Rekeneenheden</div>
        </div>
        <div class="stat-box">
          <div class="stat-value">${esc(formatEuro(calc.unitPrice))}</div>
          <div class="stat-label">Per volwassene (1,0)</div>
        </div>
        <div class="stat-box">
          <div class="stat-value">${esc(formatEuro(calc.unitPrice * 0.5))}</div>
          <div class="stat-label">Per kind: Ben/Tim (0,5)</div>
        </div>
      </div>

      <!-- Scope toggle -->
      <div class="card-soft" style="margin-bottom: 1.25rem; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:0.75rem;">
        <div style="font-size: 0.86rem;">
          <strong>Rekenen met:</strong>
          <span class="muted">kies of je alleen aangemelde gasten telt, of alvast alle genodigden als proefberekening.</span>
        </div>
        <div class="pill-group">
          <button type="button" class="btn btn-sm ${state.costScope === "rsvp" ? "btn-primary" : "btn-outline"}" data-cost-scope="rsvp">Aangemelde gasten (${getAllPeople(false).filter((p) => p.rsvp === "ja").length})</button>
          <button type="button" class="btn btn-sm ${state.costScope === "all" ? "btn-primary" : "btn-outline"}" data-cost-scope="all">Alle genodigden (${getAllPeople(false).length})</button>
        </div>
      </div>

      <div class="grid-2" style="margin-bottom: 1.25rem;">
        <!-- Gerechtkosten per gang -->
        <div class="card-soft">
          <p class="kicker">Uitgaven per gang</p>
          <h3 class="font-deco" style="font-size: 1.35rem; margin: 0.15rem 0 0.75rem;">Kosten van de koks</h3>
          <div style="display: flex; flex-direction: column; gap: 0.65rem;">
            ${sortedCourses().map((c) => `
              <div style="display: flex; align-items: center; justify-content: space-between; gap: 0.5rem;">
                <div style="font-size: 0.86rem; flex: 1;">
                  <strong>${esc(c.title)}</strong>
                  <div class="muted" style="font-size: 0.76rem;">${c.assignedTo ? esc(personName(c.assignedTo)) : "Nog open"}${c.costNote ? " • " + esc(c.costNote) : ""}</div>
                </div>
                <input type="number" step="0.01" min="0" data-admin-course-cost="${esc(c.id)}" value="${esc(c.cost || "")}" placeholder="0.00" style="width: 105px; padding: 0.4rem 0.5rem;" />
              </div>
            `).join("")}
          </div>
          <div style="margin-top: 0.85rem; display: flex; justify-content: flex-end;">
            <button type="button" class="btn btn-primary btn-sm" id="btn-save-course-costs">Gerechtkosten opslaan</button>
          </div>
        </div>

        <!-- Algemene kosten hosts (wijn, bier, fris, koffie) -->
        <div class="card-soft">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem;">
            <div>
              <p class="kicker">Algemene boodschappen</p>
              <h3 class="font-deco" style="font-size: 1.35rem; margin: 0.15rem 0 0.75rem;">Wijn, bier, fris &amp; koffie</h3>
            </div>
            <button type="button" class="btn btn-outline btn-sm" id="btn-add-host-cost">+ Post</button>
          </div>
          <div style="display: flex; flex-direction: column; gap: 0.6rem;">
            ${(state.hostCosts || []).map((hc) => `
              <div style="display: flex; gap: 0.4rem; align-items: center;">
                <input type="text" data-hc-label="${esc(hc.id)}" value="${esc(hc.label)}" placeholder="Omschrijving..." style="flex: 1; padding: 0.4rem 0.5rem;" />
                <input type="number" step="0.01" min="0" data-hc-amount="${esc(hc.id)}" value="${esc(hc.amount || "")}" placeholder="0.00" style="width: 95px; padding: 0.4rem 0.5rem;" />
                <button type="button" class="btn btn-danger btn-sm" data-del-hc="${esc(hc.id)}" title="Verwijderen">×</button>
              </div>
            `).join("")}
          </div>
          <div style="margin-top: 0.85rem; display: flex; justify-content: flex-end;">
            <button type="button" class="btn btn-primary btn-sm" id="btn-save-host-costs">Algemene kosten opslaan</button>
          </div>
        </div>
      </div>

      <!-- Flexibele betaalgroepen (wie rekent af voor wie) -->
      <div class="card-soft" style="margin-bottom: 1.25rem;">
        <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:0.65rem; margin-bottom:0.85rem;">
          <div>
            <p class="kicker">Flexibele afrekening</p>
            <h3 class="font-deco" style="font-size: 1.35rem; margin: 0.15rem 0 0;">Wie rekent er af voor wie?</h3>
            <p class="muted" style="font-size: 0.82rem; margin: 0.2rem 0 0;">Je kunt dit op elk moment aanpassen — bijvoorbeeld achteraf als je precies weet wie voor wie betaalt.</p>
          </div>
          <div style="display:flex; gap:0.4rem; flex-wrap:wrap;">
            <button type="button" class="btn btn-outline btn-sm" id="btn-payers-default">Standaard (Bart, Christien, Roel, Pierre)</button>
            <button type="button" class="btn btn-outline btn-sm" id="btn-payers-each">Ieder voor zich</button>
          </div>
        </div>

        <div class="grid-3">
          ${calc.participants.map((p) => {
            const currentPayer = calc.getPayer(p.id);
            return `
              <div style="display:flex; align-items:center; justify-content:space-between; gap:0.5rem; background:#fff; border:1px solid var(--gold-divider); padding:0.45rem 0.65rem;">
                <span style="font-size:0.84rem;"><strong>${esc(p.name)}</strong>${p.isChild ? " (0,5)" : ""}</span>
                <select data-payer-for="${esc(p.id)}" style="width: 125px; padding: 0.3rem 0.4rem; font-size:0.82rem;">
                  ${adultPayers.map((ap) => `<option value="${esc(ap.id)}" ${currentPayer === ap.id ? "selected" : ""}>${esc(ap.name)}</option>`).join("")}
                </select>
              </div>
            `;
          }).join("")}
        </div>
      </div>

      <!-- Eindoverzicht & Wie betaalt wie wat -->
      <div class="grid-2">
        <div class="card-soft">
          <p class="kicker">Overzicht per betaler</p>
          <h3 class="font-deco" style="font-size: 1.35rem; margin: 0.15rem 0 0.75rem;">Aandeel vs. Voorgeschoten</h3>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Betaler (voor wie)</th>
                  <th>Aandeel</th>
                  <th>Betaald</th>
                  <th>Saldo</th>
                </tr>
              </thead>
              <tbody>
                ${calc.groups.map((g) => `
                  <tr>
                    <td>
                      <strong>${esc(g.name)}</strong>
                      <div class="muted" style="font-size:0.74rem;">${esc(g.members.map((m) => m.name).join(", "))} (${String(g.totalWeight).replace(".", ",")}×)</div>
                    </td>
                    <td style="white-space:nowrap;">${esc(formatEuro(g.share))}</td>
                    <td style="white-space:nowrap;">${esc(formatEuro(g.paid))}</td>
                    <td style="white-space:nowrap; font-weight:600; color:${g.net >= -0.005 ? "#165C3E" : "#8C2D2D"};">
                      ${g.net >= 0.005 ? "+" : ""}${esc(formatEuro(g.net))}
                    </td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>

        <div class="card-sage">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:0.5rem; margin-bottom:0.75rem;">
            <div>
              <p class="kicker">Eindafrekening</p>
              <h3 class="font-deco" style="font-size: 1.4rem; margin: 0.15rem 0 0;">Wie betaalt wie wat?</h3>
            </div>
            <button type="button" class="btn btn-primary btn-sm" id="btn-copy-settlement">Kopieer voor WhatsApp</button>
          </div>
          ${calc.totalCost <= 0
            ? `<p class="muted" style="margin:0; font-size:0.88rem;">Vul hierboven kosten in om de afrekening direct te berekenen.</p>`
            : calc.transfers.length === 0
              ? `<p style="margin:0; font-size:0.9rem;">Iedereen staat precies gelijk — er hoeft niets verrekend te worden!</p>`
              : `<div style="display:flex; flex-direction:column; gap:0.6rem;">
                  ${calc.transfers.map((t) => `
                    <div style="background:#fff; border:1px solid #B9D4C8; padding:0.65rem 0.85rem; display:flex; justify-content:space-between; align-items:center; gap:0.5rem;">
                      <span><strong>${esc(t.from)}</strong> betaalt aan <strong>${esc(t.to)}</strong></span>
                      <span class="badge badge-gold" style="font-size:0.86rem;">${esc(formatEuro(t.amount))}</span>
                    </div>
                  `).join("")}
                </div>`}
        </div>
      </div>
    `;

    // Events Kosten Tab
    body.querySelectorAll("[data-cost-scope]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        state.costScope = btn.dataset.costScope;
        await saveState(false);
        renderAdmin();
      });
    });

    document.getElementById("btn-save-course-costs").addEventListener("click", async () => {
      body.querySelectorAll("[data-admin-course-cost]").forEach((inp) => {
        const c = state.courses.find((x) => x.id === inp.dataset.adminCourseCost);
        if (c) c.cost = inp.value.trim();
      });
      await saveState(true);
      renderAdmin();
    });

    document.getElementById("btn-add-host-cost").addEventListener("click", async () => {
      state.hostCosts.push({ id: "hc-" + Date.now(), label: "", amount: "", paidBy: "bart" });
      await saveState(false);
      renderAdmin();
    });

    body.querySelectorAll("[data-del-hc]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        state.hostCosts = state.hostCosts.filter((h) => h.id !== btn.dataset.delHc);
        await saveState(true);
        renderAdmin();
      });
    });

    document.getElementById("btn-save-host-costs").addEventListener("click", async () => {
      state.hostCosts.forEach((hc) => {
        const lbl = body.querySelector(`[data-hc-label="${hc.id}"]`);
        const amt = body.querySelector(`[data-hc-amount="${hc.id}"]`);
        if (lbl) hc.label = lbl.value.trim();
        if (amt) hc.amount = amt.value.trim();
      });
      await saveState(true);
      renderAdmin();
    });

    body.querySelectorAll("[data-payer-for]").forEach((sel) => {
      sel.addEventListener("change", async () => {
        state.payerOverrides[sel.dataset.payerFor] = sel.value;
        await saveState(false);
        renderAdmin();
      });
    });

    document.getElementById("btn-payers-default").addEventListener("click", async () => {
      state.payerOverrides = getDefaultPayerMap();
      await saveState(true);
      renderAdmin();
    });

    document.getElementById("btn-payers-each").addEventListener("click", async () => {
      const map = {};
      getAllPeople(true).forEach((p) => {
        map[p.id] = p.isChild ? "bart" : (p.id === "jelle_plus1" ? "jelle" : p.id);
      });
      state.payerOverrides = map;
      await saveState(true);
      renderAdmin();
    });

    document.getElementById("btn-copy-settlement").addEventListener("click", () => {
      const lines = [
        "🎄 Afrekening Kerstdiner Veenstra & Pasmans (24 dec 2026)",
        `Totale kosten: ${formatEuro(calc.totalCost)} (${String(calc.totalWeight).replace(".", ",")} personen)`,
        `Vast bedrag per volwassene: ${formatEuro(calc.unitPrice)} (kinderen Ben & Tim elk ${formatEuro(calc.unitPrice * 0.5)})`,
        ""
      ];
      if (calc.transfers.length === 0) {
        lines.push("Er hoeft niets verrekend te worden!");
      } else {
        lines.push("Wie betaalt wie:");
        calc.transfers.forEach((t) => {
          lines.push(`• ${t.from} → ${t.to}: ${formatEuro(t.amount)}`);
        });
      }
      navigator.clipboard?.writeText(lines.join("\n"))
        .then(() => showToast("Afrekening gekopieerd — klaar om te plakken in WhatsApp!"))
        .catch(() => showToast("Kon niet automatisch kopiëren."));
    });
  }

  // --- Admin Tab 5: Printbare Menukaart ---
  function buildMenuCardHtml() {
    const courses = sortedCourses();
    const mainOpts = ["vlees", "vis", "vega"]
      .map((k) => {
        const o = state.mainCourseOptions[k];
        return o.description ? `${o.label}: ${o.description}` : o.label;
      })
      .join("  •  ");

    return `
      <div class="menu-card-print">
        <div class="deco-corner tl"></div>
        <div class="deco-corner tr"></div>
        <div class="deco-corner bl"></div>
        <div class="deco-corner br"></div>
        <div class="menu-card-print-inner">
          <div class="kicker" style="font-size: 0.66rem;">Kerstavond • 24 december 2026</div>
          <h3 class="font-deco" style="font-size: 2rem; text-transform: uppercase; letter-spacing: 0.14em; margin: 0.2rem 0 0.45rem;">Menu</h3>
          <div class="deco-divider" style="margin-bottom: 0.85rem;"><span>◆</span></div>

          ${courses.map((c) => {
            const dish = c.isMain
              ? (c.dishName || "Keuze uit Vlees, Vis of Vega")
              : (c.dishName || c.title);
            const desc = c.isMain
              ? (c.dishDescription ? `${c.dishDescription} — ${mainOpts}` : mainOpts)
              : (c.dishDescription || (c.assignedTo ? `Bereid door ${personName(c.assignedTo)}` : ""));
            return `
              <div class="menu-card-course">
                <div class="menu-card-course-label">${esc(c.title)}</div>
                <div class="menu-card-course-dish">${esc(dish)}</div>
                ${desc ? `<div class="menu-card-course-desc">${esc(desc)}</div>` : ""}
              </div>
            `;
          }).join("")}

          <div class="deco-divider" style="margin: 1rem 0 0.6rem;"><span>◆</span></div>
          <div style="font-size: 0.68rem; text-transform: uppercase; letter-spacing: 0.22em; color: #4A665B;">
            Familie Veenstra &amp; Pasmans
          </div>
        </div>
      </div>
    `;
  }

  function renderAdminPrint(body) {
    const layout = state.printLayout || "double";
    const cardHtml = buildMenuCardHtml();
    const sheetHtml = layout === "double"
      ? `<div class="print-sheet layout-double">${cardHtml}${cardHtml}</div>`
      : `<div class="print-sheet layout-single">${cardHtml}</div>`;

    body.innerHTML = `
      <div class="card-soft" style="margin-bottom: 1.25rem; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:0.75rem;">
        <div>
          <p class="kicker">Voor op de kersttafel</p>
          <strong style="font-size: 0.96rem;">Kies het papierformaat en print de menukaarten uit</strong>
          <div class="muted" style="font-size: 0.8rem;">Tip: bij 2× A5 naast elkaar op A4 liggend kun je elk vel netjes doormidden snijden!</div>
        </div>
        <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
          <button type="button" class="btn btn-sm ${layout === "double" ? "btn-primary" : "btn-outline"}" data-print-layout="double">2× A5 naast elkaar (A4 liggend)</button>
          <button type="button" class="btn btn-sm ${layout === "single" ? "btn-primary" : "btn-outline"}" data-print-layout="single">1× A4 (staand)</button>
          <button type="button" class="btn btn-gold btn-sm" id="btn-do-print">Menukaart printen / PDF</button>
        </div>
      </div>
      ${sheetHtml}
    `;

    body.querySelectorAll("[data-print-layout]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        state.printLayout = btn.dataset.printLayout;
        await saveState(false);
        renderAdmin();
      });
    });

    document.getElementById("btn-do-print").addEventListener("click", () => {
      const printRoot = document.getElementById("print-root");
      printRoot.innerHTML = sheetHtml;

      // Dynamische @page orientatie
      let pageStyle = document.getElementById("dynamic-print-page-style");
      if (!pageStyle) {
        pageStyle = document.createElement("style");
        pageStyle.id = "dynamic-print-page-style";
        document.head.appendChild(pageStyle);
      }
      pageStyle.textContent = layout === "double"
        ? "@page { size: A4 landscape; margin: 10mm; }"
        : "@page { size: A4 portrait; margin: 14mm; }";

      window.print();
    });
  }

  // --- Admin Tab 6: Instellingen & Backup ---
  function renderAdminSettings(body) {
    body.innerHTML = `
      <div class="grid-2">
        <div class="card-soft">
          <p class="kicker">Status opslag</p>
          <h3 class="font-deco" style="font-size: 1.35rem; margin: 0.15rem 0 0.65rem;">
            ${isCloudEnabled ? "Live gedeelde cloud-opslag actief" : "Lokale teststand (deze browser)"}
          </h3>
          <p class="muted" style="font-size: 0.86rem;">
            ${isCloudEnabled
              ? "Alle wijzigingen worden direct opgeslagen in Supabase en zijn meteen zichtbaar voor de hele familie."
              : "Op dit moment worden alle gegevens opgeslagen in deze browser zodat je alles rustig kunt testen. Zodra we klaar zijn koppelen we Supabase + GitHub Pages zodat de hele familie live kan invullen."}
          </p>
          <div style="font-size: 0.84rem; margin-top: 0.75rem;">
            <div><strong>Kerstwoord:</strong> <code>${esc(CFG.ACCESS_CODE || "jongkind")}</code></div>
            <div><strong>Beheerders-pincode:</strong> <code>${esc(CFG.ADMIN_PIN || "5645")}</code></div>
          </div>
        </div>

        <div class="card-soft">
          <p class="kicker">Backup &amp; Herstel</p>
          <h3 class="font-deco" style="font-size: 1.35rem; margin: 0.15rem 0 0.65rem;">Gegevens exporteren</h3>
          <p class="muted" style="font-size: 0.86rem;">
            Download een kopie van alle ingevulde gegevens als JSON-bestand, of zet alles terug naar de beginsituatie.
          </p>
          <div style="display:flex; gap:0.5rem; flex-wrap:wrap; margin-top:0.85rem;">
            <button type="button" class="btn btn-primary btn-sm" id="btn-export-json">Backup downloaden</button>
            <button type="button" class="btn btn-danger btn-sm" id="btn-reset-demo">Reset naar beginsituatie</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById("btn-export-json").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "kerstdiner-veenstra-pasmans-backup.json";
      a.click();
      URL.revokeObjectURL(url);
      showToast("Backup gedownload!");
    });

    document.getElementById("btn-reset-demo").addEventListener("click", async () => {
      if (!confirm("Weet je zeker dat je alle testgegevens wilt wissen en terug wilt naar de schone gastenlijst?")) return;
      state = createDefaultState();
      await saveState(true);
      renderAdmin();
    });
  }

  // --------------------------------------------------------------------------
  // Initialisatie & Globale Event Listeners
  // --------------------------------------------------------------------------
  function bindGlobalEvents() {
    // Kerstwoord formulier
    document.getElementById("form-access-code").addEventListener("submit", (e) => {
      e.preventDefault();
      const input = document.getElementById("input-access-code");
      const err = document.getElementById("access-code-error");
      const entered = (input.value || "").trim().toLowerCase();
      const expected = String(CFG.ACCESS_CODE || "jongkind").trim().toLowerCase();
      if (entered === expected) {
        err.classList.add("hidden");
        isUnlocked = true;
        localStorage.setItem(SESSION_AUTH_KEY, "1");
        input.value = "";
        renderAuthView();
      } else {
        err.classList.remove("hidden");
      }
    });

    document.getElementById("btn-back-to-code").addEventListener("click", () => {
      isUnlocked = false;
      currentUserId = "";
      localStorage.removeItem(SESSION_AUTH_KEY);
      localStorage.removeItem(SESSION_USER_KEY);
      renderAuthView();
    });

    document.getElementById("btn-switch-user").addEventListener("click", () => {
      currentUserId = "";
      localStorage.removeItem(SESSION_USER_KEY);
      renderAuthView();
    });

    document.getElementById("btn-logout").addEventListener("click", () => {
      isUnlocked = false;
      currentUserId = "";
      isAdminUnlocked = false;
      localStorage.removeItem(SESSION_AUTH_KEY);
      localStorage.removeItem(SESSION_USER_KEY);
      sessionStorage.removeItem(SESSION_ADMIN_KEY);
      renderAuthView();
    });

    // Hoofdnavigatie
    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        if (isCloudEnabled) await loadState();
        switchScreen(btn.dataset.screen);
      });
    });

    document.querySelectorAll("[data-goto]").forEach((btn) => {
      btn.addEventListener("click", () => switchScreen(btn.dataset.goto));
    });

    // Admin pincode formulier
    document.getElementById("form-admin-pin").addEventListener("submit", (e) => {
      e.preventDefault();
      const input = document.getElementById("input-admin-pin");
      const err = document.getElementById("admin-pin-error");
      if ((input.value || "").trim() === String(CFG.ADMIN_PIN || "5645")) {
        err.classList.add("hidden");
        isAdminUnlocked = true;
        sessionStorage.setItem(SESSION_ADMIN_KEY, "1");
        input.value = "";
        renderAdmin();
      } else {
        err.classList.remove("hidden");
      }
    });
  }

  async function init() {
    initSupabaseIfConfigured();
    await loadState();
    bindGlobalEvents();
    startCountdown();
    renderAuthView();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
