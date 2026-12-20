/* ==========================================================================
   SplitTab — Interactive Prototype Logic
   Zero external assets or network requests. Cent-exact bill math.
   ========================================================================== */

(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     1. INITIAL REALISTIC IRISH RESTAURANT MENU & TABLE DATA
     ------------------------------------------------------------------------ */
  const CATEGORIES = ["Starters", "Mains", "Sides", "Drinks", "Desserts"];
  const WAITER_COURSE_ORDER = ["Drinks", "Starters", "Mains", "Sides", "Desserts"];

  const INITIAL_MENU = [
    // Starters (4)
    { id: "m1", category: "Starters", name: "West Cork Seafood Chowder", desc: "Smoked haddock, mussels & Guinness brown bread", priceCents: 950 },
    { id: "m2", category: "Starters", name: "Smoked Gubbeen & Leek Tart", desc: "Caramelised onion, thyme & dressed leaves", priceCents: 1050 },
    { id: "m3", category: "Starters", name: "Carlingford Oysters (Half Dozen)", desc: "Shallot mignonette, lemon & Tabasco", priceCents: 1600 },
    { id: "m4", category: "Starters", name: "Crispy Clonakilty Black Pudding", desc: "Bramley apple, cider chutney & watercress", priceCents: 1100 },

    // Mains (5)
    { id: "m5", category: "Mains", name: "Slow-Braised Wicklow Lamb Shank", desc: "Colcannon mash, honey carrots & rosemary jus", priceCents: 2650 },
    { id: "m6", category: "Mains", name: "Pan-Seared Wild Atlantic Hake", desc: "Saffron mussel broth, baby potatoes & samphire", priceCents: 2400 },
    { id: "m7", category: "Mains", name: "Hereford Ribeye Steak (10oz)", desc: "Dry-aged 28 days, peppercorn sauce & bone marrow", priceCents: 3200 },
    { id: "m8", category: "Mains", name: "Guinness & Beef Pie", desc: "Flaky puff pastry & buttered winter greens", priceCents: 2150 },
    { id: "m9", category: "Mains", name: "Wild Mushroom & Cashel Blue Risotto", desc: "Toasted hazelnuts, crispy sage & aged parmesan", priceCents: 1950 },

    // Sides (3)
    { id: "m10", category: "Sides", name: "Hand-Cut Skin-On Chips", desc: "Achill sea salt & roasted garlic aioli", priceCents: 550 },
    { id: "m11", category: "Sides", name: "Charred Tenderstem Broccoli", desc: "Toasted almonds & chilli butter", priceCents: 600 },
    { id: "m12", category: "Sides", name: "Champ Mash with Scallions", desc: "Kerrygold butter & cracked black pepper", priceCents: 550 },

    // Drinks (4)
    { id: "m13", category: "Drinks", name: "Pint of Guinness", desc: "Poured fresh, settled right", priceCents: 680 },
    { id: "m14", category: "Drinks", name: "Galway Bay Craft IPA", desc: "Crisp citrus hops, 5.4% pint", priceCents: 720 },
    { id: "m15", category: "Drinks", name: "Bottle of Rioja Reserva", desc: "Tempranillo · blackberry, vanilla & oak", priceCents: 3600 },
    { id: "m16", category: "Drinks", name: "Elderflower & Mint Spritz (0%)", desc: "Irish elderflower cordial, lime & soda", priceCents: 550 },

    // Desserts (2)
    { id: "m17", category: "Desserts", name: "Warm Sticky Toffee Pudding", desc: "Salted butterscotch & vanilla bean ice cream", priceCents: 850 },
    { id: "m18", category: "Desserts", name: "Baileys & Dark Chocolate Tart", desc: "Irish cream ganache & crème fraîche", priceCents: 900 }
  ];

  const FRIENDS = [
    { id: "damian", name: "Damian", initials: "DA", isHost: true, color: "#e59253" },
    { id: "anna",   name: "Anna",   initials: "AN", isHost: false, color: "#d97b8b" },
    { id: "tom",    name: "Tom",    initials: "TO", isHost: false, color: "#82b98c" },
    { id: "sarah",  name: "Sarah",  initials: "SA", isHost: false, color: "#dfc06d" },
    { id: "liam",   name: "Liam",   initials: "LI", isHost: false, color: "#7ca8c9" },
    { id: "emma",   name: "Emma",   initials: "EM", isHost: false, color: "#b68cd4" },
    { id: "jack",   name: "Jack",   initials: "JA", isHost: false, color: "#cf8765" },
    { id: "mia",    name: "Mia",    initials: "MI", isHost: false, color: "#7ec2b4" }
  ];

  // Believable partial dinner order (all editable)
  const INITIAL_INDIVIDUAL_ORDERS = {
    damian: { m1: 1, m7: 1, m13: 2 },
    anna:   { m6: 1, m17: 1 },
    tom:    { m4: 1, m5: 1, m13: 2 },
    sarah:  { m2: 1, m9: 1 },
    liam:   { m8: 1, m14: 2 },
    emma:   { m6: 1, m18: 1 },
    jack:   { m7: 1, m12: 1, m13: 1 },
    mia:    { m9: 1, m16: 2 }
  };

  const INITIAL_SHARED_ORDERS = [
    { id: "sh1", itemId: "m3",  qty: 1, participants: ["damian", "anna", "tom", "sarah"] },
    { id: "sh2", itemId: "m10", qty: 2, participants: ["damian", "tom", "liam", "jack"] },
    { id: "sh3", itemId: "m11", qty: 1, participants: ["anna", "sarah", "emma", "mia"] },
    { id: "sh4", itemId: "m15", qty: 2, participants: ["damian", "anna", "sarah", "emma", "mia"] }
  ];

  /* ------------------------------------------------------------------------
     2. APPLICATION STATE (MULTI-ROUND)
     ------------------------------------------------------------------------ */
  function createEmptyRound(number) {
    return {
      id: `r${number}`,
      number,
      individualOrders: cloneIndividualOrders({}),
      sharedOrders: [],
      waiterCheckedIds: new Set()
    };
  }

  const state = {
    screen: "landing", // landing | menu | share | order | summary | waiter | settle
    menu: INITIAL_MENU.map((item) => ({ ...item })),
    nextMenuId: 19,
    nextSharedId: 5,
    nextRoundNumber: 2,
    rounds: [
      {
        id: "r1",
        number: 1,
        individualOrders: cloneIndividualOrders(INITIAL_INDIVIDUAL_ORDERS),
        sharedOrders: INITIAL_SHARED_ORDERS.map((s) => ({ ...s, participants: [...s.participants] })),
        waiterCheckedIds: new Set()
      }
    ],
    activeRoundId: "r1",
    activePersonId: "damian",
    activeCategory: "All",
    serviceChargeEnabled: true,
    tipMode: "pct", // "pct" | "custom"
    tipPct: 5,      // 0, 5, 10, 15
    customTipCents: 2000,
    expandedSummaryIds: new Set(["damian"]),
    waiterScope: "all", // "latest" ("New round only") | "all" ("Everything")
    waiterAllCheckedIds: new Set(),
    payerId: "damian",
    revolutStatus: {} // { [personId]: "none" | "requested" | "paid" }
  };

  let scanTimers = [];
  let toastTimer = null;

  function cloneIndividualOrders(src) {
    const out = {};
    FRIENDS.forEach((f) => {
      out[f.id] = { ...(src[f.id] || {}) };
    });
    return out;
  }

  function getRoundById(roundId) {
    return state.rounds.find((r) => r.id === roundId) || state.rounds[state.rounds.length - 1];
  }

  function getActiveRound() {
    return getRoundById(state.activeRoundId);
  }

  function getLatestRound() {
    return state.rounds[state.rounds.length - 1];
  }

  function getRoundItemUnits(round) {
    let units = 0;
    FRIENDS.forEach((f) => {
      const bag = round.individualOrders[f.id] || {};
      Object.entries(bag).forEach(([itemId, qty]) => {
        if (qty > 0 && getMenuItem(itemId)) units += qty;
      });
    });
    round.sharedOrders.forEach((sh) => {
      if (sh.qty > 0 && sh.participants && sh.participants.length > 0 && getMenuItem(sh.itemId)) {
        units += sh.qty;
      }
    });
    return units;
  }

  function computeRoundPersonStats(round) {
    const byPerson = {};
    FRIENDS.forEach((f) => {
      byPerson[f.id] = { itemCount: 0, subtotalCents: 0 };
    });

    let roundUnits = 0;

    FRIENDS.forEach((f) => {
      const bag = round.individualOrders[f.id] || {};
      Object.entries(bag).forEach(([itemId, qty]) => {
        if (!qty || qty <= 0) return;
        const item = getMenuItem(itemId);
        if (!item) return;
        roundUnits += qty;
        byPerson[f.id].itemCount += qty;
        byPerson[f.id].subtotalCents += item.priceCents * qty;
      });
    });

    round.sharedOrders.forEach((sh) => {
      if (!sh.qty || sh.qty <= 0 || !sh.participants || sh.participants.length === 0) return;
      const item = getMenuItem(sh.itemId);
      if (!item) return;
      const validParticipants = sh.participants.filter((pid) => byPerson[pid]);
      if (validParticipants.length === 0) return;

      const lineCents = item.priceCents * sh.qty;
      roundUnits += sh.qty;
      const splits = splitEvenlyCents(lineCents, validParticipants);
      validParticipants.forEach((pid) => {
        byPerson[pid].itemCount += 1;
        byPerson[pid].subtotalCents += splits[pid];
      });
    });

    const roundSubtotalCents = FRIENDS.reduce((sum, f) => sum + byPerson[f.id].subtotalCents, 0);
    return { byPerson, roundUnits, roundSubtotalCents };
  }

  function startNewRound(shouldNavigateToOrder) {
    const bill = computeBill();
    if (bill.totalItemUnits === 0) {
      state.activeRoundId = state.rounds[0].id;
      if (shouldNavigateToOrder) {
        navigateTo("order");
      } else {
        renderCurrentScreen();
      }
      showToast("Add items to Round 1 first");
      return;
    }

    const latest = getLatestRound();
    if (getRoundItemUnits(latest) === 0) {
      state.activeRoundId = latest.id;
      if (shouldNavigateToOrder) {
        navigateTo("order");
      } else {
        renderCurrentScreen();
      }
      showToast(`Round ${latest.number} is already open — add items below`);
      return;
    }

    const newRound = createEmptyRound(state.nextRoundNumber++);
    state.rounds.push(newRound);
    state.activeRoundId = newRound.id;

    if (shouldNavigateToOrder) {
      navigateTo("order");
    } else {
      renderCurrentScreen();
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
    showToast(`Round ${newRound.number} started — tap items to order more`);
  }

  /* ------------------------------------------------------------------------
     3. CENT-EXACT FINANCIAL ENGINE
     ------------------------------------------------------------------------ */
  function formatEuro(cents) {
    const sign = cents < 0 ? "-" : "";
    const abs = Math.abs(Math.round(cents));
    const euros = Math.floor(abs / 100);
    const rem = String(abs % 100).padStart(2, "0");
    return `${sign}€${euros}.${rem}`;
  }

  function getMenuItem(itemId) {
    return state.menu.find((m) => m.id === itemId) || null;
  }

  function getFriend(personId) {
    return FRIENDS.find((f) => f.id === personId) || FRIENDS[0];
  }

  /**
   * Distributes `totalCents` across keys proportionally to `weights`
   * using the Hamilton (largest-remainder) method so the sum is ALWAYS exact.
   */
  function allocateProportionalCents(totalCents, entries) {
    const result = {};
    entries.forEach((e) => {
      result[e.id] = 0;
    });
    if (totalCents <= 0 || entries.length === 0) return result;

    const weightSum = entries.reduce((acc, e) => acc + e.weight, 0);
    if (weightSum <= 0) return result;

    const floors = entries.map((e, idx) => {
      const exact = (totalCents * e.weight) / weightSum;
      const floored = Math.floor(exact);
      return { id: e.id, floored, remainder: exact - floored, idx };
    });

    let allocated = 0;
    floors.forEach((f) => {
      result[f.id] = f.floored;
      allocated += f.floored;
    });

    let leftover = totalCents - allocated;
    floors.sort((a, b) => (b.remainder - a.remainder) || (a.idx - b.idx));
    for (let i = 0; i < leftover; i++) {
      result[floors[i].id] += 1;
    }

    return result;
  }

  /**
   * Splits an integer cent total evenly among `participantIds`
   * so sum of shares === totalCents with zero penny drift.
   */
  function splitEvenlyCents(totalCents, participantIds) {
    const k = participantIds.length;
    const out = {};
    if (k === 0) return out;
    const base = Math.floor(totalCents / k);
    const rem = totalCents - base * k;
    participantIds.forEach((pid, idx) => {
      out[pid] = base + (idx < rem ? 1 : 0);
    });
    return out;
  }

  /**
   * Computes full bill state accumulated across ALL rounds:
   * per-round summaries, per-person lines (with per-round grouping),
   * subtotals, service, tip, and cent-exact grand total.
   */
  function computeBill() {
    const byPerson = {};
    FRIENDS.forEach((f) => {
      byPerson[f.id] = {
        friend: f,
        lines: [],
        byRound: [],
        itemCount: 0,
        subtotalCents: 0,
        serviceCents: 0,
        tipCents: 0,
        totalCents: 0
      };
    });

    const roundSummaries = [];
    let totalItemUnits = 0;

    state.rounds.forEach((round) => {
      let roundItemUnits = 0;
      let roundSubtotalCents = 0;
      let roundSharedCount = 0;

      const personRoundBuckets = {};
      FRIENDS.forEach((f) => {
        personRoundBuckets[f.id] = {
          roundId: round.id,
          roundNumber: round.number,
          lines: [],
          itemCount: 0,
          subtotalCents: 0
        };
      });

      // 1. Individual orders in this round
      FRIENDS.forEach((f) => {
        const bag = round.individualOrders[f.id] || {};
        Object.entries(bag).forEach(([itemId, qty]) => {
          if (!qty || qty <= 0) return;
          const item = getMenuItem(itemId);
          if (!item) return;
          const lineCents = item.priceCents * qty;
          totalItemUnits += qty;
          roundItemUnits += qty;
          roundSubtotalCents += lineCents;

          const lineObj = {
            type: "individual",
            roundId: round.id,
            roundNumber: round.number,
            itemId: item.id,
            name: item.name,
            qty,
            cents: lineCents,
            label: `${qty} × ${item.name}`
          };

          byPerson[f.id].itemCount += qty;
          byPerson[f.id].subtotalCents += lineCents;
          byPerson[f.id].lines.push(lineObj);

          personRoundBuckets[f.id].itemCount += qty;
          personRoundBuckets[f.id].subtotalCents += lineCents;
          personRoundBuckets[f.id].lines.push(lineObj);
        });
      });

      // 2. Shared orders in this round
      round.sharedOrders.forEach((sh) => {
        if (!sh.qty || sh.qty <= 0 || !sh.participants || sh.participants.length === 0) return;
        const item = getMenuItem(sh.itemId);
        if (!item) return;
        const validParticipants = sh.participants.filter((pid) => byPerson[pid]);
        if (validParticipants.length === 0) return;

        const lineCents = item.priceCents * sh.qty;
        totalItemUnits += sh.qty;
        roundItemUnits += sh.qty;
        roundSubtotalCents += lineCents;
        roundSharedCount += 1;

        const splits = splitEvenlyCents(lineCents, validParticipants);

        validParticipants.forEach((pid) => {
          const shareCents = splits[pid];
          const lineObj = {
            type: "shared",
            roundId: round.id,
            roundNumber: round.number,
            sharedId: sh.id,
            itemId: item.id,
            name: item.name,
            qty: sh.qty,
            splitCount: validParticipants.length,
            cents: shareCents,
            label: `${sh.qty > 1 ? `${sh.qty} × ` : ""}${item.name}`,
            tag: `1/${validParticipants.length} shared`
          };

          byPerson[pid].itemCount += 1;
          byPerson[pid].subtotalCents += shareCents;
          byPerson[pid].lines.push(lineObj);

          personRoundBuckets[pid].itemCount += 1;
          personRoundBuckets[pid].subtotalCents += shareCents;
          personRoundBuckets[pid].lines.push(lineObj);
        });
      });

      FRIENDS.forEach((f) => {
        byPerson[f.id].byRound.push(personRoundBuckets[f.id]);
      });

      roundSummaries.push({
        id: round.id,
        number: round.number,
        itemUnits: roundItemUnits,
        sharedCount: roundSharedCount,
        subtotalCents: roundSubtotalCents
      });
    });

    const tableSubtotalCents = FRIENDS.reduce((sum, f) => sum + byPerson[f.id].subtotalCents, 0);
    const serviceCents = state.serviceChargeEnabled ? Math.round(tableSubtotalCents * 0.1) : 0;

    let tipCents = 0;
    if (tableSubtotalCents > 0) {
      if (state.tipMode === "pct") {
        tipCents = Math.round((tableSubtotalCents * state.tipPct) / 100);
      } else {
        tipCents = Math.max(0, Math.round(state.customTipCents));
      }
    }

    const weightEntries = FRIENDS.map((f) => ({ id: f.id, weight: byPerson[f.id].subtotalCents }));
    const serviceMap = allocateProportionalCents(serviceCents, weightEntries);
    const tipMap = allocateProportionalCents(tipCents, weightEntries);

    FRIENDS.forEach((f) => {
      const p = byPerson[f.id];
      p.serviceCents = serviceMap[f.id] || 0;
      p.tipCents = tipMap[f.id] || 0;
      p.totalCents = p.subtotalCents + p.serviceCents + p.tipCents;
    });

    const grandTotalCents = tableSubtotalCents + serviceCents + tipCents;

    return {
      rounds: roundSummaries,
      byPerson,
      tableSubtotalCents,
      serviceCents,
      tipCents,
      grandTotalCents,
      totalItemUnits
    };
  }

  /**
   * Computes grouped Waiter View items combining individual + shared quantities
   * for either the latest round ("latest") or all rounds ("all").
   */
  function computeWaiterGroups(scope) {
    const targetRounds = scope === "latest" ? [getLatestRound()] : state.rounds;
    const totalsByItem = {};

    targetRounds.forEach((round) => {
      const roundTotals = {};

      FRIENDS.forEach((f) => {
        const bag = round.individualOrders[f.id] || {};
        Object.entries(bag).forEach(([itemId, qty]) => {
          if (!qty || qty <= 0) return;
          if (!totalsByItem[itemId]) totalsByItem[itemId] = { qty: 0, sharedQty: 0, perRound: [] };
          totalsByItem[itemId].qty += qty;
          roundTotals[itemId] = (roundTotals[itemId] || 0) + qty;
        });
      });

      round.sharedOrders.forEach((sh) => {
        if (!sh.qty || sh.qty <= 0 || !sh.participants || sh.participants.length === 0) return;
        if (!totalsByItem[sh.itemId]) totalsByItem[sh.itemId] = { qty: 0, sharedQty: 0, perRound: [] };
        totalsByItem[sh.itemId].qty += sh.qty;
        totalsByItem[sh.itemId].sharedQty += sh.qty;
        roundTotals[sh.itemId] = (roundTotals[sh.itemId] || 0) + sh.qty;
      });

      Object.entries(roundTotals).forEach(([itemId, qty]) => {
        if (qty > 0 && totalsByItem[itemId]) {
          totalsByItem[itemId].perRound.push({ roundNumber: round.number, qty });
        }
      });
    });

    const groups = [];
    WAITER_COURSE_ORDER.forEach((cat) => {
      const items = state.menu
        .filter((m) => m.category === cat && totalsByItem[m.id] && totalsByItem[m.id].qty > 0)
        .map((m) => ({
          item: m,
          qty: totalsByItem[m.id].qty,
          sharedQty: totalsByItem[m.id].sharedQty,
          perRound: totalsByItem[m.id].perRound
        }));
      if (items.length > 0) {
        groups.push({
          category: cat,
          totalQty: items.reduce((s, x) => s + x.qty, 0),
          items
        });
      }
    });

    return groups;
  }

  /* ------------------------------------------------------------------------
     4. DOM HELPERS & NAVIGATION
     ------------------------------------------------------------------------ */
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showToast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.hidden = true;
    }, 2400);
  }

  function navigateTo(screenName) {
    state.screen = screenName;
    const isLanding = screenName === "landing";

    if (screenName === "waiter") {
      const latest = getLatestRound();
      const newRoundHasItems = state.rounds.length > 1 && getRoundItemUnits(latest) > 0;
      state.waiterScope = newRoundHasItems ? "latest" : "all";
    }

    $("#topbar").hidden = isLanding;
    $("#bottom-nav").hidden = isLanding;

    $$(".screen").forEach((sec) => {
      sec.classList.toggle("is-active", sec.dataset.screen === screenName);
    });

    $$(".nav-item").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.nav === screenName);
    });

    renderCurrentScreen();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function renderCurrentScreen() {
    const bill = computeBill();
    switch (state.screen) {
      case "menu":
        renderExtractedMenu();
        break;
      case "share":
        renderShareScreen(bill);
        break;
      case "order":
        renderOrderScreen(bill);
        break;
      case "summary":
        renderSummaryScreen(bill);
        break;
      case "waiter":
        renderWaiterScreen(bill);
        break;
      case "settle":
        renderSettleScreen(bill);
        break;
      default:
        break;
    }
  }

  /* ------------------------------------------------------------------------
     5. SIMULATED MENU SCAN ANIMATION
     ------------------------------------------------------------------------ */
  function startMenuScan() {
    clearScanTimers();
    const overlay = $("#scan-overlay");
    const statusText = $("#scan-status-text");
    const progressBar = $("#scan-progress-bar");
    const rows = $$(".paper-row");

    rows.forEach((r) => r.classList.remove("is-scanned"));
    statusText.textContent = "Aligning menu page…";
    progressBar.style.width = "8%";
    overlay.hidden = false;

    const steps = [
      { at: 260,  pct: 24, msg: "Detecting dishes & euro prices…", rowsUpTo: 2 },
      { at: 620,  pct: 48, msg: "Reading Starters & Mains…", rowsUpTo: 5 },
      { at: 1020, pct: 72, msg: "Reading Sides, Drinks & Desserts…", rowsUpTo: 8 },
      { at: 1460, pct: 92, msg: "Grouping 18 items into 5 courses…", rowsUpTo: 10 },
      { at: 1850, pct: 100, msg: "18 items extracted!", rowsUpTo: 10 }
    ];

    steps.forEach((step) => {
      const t = setTimeout(() => {
        progressBar.style.width = `${step.pct}%`;
        statusText.textContent = step.msg;
        rows.forEach((r, idx) => {
          if (idx < step.rowsUpTo) r.classList.add("is-scanned");
        });
      }, step.at);
      scanTimers.push(t);
    });

    const finishTimer = setTimeout(() => {
      finishMenuScan();
    }, 2150);
    scanTimers.push(finishTimer);
  }

  function finishMenuScan() {
    clearScanTimers();
    $("#scan-overlay").hidden = true;
    navigateTo("menu");
    showToast("Scanned 18 items from The Copper Kettle");
  }

  function clearScanTimers() {
    scanTimers.forEach((t) => clearTimeout(t));
    scanTimers = [];
  }

  /* ------------------------------------------------------------------------
     6. RENDER STEP 1: EXTRACTED MENU (EDITABLE)
     ------------------------------------------------------------------------ */
  function renderExtractedMenu() {
    $("#menu-item-count").textContent = String(state.menu.length);
    const container = $("#extracted-menu-list");

    const html = CATEGORIES.map((cat) => {
      const items = state.menu.filter((m) => m.category === cat);
      if (items.length === 0) return "";

      const rowsHtml = items
        .map(
          (item) => `
          <div class="extracted-item-card" data-edit-item="${item.id}">
            <div class="extracted-item-info">
              <div class="extracted-item-name">${escapeHtml(item.name)}</div>
              <div class="extracted-item-desc">${escapeHtml(item.desc || "Tap to add notes or adjust price")}</div>
            </div>
            <div class="extracted-item-right">
              <span class="price-chip">${formatEuro(item.priceCents)}</span>
              <button class="edit-icon-btn" type="button" data-edit-item="${item.id}" aria-label="Edit ${escapeHtml(item.name)}">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 20h9"/>
                  <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z"/>
                </svg>
              </button>
            </div>
          </div>`
        )
        .join("");

      return `
        <div class="menu-category-block">
          <div class="menu-category-header">
            <h3 class="menu-category-title">${cat}</h3>
            <span class="menu-category-count">${items.length} ${items.length === 1 ? "item" : "items"}</span>
          </div>
          ${rowsHtml}
        </div>`;
    }).join("");

    container.innerHTML = html;
  }

  function openEditMenuItemSheet(itemId) {
    const existing = itemId ? getMenuItem(itemId) : null;
    const isNew = !existing;
    const item = existing || {
      id: null,
      category: "Mains",
      name: "",
      desc: "",
      priceCents: 1400
    };

    const catOptions = CATEGORIES.map(
      (c) => `<option value="${c}" ${c === item.category ? "selected" : ""}>${c}</option>`
    ).join("");

    openSheet(
      isNew ? "Add menu item" : "Edit scanned item",
      `
      <form id="edit-menu-form" class="sheet-body">
        <div class="field-group">
          <label class="field-label" for="edit-dish-name">Dish or drink name</label>
          <input class="field-input" id="edit-dish-name" type="text" required value="${escapeHtml(item.name)}" placeholder="e.g. Irish Coffee" />
        </div>
        <div class="field-row-2">
          <div class="field-group">
            <label class="field-label" for="edit-dish-price">Price (€)</label>
            <input class="field-input" id="edit-dish-price" type="number" step="0.10" min="0.50" max="500" required value="${(item.priceCents / 100).toFixed(2)}" inputmode="decimal" />
          </div>
          <div class="field-group">
            <label class="field-label" for="edit-dish-cat">Category</label>
            <select class="field-select" id="edit-dish-cat">${catOptions}</select>
          </div>
        </div>
        <div class="field-group">
          <label class="field-label" for="edit-dish-desc">Short description (optional)</label>
          <input class="field-input" id="edit-dish-desc" type="text" value="${escapeHtml(item.desc || "")}" placeholder="Optional menu note" />
        </div>
        <div class="sheet-actions">
          ${!isNew ? `<button class="btn btn-danger-ghost" type="button" id="btn-delete-menu-item">Remove</button>` : ""}
          <button class="btn btn-primary btn-grow" type="submit">${isNew ? "Add to menu" : "Save changes"}</button>
        </div>
      </form>
      `
    );

    $("#edit-menu-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const name = $("#edit-dish-name").value.trim();
      const priceVal = parseFloat($("#edit-dish-price").value);
      const category = $("#edit-dish-cat").value;
      const desc = $("#edit-dish-desc").value.trim();
      if (!name || isNaN(priceVal) || priceVal < 0) return;

      const priceCents = Math.round(priceVal * 100);
      if (isNew) {
        const newId = `m${state.nextMenuId++}`;
        state.menu.push({ id: newId, category, name, desc, priceCents });
        showToast(`Added "${name}" (${formatEuro(priceCents)})`);
      } else {
        existing.name = name;
        existing.priceCents = priceCents;
        existing.category = category;
        existing.desc = desc;
        showToast(`Updated "${name}" to ${formatEuro(priceCents)}`);
      }
      closeSheet();
      renderCurrentScreen();
    });

    const delBtn = $("#btn-delete-menu-item");
    if (delBtn && existing) {
      delBtn.addEventListener("click", () => {
        state.menu = state.menu.filter((m) => m.id !== existing.id);
        state.rounds.forEach((round) => {
          FRIENDS.forEach((f) => {
            delete round.individualOrders[f.id][existing.id];
          });
          round.sharedOrders = round.sharedOrders.filter((s) => s.itemId !== existing.id);
          round.waiterCheckedIds.delete(existing.id);
        });
        state.waiterAllCheckedIds.delete(existing.id);
        closeSheet();
        renderCurrentScreen();
        showToast(`Removed "${existing.name}" from menu`);
      });
    }
  }

  /* ------------------------------------------------------------------------
     7. RENDER STEP 2: SHARE WITH YOUR TABLE (QR + 8 FRIENDS)
     ------------------------------------------------------------------------ */
  function buildQrSvg() {
    // Deterministic 21x21 QR-like matrix with authentic finder patterns
    const size = 21;
    const grid = Array.from({ length: size }, () => Array(size).fill(0));

    function drawFinder(r0, c0) {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          const border = r === 0 || r === 6 || c === 0 || c === 6;
          const inner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          grid[r0 + r][c0 + c] = border || inner ? 1 : 0;
        }
      }
    }

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    // Timing lines
    for (let i = 8; i < size - 8; i++) {
      grid[6][i] = i % 2 === 0 ? 1 : 0;
      grid[i][6] = i % 2 === 0 ? 1 : 0;
    }

    // Deterministic data modules from seed
    let seed = 74913;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const inFinder =
          (r < 8 && c < 8) ||
          (r < 8 && c >= size - 8) ||
          (r >= size - 8 && c < 8);
        const inCenter = r >= 8 && r <= 12 && c >= 8 && c <= 12;
        if (inFinder || inCenter || r === 6 || c === 6) continue;
        seed = (seed * 1664525 + 1013904223) >>> 0;
        grid[r][c] = (seed >>> 28) % 2;
      }
    }

    const cell = 6;
    const pad = 6;
    const dim = size * cell + pad * 2;
    let rects = "";
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (grid[r][c]) {
          rects += `<rect x="${pad + c * cell}" y="${pad + r * cell}" width="${cell - 0.5}" height="${cell - 0.5}" rx="1.2" fill="#1b1410"/>`;
        }
      }
    }

    return `
      <svg viewBox="0 0 ${dim} ${dim}" width="150" height="150" xmlns="http://www.w3.org/2000/svg">
        <rect width="${dim}" height="${dim}" rx="10" fill="#f8f1e7"/>
        ${rects}
        <rect x="${dim / 2 - 15}" y="${dim / 2 - 15}" width="30" height="30" rx="8" fill="#1b1410"/>
        <text x="${dim / 2}" y="${dim / 2 + 5}" text-anchor="middle" fill="#f2a86b" font-family="Georgia, serif" font-weight="700" font-size="14">ST</text>
      </svg>
    `;
  }

  function renderShareScreen(bill) {
    const qrBox = $("#qr-container");
    if (!qrBox.innerHTML.trim()) {
      qrBox.innerHTML = buildQrSvg();
    }

    const grid = $("#share-friends-grid");
    grid.innerHTML = FRIENDS.map((f) => {
      const p = bill.byPerson[f.id];
      const statusText =
        p.itemCount > 0
          ? `${p.itemCount} ${p.itemCount === 1 ? "item" : "items"} · ${formatEuro(p.subtotalCents)}`
          : "Joined · browsing";

      return `
        <div class="friend-card ${f.isHost ? "is-host" : ""}">
          <div class="avatar" style="background:${f.color}">${f.initials}</div>
          <div class="friend-info">
            <div class="friend-name-row">
              <span class="friend-name">${f.name}</span>
              ${f.isHost ? `<span class="host-tag">Host · You</span>` : ""}
            </div>
            <div class="friend-status">
              <span class="live-dot" aria-hidden="true"></span>
              <span>${statusText}</span>
            </div>
          </div>
        </div>
      `;
    }).join("");
  }

  /* ------------------------------------------------------------------------
     8. RENDER STEP 3: ORDERING SCREEN (ROUND-AWARE)
     ------------------------------------------------------------------------ */
  function renderOrderScreen(bill) {
    const activeRound = getActiveRound();
    const latestRound = getLatestRound();
    const isLatestRound = activeRound.id === latestRound.id;
    const roundStats = computeRoundPersonStats(activeRound);
    const hasAnyOrder = bill.totalItemUnits > 0;

    // Header subtotal stat
    $("#order-round-stat-label").textContent =
      state.rounds.length > 1 ? `Round ${activeRound.number}` : "Round 1 subtotal";
    $("#order-table-subtotal").textContent = formatEuro(roundStats.roundSubtotalCents);

    const allRoundsSubEl = $("#order-all-rounds-total");
    if (state.rounds.length > 1) {
      allRoundsSubEl.textContent = `All rounds: ${formatEuro(bill.tableSubtotalCents)}`;
      allRoundsSubEl.hidden = false;
    } else {
      allRoundsSubEl.hidden = true;
    }

    // Round tabs + Start new round action
    $("#round-tabs").innerHTML = state.rounds
      .map((round) => {
        const summary = bill.rounds.find((rs) => rs.id === round.id);
        const units = summary ? summary.itemUnits : 0;
        const isActive = round.id === activeRound.id;
        const isCurrentLatest = round.id === latestRound.id;
        return `
          <button class="round-tab ${isActive ? "is-active" : ""}" type="button" role="tab" aria-selected="${isActive}" data-select-round="${round.id}">
            ${isCurrentLatest ? `<span class="round-tab-dot" aria-hidden="true"></span>` : ""}
            <span>Round ${round.number}</span>
            <span class="round-tab-count">${units}</span>
          </button>
        `;
      })
      .join("");

    const newRoundBtn = $("#btn-order-new-round");
    const newRoundLbl = $("#btn-order-new-round-label");
    newRoundBtn.hidden = !hasAnyOrder;
    if (hasAnyOrder) {
      const latestEmpty = getRoundItemUnits(latestRound) === 0;
      if (latestEmpty && !isLatestRound) {
        newRoundLbl.textContent = `Go to Round ${latestRound.number}`;
      } else {
        newRoundLbl.textContent = state.rounds.length === 1 ? "Start new round" : "New round";
      }
    }

    // 1. Person switcher chips (counts reflect active round)
    const chipsHtml = FRIENDS.map((f) => {
      const rp = roundStats.byPerson[f.id];
      const selected = f.id === state.activePersonId;
      return `
        <button class="person-chip ${selected ? "is-selected" : ""}" type="button" role="tab" aria-selected="${selected}" data-select-person="${f.id}">
          <span class="avatar avatar-sm" style="background:${f.color}">${f.initials}</span>
          <span class="person-chip-name">${f.name}${f.isHost ? " (You)" : ""}</span>
          <span class="person-chip-count">${rp.itemCount}</span>
        </button>
      `;
    }).join("");
    $("#person-chips").innerHTML = chipsHtml;

    // 2. Acting banner (clearly displays active round & allows quick jump to latest)
    const activeFriend = getFriend(state.activePersonId);
    const activeRoundPerson = roundStats.byPerson[activeFriend.id];
    const roundBadgeHtml = isLatestRound
      ? `<span class="acting-round-pill">Round ${activeRound.number}</span>`
      : `<span class="acting-round-pill is-earlier">Editing R${activeRound.number}</span>`;

    const rightHtml = !isLatestRound
      ? `
        <div class="acting-right">
          <span class="acting-subtotal">${formatEuro(activeRoundPerson.subtotalCents)}</span>
          <button class="acting-jump-btn" type="button" data-select-round="${latestRound.id}">R${latestRound.number} →</button>
        </div>`
      : `
        <div class="acting-right">
          <span class="acting-subtotal">${formatEuro(activeRoundPerson.subtotalCents)}${state.rounds.length > 1 ? " this round" : " so far"}</span>
        </div>`;

    $("#acting-banner").innerHTML = `
      <div class="acting-left">
        <span>Ordering as <strong>${activeFriend.name}${activeFriend.isHost ? " (Host)" : ""}</strong></span>
        ${roundBadgeHtml}
      </div>
      ${rightHtml}
    `;

    // 3. Category pills
    const cats = ["All", ...CATEGORIES];
    $("#order-category-pills").innerHTML = cats
      .map(
        (cat) => `
        <button class="cat-pill ${state.activeCategory === cat ? "is-active" : ""}" type="button" role="tab" aria-selected="${state.activeCategory === cat}" data-select-cat="${cat}">
          ${cat}
        </button>`
      )
      .join("");

    // 4. Menu items list (for active round)
    const visibleItems =
      state.activeCategory === "All"
        ? state.menu
        : state.menu.filter((m) => m.category === state.activeCategory);

    const activeBag = activeRound.individualOrders[state.activePersonId] || {};

    $("#order-menu-list").innerHTML = visibleItems
      .map((item) => {
        const activeQty = activeBag[item.id] || 0;

        // Who individually ordered this item in the active round
        const indivBadges = FRIENDS.filter((f) => (activeRound.individualOrders[f.id]?.[item.id] || 0) > 0)
          .map((f) => {
            const q = activeRound.individualOrders[f.id][item.id];
            return `
              <span class="mini-who-pill">
                <span class="avatar avatar-xs" style="background:${f.color}">${f.initials}</span>
                <span>${f.name}${q > 1 ? ` ×${q}` : ""}</span>
              </span>`;
          })
          .join("");

        // Shared orders of this item in the active round
        const sharedBadges = activeRound.sharedOrders
          .filter((s) => s.itemId === item.id && s.qty > 0 && s.participants.length > 0)
          .map((s) => {
            const eachCents = Math.round((item.priceCents * s.qty) / s.participants.length);
            return `
              <button class="mini-shared-pill" type="button" data-edit-shared="${s.id}" title="Edit shared split">
                <span>⑂ ${s.qty > 1 ? `${s.qty}× ` : ""}Shared by ${s.participants.length} · ${formatEuro(eachCents)} ea</span>
              </button>`;
          })
          .join("");

        const qtyControl =
          activeQty > 0
            ? `
              <div class="stepper" aria-label="Quantity for ${escapeHtml(item.name)}">
                <button class="stepper-btn" type="button" data-qty-delta="-1" data-item-id="${item.id}" aria-label="Decrease quantity">−</button>
                <span class="stepper-val">${activeQty}</span>
                <button class="stepper-btn" type="button" data-qty-delta="1" data-item-id="${item.id}" aria-label="Increase quantity">+</button>
              </div>`
            : `<button class="btn-add-dish" type="button" data-qty-delta="1" data-item-id="${item.id}">+ Add</button>`;

        return `
          <article class="order-item-card ${activeQty > 0 ? "has-active-qty" : ""}">
            <div class="order-item-top">
              <div>
                <div class="order-item-name">${escapeHtml(item.name)}</div>
                <div class="order-item-desc">${escapeHtml(item.desc || item.category)}</div>
              </div>
              <div class="order-item-price">${formatEuro(item.priceCents)}</div>
            </div>
            <div class="order-item-bottom">
              <div class="order-who-badges">
                ${indivBadges}
                ${sharedBadges}
              </div>
              <div class="order-actions">
                <button class="btn-share-dish" type="button" data-open-share-modal="${item.id}">
                  <span>⑂ Share</span>
                </button>
                ${qtyControl}
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    // 5. Shared items summary list at bottom of Order screen (active round)
    const activeShared = activeRound.sharedOrders.filter(
      (s) => getMenuItem(s.itemId) && s.qty > 0 && s.participants.length > 0
    );
    $("#shared-section-heading").textContent =
      state.rounds.length > 1
        ? `Shared plates & bottles · Round ${activeRound.number}`
        : "Shared plates & bottles";
    $("#shared-count-pill").textContent = `${activeShared.length} shared`;

    if (activeShared.length === 0) {
      $("#shared-items-list").innerHTML = `
        <div class="empty-state">No shared items in Round ${activeRound.number} yet. Tap <strong>⑂ Share</strong> on any bottle, starter or side to split it.</div>
      `;
    } else {
      $("#shared-items-list").innerHTML = activeShared
        .map((s) => {
          const item = getMenuItem(s.itemId);
          const totalCents = item.priceCents * s.qty;
          const names = s.participants.map((pid) => getFriend(pid).name).join(", ");
          const eachText = formatEuro(Math.round(totalCents / s.participants.length));
          return `
            <div class="shared-row-card">
              <div>
                <div class="shared-row-title">${s.qty} × ${escapeHtml(item.name)} · ${formatEuro(totalCents)}</div>
                <div class="shared-row-sub">Split ${s.participants.length} ways: ${escapeHtml(names)}</div>
              </div>
              <div class="shared-row-right">
                <span class="shared-each">${eachText} ea</span>
                <button class="btn btn-ghost btn-sm" type="button" data-edit-shared="${s.id}">Edit</button>
              </div>
            </div>
          `;
        })
        .join("");
    }
  }

  function adjustIndividualQty(itemId, delta) {
    const round = getActiveRound();
    const pid = state.activePersonId;
    if (!round.individualOrders[pid]) round.individualOrders[pid] = {};
    const current = round.individualOrders[pid][itemId] || 0;
    const next = Math.max(0, current + delta);
    if (next === 0) {
      delete round.individualOrders[pid][itemId];
    } else {
      round.individualOrders[pid][itemId] = next;
    }
    renderCurrentScreen();
  }

  function openShareItemSheet(itemId, existingSharedId) {
    const round = getActiveRound();
    const existing = existingSharedId
      ? round.sharedOrders.find((s) => s.id === existingSharedId)
      : null;
    const item = getMenuItem(existing ? existing.itemId : itemId);
    if (!item) return;

    let qty = existing ? existing.qty : 1;
    const picked = new Set(
      existing ? existing.participants : [state.activePersonId, ...FRIENDS.filter((f) => f.id !== state.activePersonId).slice(0, 3).map((f) => f.id)]
    );

    function renderSheetContent() {
      const count = picked.size;
      const totalCents = item.priceCents * qty;
      const perPerson = count > 0 ? formatEuro(Math.round(totalCents / count)) : "—";

      const gridHtml = FRIENDS.map((f) => {
        const isOn = picked.has(f.id);
        return `
          <button class="share-person-toggle ${isOn ? "is-picked" : ""}" type="button" data-toggle-sharer="${f.id}">
            <span class="avatar avatar-sm" style="background:${f.color}">${f.initials}</span>
            <span class="person-chip-name">${f.name}</span>
            <span class="share-person-check">${isOn ? "✓" : ""}</span>
          </button>`;
      }).join("");

      $("#sheet-body").innerHTML = `
        <div class="extracted-item-card" style="pointer-events:none">
          <div class="extracted-item-info">
            <div class="extracted-item-name">${escapeHtml(item.name)}</div>
            <div class="extracted-item-desc">${formatEuro(item.priceCents)} each · ${item.category} · Round ${round.number}</div>
          </div>
          <div class="stepper" style="pointer-events:auto">
            <button class="stepper-btn" type="button" id="share-qty-minus">−</button>
            <span class="stepper-val">${qty}</span>
            <button class="stepper-btn" type="button" id="share-qty-plus">+</button>
          </div>
        </div>

        <div class="quick-select-row">
          <span class="field-label">Split between (${count} selected)</span>
          <div>
            <button class="quick-link-btn" type="button" id="share-pick-all">Everyone (8)</button>
            <button class="quick-link-btn" type="button" id="share-pick-none">Clear</button>
          </div>
        </div>

        <div class="share-picker-grid">${gridHtml}</div>

        <div class="split-preview-box">
          <div>
            <div class="split-preview-label">${qty} × ${formatEuro(item.priceCents)} = ${formatEuro(totalCents)}</div>
            <div class="split-preview-label">${count > 0 ? `Divided evenly across ${count} ${count === 1 ? "person" : "people"}` : "Select at least 1 person"}</div>
          </div>
          <div class="split-preview-amount">${perPerson} ea</div>
        </div>

        <div class="sheet-actions">
          ${existing ? `<button class="btn btn-danger-ghost" type="button" id="btn-remove-shared">Remove</button>` : ""}
          <button class="btn btn-primary btn-grow" type="button" id="btn-save-shared" ${count === 0 ? "disabled style='opacity:0.45'" : ""}>
            ${existing ? "Update split" : `Add to Round ${round.number}`}
          </button>
        </div>
      `;

      $("#share-qty-minus").addEventListener("click", () => {
        qty = Math.max(1, qty - 1);
        renderSheetContent();
      });
      $("#share-qty-plus").addEventListener("click", () => {
        qty = Math.min(20, qty + 1);
        renderSheetContent();
      });
      $("#share-pick-all").addEventListener("click", () => {
        FRIENDS.forEach((f) => picked.add(f.id));
        renderSheetContent();
      });
      $("#share-pick-none").addEventListener("click", () => {
        picked.clear();
        renderSheetContent();
      });
      $$("[data-toggle-sharer]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.toggleSharer;
          if (picked.has(id)) picked.delete(id);
          else picked.add(id);
          renderSheetContent();
        });
      });

      const removeBtn = $("#btn-remove-shared");
      if (removeBtn && existing) {
        removeBtn.addEventListener("click", () => {
          round.sharedOrders = round.sharedOrders.filter((s) => s.id !== existing.id);
          closeSheet();
          renderCurrentScreen();
          showToast(`Removed shared ${item.name} from Round ${round.number}`);
        });
      }

      $("#btn-save-shared").addEventListener("click", () => {
        if (picked.size === 0) return;
        const orderedParticipants = FRIENDS.map((f) => f.id).filter((id) => picked.has(id));
        if (existing) {
          existing.qty = qty;
          existing.participants = orderedParticipants;
          showToast(`Updated shared split in Round ${round.number}`);
        } else {
          round.sharedOrders.push({
            id: `sh${state.nextSharedId++}`,
            itemId: item.id,
            qty,
            participants: orderedParticipants
          });
          showToast(`Shared ${qty} × ${item.name} in Round ${round.number}`);
        }
        closeSheet();
        renderCurrentScreen();
      });
    }

    openSheet(
      existing ? `Edit shared split · Round ${round.number}` : `Share in Round ${round.number}`,
      ""
    );
    renderSheetContent();
  }

  /* ------------------------------------------------------------------------
     9. RENDER STEP 4: LIVE SUMMARY (ALL ROUNDS + PER-ROUND BREAKDOWN)
     ------------------------------------------------------------------------ */
  function renderSummaryScreen(bill) {
    const latestRound = getLatestRound();
    const roundCountLabel =
      state.rounds.length > 1 ? ` · ${state.rounds.length} rounds` : "";

    $("#summary-grand-total").textContent = formatEuro(bill.grandTotalCents);
    $("#summary-total-items").textContent = `${bill.totalItemUnits} ${bill.totalItemUnits === 1 ? "item" : "items"}${roundCountLabel}`;
    $("#summary-subtotal").textContent = formatEuro(bill.tableSubtotalCents);
    $("#summary-service").textContent = formatEuro(bill.serviceCents);
    $("#summary-tip").textContent = formatEuro(bill.tipCents);
    $("#summary-tip-label").textContent =
      state.tipMode === "pct"
        ? state.tipPct > 0
          ? `Tip (${state.tipPct}%)`
          : "Tip (0%)"
        : "Tip (Custom)";

    // Per-round breakdown strip
    const summaryNewRoundBtn = $("#btn-summary-new-round");
    summaryNewRoundBtn.hidden = bill.totalItemUnits === 0;
    if (bill.totalItemUnits > 0) {
      summaryNewRoundBtn.textContent =
        getRoundItemUnits(latestRound) === 0
          ? `+ Add to Round ${latestRound.number}`
          : "+ Start new round";
    }

    $("#summary-rounds-heading").textContent =
      state.rounds.length > 1 ? `Rounds breakdown (${state.rounds.length})` : "Rounds breakdown";

    $("#summary-rounds-list").innerHTML = bill.rounds
      .map((r) => {
        const isLatest = r.id === latestRound.id;
        const subText =
          r.itemUnits > 0
            ? `${r.itemUnits} ${r.itemUnits === 1 ? "item" : "items"}${r.sharedCount > 0 ? ` · ${r.sharedCount} shared` : ""}`
            : "No items added yet";
        return `
          <button class="round-summary-card ${isLatest ? "is-latest" : ""}" type="button" data-goto-round="${r.id}">
            <div class="round-summary-left">
              <div class="round-summary-title-row">
                <span class="round-summary-title">Round ${r.number}</span>
                ${isLatest ? `<span class="round-current-tag">Latest</span>` : ""}
              </div>
              <div class="round-summary-sub">${subText}</div>
            </div>
            <div class="round-summary-right">
              <span class="round-summary-amount">${formatEuro(r.subtotalCents)}</span>
              <span class="round-summary-edit">Edit →</span>
            </div>
          </button>
        `;
      })
      .join("");

    // Sync service switch
    $("#toggle-service").setAttribute("aria-checked", String(state.serviceChargeEnabled));

    // Sync tip buttons
    $$(".tip-pill").forEach((btn) => {
      const mode = btn.dataset.tipMode;
      const val = btn.dataset.tipValue;
      const active =
        (state.tipMode === "custom" && mode === "custom") ||
        (state.tipMode === "pct" && mode === "pct" && Number(val) === state.tipPct);
      btn.classList.toggle("is-active", active);
    });

    const customRow = $("#custom-tip-row");
    customRow.hidden = state.tipMode !== "custom";
    if (document.activeElement !== $("#custom-tip-input")) {
      $("#custom-tip-input").value = (state.customTipCents / 100).toFixed(2).replace(/\.00$/, "");
    }

    // Per-person breakdown cards (accumulated across all rounds, with per-round receipt grouping)
    const listHtml = FRIENDS.map((f) => {
      const p = bill.byPerson[f.id];
      const isOpen = state.expandedSummaryIds.has(f.id);
      const nonEmptyRounds = p.byRound.filter((rb) => rb.lines.length > 0);

      const itemLinesHtml =
        nonEmptyRounds.length > 0
          ? nonEmptyRounds
              .map((rb) => {
                const linesMarkup = rb.lines
                  .map(
                    (line) => `
                    <div class="receipt-line">
                      <span>
                        ${escapeHtml(line.label)}
                        ${line.tag ? `<span class="receipt-line-tag">(${line.tag})</span>` : ""}
                      </span>
                      <span class="receipt-line-price">${formatEuro(line.cents)}</span>
                    </div>`
                  )
                  .join("");

                return `
                  <div class="receipt-round-header">
                    <span>Round ${rb.roundNumber}</span>
                    <span class="receipt-round-subtotal">${formatEuro(rb.subtotalCents)}</span>
                  </div>
                  ${linesMarkup}
                `;
              })
              .join("")
          : `<div class="receipt-line is-extra"><span>No items ordered yet</span><span>€0.00</span></div>`;

      const extrasHtml =
        p.subtotalCents > 0
          ? `
            <div class="receipt-divider"></div>
            <div class="receipt-line is-extra">
              <span>Food &amp; drink subtotal${state.rounds.length > 1 ? " (all rounds)" : ""}</span>
              <span class="receipt-line-price">${formatEuro(p.subtotalCents)}</span>
            </div>
            ${
              state.serviceChargeEnabled
                ? `<div class="receipt-line is-extra">
                    <span>Service charge (10%)</span>
                    <span class="receipt-line-price">${formatEuro(p.serviceCents)}</span>
                  </div>`
                : ""
            }
            ${
              bill.tipCents > 0
                ? `<div class="receipt-line is-extra">
                    <span>Tip share</span>
                    <span class="receipt-line-price">${formatEuro(p.tipCents)}</span>
                  </div>`
                : ""
            }
          `
          : "";

      const roundsNote =
        nonEmptyRounds.length > 1 ? ` · ${nonEmptyRounds.length} rounds` : "";

      return `
        <div class="person-summary-card ${isOpen ? "is-open" : ""}">
          <button class="person-summary-trigger" type="button" data-toggle-summary="${f.id}" aria-expanded="${isOpen}">
            <div class="person-summary-left">
              <span class="avatar" style="background:${f.color}">${f.initials}</span>
              <div class="person-summary-meta">
                <div class="person-summary-name">
                  <span>${f.name}</span>
                  ${f.isHost ? `<span class="host-tag">Host</span>` : ""}
                </div>
                <div class="person-summary-sub">
                  ${p.lines.length} ${p.lines.length === 1 ? "line" : "lines"}${roundsNote} · food ${formatEuro(p.subtotalCents)}
                </div>
              </div>
            </div>
            <div class="person-summary-right">
              <span class="person-total-amount">${formatEuro(p.totalCents)}</span>
              <svg class="chevron-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polyline points="6 9 12 15 18 9"/>
              </svg>
            </div>
          </button>
          <div class="person-receipt-body">
            <div class="receipt-lines">
              ${itemLinesHtml}
              ${extrasHtml}
            </div>
          </div>
        </div>
      `;
    }).join("");

    $("#person-summary-list").innerHTML = listHtml;
  }

  /* ------------------------------------------------------------------------
     10. RENDER STEP 5: WAITER VIEW (NEW ROUND ONLY vs EVERYTHING)
     ------------------------------------------------------------------------ */
  function renderWaiterScreen(bill) {
    const latestRound = getLatestRound();
    const isLatestScope = state.waiterScope === "latest";
    const groups = computeWaiterGroups(state.waiterScope);
    const totalQty = groups.reduce((acc, g) => acc + g.totalQty, 0);
    const activeCheckedSet = isLatestScope ? latestRound.waiterCheckedIds : state.waiterAllCheckedIds;

    // Update toggle buttons & badges
    const latestBtn = $("#btn-waiter-scope-latest");
    const allBtn = $("#btn-waiter-scope-all");
    latestBtn.classList.toggle("is-active", isLatestScope);
    latestBtn.setAttribute("aria-selected", String(isLatestScope));
    allBtn.classList.toggle("is-active", !isLatestScope);
    allBtn.setAttribute("aria-selected", String(!isLatestScope));

    $("#waiter-latest-badge").textContent = `R${latestRound.number}`;
    $("#waiter-all-badge").textContent =
      state.rounds.length > 1 ? `${state.rounds.length} rounds` : "All";

    if (isLatestScope) {
      $("#waiter-scope-caption").textContent =
        state.rounds.length > 1
          ? `Round ${latestRound.number} only — what to tell the waiter now`
          : "Round 1 only — ready to read to the waiter";
    } else {
      $("#waiter-scope-caption").textContent =
        state.rounds.length > 1
          ? `Everything — all ${state.rounds.length} rounds combined`
          : "Everything — full Table 7 order (Round 1)";
    }

    $("#waiter-total-qty").textContent = String(totalQty);
    $("#waiter-course-count").textContent = String(groups.length);

    // Show "Start new round · Order more" once an order exists
    const waiterNewRoundBtn = $("#btn-waiter-new-round");
    waiterNewRoundBtn.hidden = bill.totalItemUnits === 0;
    if (bill.totalItemUnits > 0) {
      waiterNewRoundBtn.querySelector("span").textContent =
        getRoundItemUnits(latestRound) === 0
          ? `+ Add items to Round ${latestRound.number}`
          : "+ Start new round · Order more";
    }

    const container = $("#waiter-grouped-list");
    if (groups.length === 0) {
      if (isLatestScope && bill.totalItemUnits > 0) {
        container.innerHTML = `
          <div class="empty-state">
            <div>No items in <strong>Round ${latestRound.number}</strong> yet.</div>
            <div class="waiter-empty-actions">
              <button class="btn btn-primary btn-sm" type="button" data-goto-round="${latestRound.id}">Add to Round ${latestRound.number}</button>
              <button class="btn btn-secondary btn-sm" type="button" data-waiter-scope="all">Show Everything</button>
            </div>
          </div>`;
      } else {
        container.innerHTML = `<div class="empty-state">Nothing ordered yet. Head back to Order to add dishes and drinks.</div>`;
      }
      return;
    }

    container.innerHTML = groups
      .map((g) => {
        const linesHtml = g.items
          .map(({ item, qty, sharedQty, perRound }) => {
            const checked = activeCheckedSet.has(item.id);
            const noteParts = [];

            if (!isLatestScope && state.rounds.length > 1 && perRound.length > 0) {
              noteParts.push(perRound.map((pr) => `R${pr.roundNumber}: ${pr.qty}`).join(" · "));
            }

            if (sharedQty > 0) {
              noteParts.push(
                sharedQty === qty ? "For the table (shared)" : `Includes ${sharedQty} for the table`
              );
            } else if (noteParts.length === 0 && item.desc) {
              noteParts.push(item.desc);
            }

            const note = noteParts.join(" · ");

            return `
              <button class="waiter-line ${checked ? "is-checked" : ""}" type="button" data-waiter-toggle="${item.id}">
                <span class="waiter-qty-badge">${qty}×</span>
                <div class="waiter-item-body">
                  <div class="waiter-item-name">${escapeHtml(item.name)}</div>
                  ${note ? `<div class="waiter-item-note">${escapeHtml(note)}</div>` : ""}
                </div>
                <span class="waiter-check" aria-hidden="true">✓</span>
              </button>
            `;
          })
          .join("");

        return `
          <section class="waiter-course-card">
            <div class="waiter-course-head">
              <h3 class="waiter-course-title">${g.category}</h3>
              <span class="waiter-course-qty">${g.totalQty} ${g.totalQty === 1 ? "item" : "items"}</span>
            </div>
            <div>${linesHtml}</div>
          </section>
        `;
      })
      .join("");
  }

  /* ------------------------------------------------------------------------
     11. RENDER STEP 6: SETTLE-UP VIEW (ACCUMULATED ACROSS ALL ROUNDS)
     ------------------------------------------------------------------------ */
  function renderSettleScreen(bill) {
    const payer = getFriend(state.payerId);
    const payerBill = bill.byPerson[payer.id];
    const others = FRIENDS.filter((f) => f.id !== payer.id);
    const toCollectCents = bill.grandTotalCents - payerBill.totalCents;

    // Payer select options
    const selectEl = $("#payer-select");
    selectEl.innerHTML = FRIENDS.map(
      (f) => `<option value="${f.id}" ${f.id === payer.id ? "selected" : ""}>${f.name}${f.isHost ? " (Host · You)" : ""}</option>`
    ).join("");

    $("#settle-rounds-eyebrow").textContent =
      state.rounds.length > 1
        ? `Paying the restaurant · All ${state.rounds.length} rounds`
        : "Paying the restaurant · Round 1";
    $("#payer-headline").textContent = `${payer.name} pays The Copper Kettle`;
    $("#settle-grand-total").textContent = formatEuro(bill.grandTotalCents);
    $("#payer-own-label").textContent = `${payer.name}’s own share`;
    $("#payer-own-share").textContent = formatEuro(payerBill.totalCents);
    $("#payer-to-collect").textContent = formatEuro(toCollectCents);
    $("#owes-section-heading").textContent = `What everyone owes ${payer.name}`;

    const settleNewRoundBtn = $("#btn-settle-new-round");
    const latestRound = getLatestRound();
    settleNewRoundBtn.querySelector("span").textContent =
      bill.totalItemUnits === 0
        ? "Back to Order"
        : getRoundItemUnits(latestRound) === 0
          ? `+ Add items to Round ${latestRound.number}`
          : "+ Start new round · Order more";

    // Progress stats
    const owingFriends = others.filter((f) => bill.byPerson[f.id].totalCents > 0);
    let requestedCount = 0;
    let requestedCents = 0;
    let paidCount = 0;

    owingFriends.forEach((f) => {
      const st = state.revolutStatus[f.id] || "none";
      if (st === "requested" || st === "paid") {
        requestedCount += 1;
        requestedCents += bill.byPerson[f.id].totalCents;
      }
      if (st === "paid") paidCount += 1;
    });

    const pct = toCollectCents > 0 ? Math.round((requestedCents / toCollectCents) * 100) : 0;
    $("#settle-progress-label").textContent =
      paidCount > 0
        ? `${requestedCount} of ${owingFriends.length} requested · ${paidCount} paid`
        : `${requestedCount} of ${owingFriends.length} requested`;
    $("#settle-progress-amount").textContent = `${formatEuro(requestedCents)} / ${formatEuro(toCollectCents)}`;
    $("#settle-progress-fill").style.width = `${pct}%`;

    // Settlement rows
    $("#settle-list").innerHTML = others
      .map((f) => {
        const owesCents = bill.byPerson[f.id].totalCents;
        const st = state.revolutStatus[f.id] || "none";

        let btnHtml = "";
        if (owesCents === 0) {
          btnHtml = `<span class="pill-count">€0.00 · All clear</span>`;
        } else if (st === "paid") {
          btnHtml = `
            <button class="btn-revolut is-paid" type="button" data-revolut-person="${f.id}">
              <span>✓ Paid</span>
            </button>`;
        } else if (st === "requested") {
          btnHtml = `
            <button class="btn-revolut is-requested" type="button" data-revolut-person="${f.id}">
              <span>Requested · Mark paid</span>
            </button>`;
        } else {
          btnHtml = `
            <button class="btn-revolut" type="button" data-revolut-person="${f.id}">
              <span class="revolut-r">R</span>
              <span>Request ${formatEuro(owesCents)}</span>
            </button>`;
        }

        return `
          <div class="settle-row ${st === "paid" ? "is-paid" : ""}">
            <div class="settle-person">
              <span class="avatar" style="background:${f.color}">${f.initials}</span>
              <div>
                <div class="settle-name">${f.name}</div>
                <div class="settle-owes">Owes ${payer.name} <strong>${formatEuro(owesCents)}</strong></div>
              </div>
            </div>
            ${btnHtml}
          </div>
        `;
      })
      .join("");
  }

  function handleRevolutAction(personId) {
    const bill = computeBill();
    const friend = getFriend(personId);
    const payer = getFriend(state.payerId);
    const amountCents = bill.byPerson[personId].totalCents;
    const current = state.revolutStatus[personId] || "none";

    if (current === "none") {
      // Open realistic fake Revolut request confirmation sheet
      openSheet(
        "Send Revolut request",
        `
        <div class="revolut-preview-card">
          <div class="revolut-preview-top">
            <span class="revolut-wordmark">Revolut</span>
            <span class="pill-count">Instant Request</span>
          </div>
          <div class="revolut-amount">${formatEuro(amountCents)}</div>
          <div class="revolut-meta">
            From <strong>${friend.name}</strong> (@${friend.name.toLowerCase()}dublin) → To <strong>${payer.name}</strong>
          </div>
          <div class="revolut-meta">
            Note: <em>The Copper Kettle · Table 7 · SplitTab</em>
          </div>
        </div>
        <div class="sheet-actions">
          <button class="btn btn-secondary" type="button" id="rev-cancel">Cancel</button>
          <button class="btn btn-primary btn-grow" type="button" id="rev-confirm">Send Revolut request</button>
        </div>
        `
      );

      $("#rev-cancel").addEventListener("click", closeSheet);
      $("#rev-confirm").addEventListener("click", () => {
        state.revolutStatus[personId] = "requested";
        closeSheet();
        renderCurrentScreen();
        showToast(`Revolut request sent to ${friend.name} (${formatEuro(amountCents)})`);
      });
    } else if (current === "requested") {
      state.revolutStatus[personId] = "paid";
      renderCurrentScreen();
      showToast(`Marked ${friend.name} as paid ✓`);
    } else {
      state.revolutStatus[personId] = "none";
      renderCurrentScreen();
      showToast(`Reset payment status for ${friend.name}`);
    }
  }

  /* ------------------------------------------------------------------------
     12. BOTTOM SHEET CONTROLLER
     ------------------------------------------------------------------------ */
  function openSheet(title, bodyHtml) {
    $("#sheet-title").textContent = title;
    $("#sheet-body").innerHTML = bodyHtml;
    $("#sheet-backdrop").hidden = false;
  }

  function closeSheet() {
    $("#sheet-backdrop").hidden = true;
    $("#sheet-body").innerHTML = "";
  }

  /* ------------------------------------------------------------------------
     13. EVENT BINDING
     ------------------------------------------------------------------------ */
  function bindEvents() {
    // Landing & topbar
    $("#btn-scan-menu").addEventListener("click", startMenuScan);
    $("#btn-rescan").addEventListener("click", startMenuScan);
    $("#btn-skip-scan").addEventListener("click", finishMenuScan);
    $("#btn-jump-demo").addEventListener("click", () => navigateTo("order"));
    $("#btn-go-landing").addEventListener("click", () => navigateTo("landing"));

    // Bottom nav
    $$(".nav-item").forEach((btn) => {
      btn.addEventListener("click", () => navigateTo(btn.dataset.nav));
    });

    // Contextual "Next / Go to" buttons
    document.addEventListener("click", (e) => {
      const gotoBtn = e.target.closest("[data-goto]");
      if (gotoBtn) {
        navigateTo(gotoBtn.dataset.goto);
        return;
      }

      // Step 1: Edit extracted menu item
      const editCard = e.target.closest("[data-edit-item]");
      if (editCard && state.screen === "menu") {
        openEditMenuItemSheet(editCard.dataset.editItem);
        return;
      }

      // Step 3: Select round tab (switch round without losing data)
      const roundTab = e.target.closest("[data-select-round]");
      if (roundTab) {
        state.activeRoundId = roundTab.dataset.selectRound;
        renderCurrentScreen();
        return;
      }

      // Jump directly to a specific round on the Order screen
      const gotoRoundBtn = e.target.closest("[data-goto-round]");
      if (gotoRoundBtn) {
        state.activeRoundId = gotoRoundBtn.dataset.gotoRound;
        navigateTo("order");
        return;
      }

      // Step 3: Select person chip
      const personChip = e.target.closest("[data-select-person]");
      if (personChip) {
        state.activePersonId = personChip.dataset.selectPerson;
        renderCurrentScreen();
        return;
      }

      // Step 3: Select category filter
      const catBtn = e.target.closest("[data-select-cat]");
      if (catBtn) {
        state.activeCategory = catBtn.dataset.selectCat;
        renderCurrentScreen();
        return;
      }

      // Step 3: Adjust individual qty
      const qtyBtn = e.target.closest("[data-qty-delta]");
      if (qtyBtn) {
        adjustIndividualQty(qtyBtn.dataset.itemId, Number(qtyBtn.dataset.qtyDelta));
        return;
      }

      // Step 3: Open Share modal (new)
      const shareBtn = e.target.closest("[data-open-share-modal]");
      if (shareBtn) {
        openShareItemSheet(shareBtn.dataset.openShareModal, null);
        return;
      }

      // Step 3: Edit existing shared item
      const editSharedBtn = e.target.closest("[data-edit-shared]");
      if (editSharedBtn) {
        openShareItemSheet(null, editSharedBtn.dataset.editShared);
        return;
      }

      // Step 4: Expand / collapse per-person summary receipt
      const summaryTrigger = e.target.closest("[data-toggle-summary]");
      if (summaryTrigger) {
        const pid = summaryTrigger.dataset.toggleSummary;
        if (state.expandedSummaryIds.has(pid)) state.expandedSummaryIds.delete(pid);
        else state.expandedSummaryIds.add(pid);
        renderCurrentScreen();
        return;
      }

      // Step 5: Toggle Waiter scope ("latest" vs "all")
      const waiterScopeBtn = e.target.closest("[data-waiter-scope]");
      if (waiterScopeBtn) {
        state.waiterScope = waiterScopeBtn.dataset.waiterScope;
        renderCurrentScreen();
        return;
      }

      // Step 5: Tick off waiter line (scoped per round or all-rounds view)
      const waiterLine = e.target.closest("[data-waiter-toggle]");
      if (waiterLine) {
        const iid = waiterLine.dataset.waiterToggle;
        const checkedSet =
          state.waiterScope === "latest"
            ? getLatestRound().waiterCheckedIds
            : state.waiterAllCheckedIds;
        if (checkedSet.has(iid)) checkedSet.delete(iid);
        else checkedSet.add(iid);
        renderCurrentScreen();
        return;
      }

      // Step 6: Revolut request per person
      const revBtn = e.target.closest("[data-revolut-person]");
      if (revBtn) {
        handleRevolutAction(revBtn.dataset.revolutPerson);
        return;
      }
    });

    // Start new round / Order more actions across screens
    $("#btn-order-new-round").addEventListener("click", () => startNewRound(false));
    $("#btn-summary-new-round").addEventListener("click", () => startNewRound(true));
    $("#btn-waiter-new-round").addEventListener("click", () => startNewRound(true));
    $("#btn-settle-new-round").addEventListener("click", () => startNewRound(true));

    // Step 1: Add custom menu item
    $("#btn-add-menu-item").addEventListener("click", () => openEditMenuItemSheet(null));

    // Step 2: Copy fake share link
    $("#btn-copy-link").addEventListener("click", () => {
      const url = $("#share-url-text").textContent.trim();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(`https://${url}`).catch(() => {});
      }
      const lbl = $("#copy-link-label");
      lbl.textContent = "Copied!";
      showToast(`Copied invite link: ${url}`);
      setTimeout(() => {
        lbl.textContent = "Copy";
      }, 1800);
    });

    // Step 4: Service charge toggle
    $("#toggle-service").addEventListener("click", () => {
      state.serviceChargeEnabled = !state.serviceChargeEnabled;
      renderCurrentScreen();
      showToast(state.serviceChargeEnabled ? "10% service charge added" : "Service charge removed");
    });

    // Step 4: Tip options
    $$(".tip-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.tipMode === "custom") {
          state.tipMode = "custom";
        } else {
          state.tipMode = "pct";
          state.tipPct = Number(btn.dataset.tipValue);
        }
        renderCurrentScreen();
      });
    });

    // Step 4: Custom tip input
    $("#custom-tip-input").addEventListener("input", (e) => {
      const val = parseFloat(e.target.value);
      state.customTipCents = isNaN(val) || val < 0 ? 0 : Math.round(val * 100);
      renderSummaryScreen(computeBill());
    });

    // Step 5: Reset waiter ticks (for active scope)
    $("#btn-reset-waiter-ticks").addEventListener("click", () => {
      if (state.waiterScope === "latest") {
        getLatestRound().waiterCheckedIds.clear();
      } else {
        state.waiterAllCheckedIds.clear();
      }
      renderCurrentScreen();
      showToast("Cleared waiter ticks");
    });

    // Step 6: Change payer
    $("#payer-select").addEventListener("change", (e) => {
      state.payerId = e.target.value;
      state.revolutStatus = {};
      renderCurrentScreen();
      showToast(`${getFriend(state.payerId).name} is now paying the restaurant`);
    });

    // Step 6: Request all via Revolut
    $("#btn-request-all").addEventListener("click", () => {
      const bill = computeBill();
      let sent = 0;
      FRIENDS.forEach((f) => {
        if (f.id === state.payerId) return;
        if (bill.byPerson[f.id].totalCents <= 0) return;
        if (!state.revolutStatus[f.id] || state.revolutStatus[f.id] === "none") {
          state.revolutStatus[f.id] = "requested";
          sent += 1;
        }
      });
      renderCurrentScreen();
      showToast(sent > 0 ? `Sent ${sent} Revolut payment requests!` : "All requests already sent");
    });

    // Modal close triggers
    $("#sheet-close").addEventListener("click", closeSheet);
    $("#sheet-backdrop").addEventListener("click", (e) => {
      if (e.target === $("#sheet-backdrop")) closeSheet();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !$("#sheet-backdrop").hidden) {
        closeSheet();
      }
    });
  }

  /* ------------------------------------------------------------------------
     14. INIT
     ------------------------------------------------------------------------ */
  function init() {
    bindEvents();
    navigateTo("landing");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
