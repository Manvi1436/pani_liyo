/* ═══════════════════════════════════════════════════════════
   HydroCoach — app.js
   Features: Reminders, Gamification, Progress, Success Rate,
             Weekly Report, Milestones, LocalStorage, Notifications
═══════════════════════════════════════════════════════════ */

const App = (() => {

  /* ─────────────────────────────────────────
     CONSTANTS & DATA POOLS
  ───────────────────────────────────────── */
  const STORAGE_KEY  = 'hydrocoach_v2';
  const POINTS_TABLE = { 250: 10, 350: 14, 500: 20, 750: 30, 1000: 40 };
  const DEFAULT_GOAL = 2500;
  const DEFAULT_INTERVAL = 50; // minutes

  const REMINDER_MESSAGES = [
    { emoji: '💧', title: "Time to Hydrate!", msg: "Your body is calling for water. A quick sip keeps the mind sharp! ✨" },
    { emoji: '🌊', title: "Ride the Wave!", msg: "Stay refreshed! Even mild dehydration can zap your energy by 20%. 🚀" },
    { emoji: '🍋', title: "Hydration Check!", msg: "Fun fact: Water boosts your metabolism by up to 30%! Let's go! 💪" },
    { emoji: '🌟', title: "Glow Up Reminder!", msg: "Drinking water is the cheapest skincare routine. Stay glowing! ✨" },
    { emoji: '🧠', title: "Brain Boost!",     msg: "Your brain is 75% water. Feed it! Focus and clarity await. 🎯" },
    { emoji: '⚡', title: "Energy Refuel!",   msg: "Feeling sluggish? Water is nature's energy drink. Sip up! ⚡" },
    { emoji: '🦋', title: "Stay Consistent!", msg: "Each sip is a step toward better health. You're doing great! 🦋" },
    { emoji: '🎯', title: "Stay on Track!",   msg: "You're building a winning habit. Champions hydrate! 🏆" },
    { emoji: '🌸', title: "Self-Care Alert!", msg: "Drinking water is an act of self-love. Love yourself today! 💙" },
    { emoji: '🚀', title: "Boost Mode!",      msg: "Fuel your productivity with the world's best drink — water! 🌊" },
  ];

  const CHALLENGES = [
    "Finish a glass before your next task!",
    "Drink 2 glasses in the next 30 min and earn 20 bonus pts!",
    "Stand up, stretch, then sip — triple win! 🏅",
    "Hydration speed-run: finish 500ml in 10 minutes!",
    "Name something you're grateful for, then drink a glass 💙",
    "Chug a glass and do 5 jumping jacks — you've got this!",
    "Drink a glass and share your streak with a friend!",
    "Match your current sip with 2 extra glasses today!",
  ];

  const MOTIVATION_BY_TIME = [
    { start: 5,  end: 9,  msgs: [
      "🌅 Good morning! Start your day with a refreshing glass of water to wake up your body!",
      "☀️ Rise and hydrate! Morning water flushes toxins and jumpstarts metabolism.",
      "🌤️ Morning champion! Drink a glass before breakfast for maximum benefits!",
    ]},
    { start: 9,  end: 12, msgs: [
      "💼 Mid-morning hustle! Water keeps your focus laser-sharp for all those tasks.",
      "🎯 Stay on track! A hydrated brain thinks 14% faster. Keep sipping!",
      "⚡ Work mode ON! Water is your secret productivity weapon.",
    ]},
    { start: 12, end: 14, msgs: [
      "🍽️ Lunchtime! Drink a glass before your meal — it aids digestion AND fills you up!",
      "🌞 Afternoon energy! Beat the post-lunch slump with a big glass of water.",
      "💧 Midday check-in! How's your intake going? Keep those glasses flowing!",
    ]},
    { start: 14, end: 17, msgs: [
      "🎯 Afternoon push! Water fights the 3 PM crash better than coffee.",
      "🌊 Ride the afternoon wave! Stay hydrated to power through the rest of your day.",
      "🧠 Brain food time! Your neurons love water — keep them happy!",
    ]},
    { start: 17, end: 20, msgs: [
      "🌆 Evening wind-down! Don't forget your water before dinner.",
      "🌟 Almost there for today! Check your progress and top up if needed.",
      "💪 Evening champion! You're close to your goal — don't stop now!",
    ]},
    { start: 20, end: 24, msgs: [
      "🌙 Evening sip! Light hydration before bed helps you wake up refreshed.",
      "🌛 Winding down! Finish strong with your final glasses for the day.",
      "💤 Nighttime hydration tip: small sips now prevent morning grogginess!",
    ]},
    { start: 0,  end: 5,  msgs: [
      "🌙 Late night hydrator! Stay refreshed even while burning the midnight oil.",
      "⭐ Night owl fuel! Water keeps your mind sharp in the quiet hours.",
    ]},
  ];

  const MILESTONES = [
    { pct: 25,  emoji: '✨', title: 'Great Start!',     msg: 'You hit 25%! Your body is already thanking you. Keep it up! 💧' },
    { pct: 50,  emoji: '🎉', title: 'Halfway There!',   msg: 'Amazing! You\'re at 50% of your goal. You\'re on fire! 🔥' },
    { pct: 75,  emoji: '🚀', title: 'Almost There!',    msg: 'Incredible! 75% done. The finish line is in sight! 👀' },
    { pct: 100, emoji: '🏆', title: 'Goal Achieved!',   msg: 'You crushed your daily hydration goal! You\'re a HydroChampion! 🏆💧' },
    { pct: 125, emoji: '🌊', title: 'Overachiever!',    msg: 'Beyond the goal! Your cells are doing a happy dance! 💃' },
  ];

  const BADGES_DEF = [
    { id: 'first_sip',   icon: '💧', name: 'First Sip',       desc: 'Log your first water intake',          condition: s => s.totalEntries >= 1 },
    { id: 'hydrated_50', icon: '✨', name: 'Half & Half',      desc: 'Reach 50% of daily goal',              condition: s => s.pct >= 50 },
    { id: 'goal_hit',    icon: '🏆', name: 'Goal Crusher',     desc: 'Hit 100% of your daily goal',          condition: s => s.pct >= 100 },
    { id: 'streak_3',    icon: '🔥', name: 'On Fire',          desc: '3-day streak',                         condition: s => s.streak >= 3 },
    { id: 'streak_7',    icon: '🌟', name: 'Week Warrior',     desc: '7-day streak',                         condition: s => s.streak >= 7 },
    { id: 'pts_100',     icon: '⭐', name: 'Point Collector',  desc: 'Earn 100 total points',                condition: s => s.points >= 100 },
    { id: 'pts_500',     icon: '💎', name: 'Diamond Sipper',   desc: 'Earn 500 total points',                condition: s => s.points >= 500 },
    { id: 'sunday',      icon: '☀️', name: 'Weekend Hero',     desc: 'Hit goal on a weekend day',            condition: s => s.pct >= 100 && [0,6].includes(new Date().getDay()) },
    { id: 'success_50',  icon: '📈', name: 'Consistent',       desc: '50%+ weekly success rate',             condition: s => s.weeklySuccessRate >= 50 },
    { id: 'success_100', icon: '🎯', name: 'Perfect Week',     desc: '100% weekly success rate',             condition: s => s.weeklySuccessRate >= 100 },
    { id: 'liter_plus',  icon: '🌊', name: 'Liter Legend',     desc: 'Log 1L+ in a single day',              condition: s => s.todayIntake >= 1000 },
    { id: 'overachiever',icon: '🚀', name: 'Overachiever',     desc: 'Exceed your daily goal by 25%',        condition: s => s.pct >= 125 },
  ];

  /* ─────────────────────────────────────────
     STATE
  ───────────────────────────────────────── */
  let state = {
    goal:            DEFAULT_GOAL,
    intervalMin:     DEFAULT_INTERVAL,
    todayIntake:     0,
    todayEntries:    [],  // [{ml, time, pts}]
    points:          0,
    streak:          0,
    lastActiveDate:  null,
    milestonesSeen:  [],  // pct values already celebrated today
    earnedBadges:    [],
    weekHistory:     {},  // { 'YYYY-MM-DD': { intake, goal } }
    notifEnabled:    false,
    snoozeUntil:     null,
    reminderMinBase: DEFAULT_INTERVAL,
  };

  let reminderTimer   = null;
  let countdownTimer  = null;
  let nextReminderAt  = null;
  let currentGoalPreset = 2500;

  /* ─────────────────────────────────────────
     PERSISTENCE
  ───────────────────────────────────────── */
  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function load() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    try {
      const saved = JSON.parse(raw);
      // Merge saved into state (in case new fields added)
      Object.assign(state, saved);
    } catch(e) { console.warn('HydroCoach: failed to load state', e); }
  }

  /* ─────────────────────────────────────────
     DATE HELPERS
  ───────────────────────────────────────── */
  function todayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  }

  function checkDayReset() {
    const today = todayStr();
    if (state.lastActiveDate && state.lastActiveDate !== today) {
      // Save yesterday to history
      state.weekHistory[state.lastActiveDate] = {
        intake: state.todayIntake,
        goal:   state.goal,
      };
      // Prune history to last 7 days
      const keys = Object.keys(state.weekHistory).sort().slice(-7);
      const pruned = {};
      keys.forEach(k => pruned[k] = state.weekHistory[k]);
      state.weekHistory = pruned;

      // Streak logic
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth()+1).padStart(2,'0')}-${String(yesterday.getDate()).padStart(2,'0')}`;
      const yesterdayGoalHit = state.weekHistory[yStr] && state.weekHistory[yStr].intake >= state.weekHistory[yStr].goal;
      if (yesterdayGoalHit) {
        state.streak++;
      } else if (state.lastActiveDate !== yStr) {
        state.streak = 0;
      }

      // Reset today
      state.todayIntake    = 0;
      state.todayEntries   = [];
      state.milestonesSeen = [];
    }
    state.lastActiveDate = today;
    save();
  }

  /* ─────────────────────────────────────────
     COMPUTED PROPS
  ───────────────────────────────────────── */
  function getPct() {
    return Math.round((state.todayIntake / state.goal) * 100);
  }

  function getTotalEntries() {
    return state.todayEntries.length;
  }

  /** Weekly success rate: % of days in history (+ today) where intake >= goal */
  function getWeeklySuccessRate() {
    const allDays = { ...state.weekHistory };
    allDays[todayStr()] = { intake: state.todayIntake, goal: state.goal };
    const entries = Object.values(allDays);
    if (entries.length === 0) return 0;
    const succeeded = entries.filter(d => d.intake >= d.goal).length;
    return Math.round((succeeded / entries.length) * 100);
  }

  function buildConditionState() {
    return {
      pct:               getPct(),
      streak:            state.streak,
      points:            state.points,
      totalEntries:      getTotalEntries(),
      todayIntake:       state.todayIntake,
      weeklySuccessRate: getWeeklySuccessRate(),
    };
  }

  /* ─────────────────────────────────────────
     UI — CLOCK
  ───────────────────────────────────────── */
  function startClock() {
    function tick() {
      const now = new Date();
      const h = String(now.getHours()).padStart(2,'0');
      const m = String(now.getMinutes()).padStart(2,'0');
      const el = document.getElementById('header-time');
      if (el) el.textContent = `${h}:${m}`;
    }
    tick();
    setInterval(tick, 30000);
  }

  /* ─────────────────────────────────────────
     UI — MOTIVATION
  ───────────────────────────────────────── */
  function updateMotivation() {
    const hour = new Date().getHours();
    const bucket = MOTIVATION_BY_TIME.find(b => hour >= b.start && hour < b.end)
                   || MOTIVATION_BY_TIME[MOTIVATION_BY_TIME.length - 1];
    const msgs = bucket.msgs;
    const msg  = msgs[Math.floor(Math.random() * msgs.length)];
    const el   = document.getElementById('motivation-text');
    if (el) {
      el.style.opacity = '0';
      setTimeout(() => {
        el.textContent  = msg;
        el.style.opacity = '1';
        el.style.transition = 'opacity 0.5s ease';
      }, 300);
    }
  }

  /* ─────────────────────────────────────────
     UI — PROGRESS RENDER
  ───────────────────────────────────────── */
  function renderProgress() {
    const pct  = getPct();
    const pctC = Math.min(pct, 100);

    // Progress bar
    const fill = document.getElementById('progress-bar-fill');
    if (fill) fill.style.width = pctC + '%';

    const wrap = document.getElementById('progress-bar-wrap');
    if (wrap) wrap.setAttribute('aria-valuenow', pctC);

    // Drop visual
    const dropFill = document.getElementById('drop-fill');
    if (dropFill) dropFill.style.height = pctC + '%';
    const dropPct  = document.getElementById('drop-pct');
    if (dropPct) dropPct.textContent = pctC + '%';

    // Labels
    const intakeEl = document.getElementById('intake-display');
    const goalEl   = document.getElementById('goal-display');
    if (intakeEl) intakeEl.textContent = state.todayIntake + ' ml';
    if (goalEl)   goalEl.textContent   = state.goal + ' ml';

    // Pct label
    const pctLabel = document.getElementById('progress-pct-label');
    if (pctLabel) {
      if      (pct === 0)   pctLabel.textContent = `0% — Start your first sip! 💧`;
      else if (pct < 25)    pctLabel.textContent = `${pct}% — Just getting started! 🌱`;
      else if (pct < 50)    pctLabel.textContent = `${pct}% — Good progress! Keep it flowing! 💪`;
      else if (pct < 75)    pctLabel.textContent = `${pct}% — Halfway! You're crushing it! 🔥`;
      else if (pct < 100)   pctLabel.textContent = `${pct}% — Almost there! Final stretch! 🚀`;
      else if (pct === 100) pctLabel.textContent = `100% — GOAL HIT! You're a Champion! 🏆`;
      else                  pctLabel.textContent = `${pct}% — Overachiever mode! 🌊`;
    }

    // Progress bar color shift
    if (fill) {
      if (pct >= 100) {
        fill.style.background = 'linear-gradient(90deg, #4ade80, #22d3ee, #818cf8)';
        fill.style.boxShadow  = '0 0 24px rgba(74,222,128,0.6)';
      } else {
        fill.style.background = 'linear-gradient(90deg, #06b6d4, #2dd4bf, #38bdf8)';
        fill.style.boxShadow  = '0 0 20px rgba(6,182,212,0.5)';
      }
    }
  }

  /* ─────────────────────────────────────────
     UI — STATS (streak, points)
  ───────────────────────────────────────── */
  function renderStats() {
    const sc = document.getElementById('streak-count');
    const pc = document.getElementById('points-count');
    if (sc) sc.textContent = state.streak;
    if (pc) pc.textContent = state.points;
  }

  /* ─────────────────────────────────────────
     UI — SUMMARY (incl. success rate)
  ───────────────────────────────────────── */
  function renderSummary() {
    const remaining   = Math.max(0, state.goal - state.todayIntake);
    const glasses     = (state.todayIntake / 250).toFixed(1);
    const todayPts    = state.todayEntries.reduce((a, e) => a + e.pts, 0);
    const successRate = getWeeklySuccessRate();

    setEl('sum-total',     state.todayIntake + ' ml');
    setEl('sum-glasses',   glasses);
    setEl('sum-remaining', remaining + ' ml');
    setEl('sum-points',    todayPts + ' pts');

    // Update success rate card (we inject it dynamically)
    let srCard = document.getElementById('sum-success-rate');
    if (!srCard) {
      const grid = document.querySelector('.summary-grid');
      if (grid) {
        const card = document.createElement('div');
        card.className = 'summary-card';
        card.id = 'sum-success-rate-card';
        card.innerHTML = `
          <div class="summary-card-icon">📈</div>
          <div class="summary-card-value" id="sum-success-rate">${successRate}%</div>
          <div class="summary-card-label">Success Rate</div>
        `;
        grid.appendChild(card);
      }
    } else {
      srCard.textContent = successRate + '%';
    }
  }

  function setEl(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  /* ─────────────────────────────────────────
     UI — TIMELINE LOG
  ───────────────────────────────────────── */
  function renderTimeline() {
    const container = document.getElementById('log-timeline');
    if (!container) return;
    if (state.todayEntries.length === 0) {
      container.innerHTML = `<div class="empty-log">No water logged yet today.<br>Start sipping! 💧</div>`;
      return;
    }
    container.innerHTML = '';
    const icons = { 250:'🥤', 350:'🧋', 500:'🍶', 750:'🫙', 1000:'🧴' };
    const sorted = [...state.todayEntries].reverse();
    sorted.forEach(entry => {
      const icon = icons[entry.ml] || '💧';
      const item = document.createElement('div');
      item.className = 'timeline-item';
      item.innerHTML = `
        <span class="timeline-icon">${icon}</span>
        <div class="timeline-info">
          <div class="timeline-amount">+${entry.ml} ml</div>
          <div class="timeline-time">${entry.time}</div>
        </div>
        <div class="timeline-points">+${entry.pts} pts ⭐</div>
      `;
      container.appendChild(item);
    });
  }

  /* ─────────────────────────────────────────
     UI — BADGES
  ───────────────────────────────────────── */
  function renderBadges() {
    const grid = document.getElementById('badges-grid');
    if (!grid) return;
    const condState = buildConditionState();
    // Check for newly earned badges
    BADGES_DEF.forEach(b => {
      if (!state.earnedBadges.includes(b.id) && b.condition(condState)) {
        state.earnedBadges.push(b.id);
        showToast(`🏅 Badge unlocked: ${b.icon} ${b.name}!`);
      }
    });
    grid.innerHTML = '';
    BADGES_DEF.forEach(b => {
      const earned = state.earnedBadges.includes(b.id);
      const item = document.createElement('div');
      item.className = 'badge-item ' + (earned ? 'earned' : 'locked');
      item.title = b.desc + (earned ? ' ✅' : ' — not yet earned');
      item.innerHTML = `
        <span class="badge-icon">${b.icon}</span>
        <div>
          <div class="badge-name">${b.name}</div>
          <div class="badge-desc">${b.desc}</div>
        </div>
      `;
      grid.appendChild(item);
    });
    save();
  }

  /* ─────────────────────────────────────────
     TOAST
  ───────────────────────────────────────── */
  function showToast(msg) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = msg;
    container.appendChild(toast);
    setTimeout(() => {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 3700);
  }

  /* ─────────────────────────────────────────
     PULSE RING EFFECT
  ───────────────────────────────────────── */
  function spawnPulse(x, y) {
    const ring = document.createElement('div');
    ring.className = 'pulse-ring';
    ring.style.left = x + 'px';
    ring.style.top  = y + 'px';
    document.body.appendChild(ring);
    setTimeout(() => { if (ring.parentNode) ring.parentNode.removeChild(ring); }, 700);
  }

  /* ─────────────────────────────────────────
     MILESTONES
  ───────────────────────────────────────── */
  function checkMilestones() {
    const pct = getPct();
    MILESTONES.forEach(m => {
      if (pct >= m.pct && !state.milestonesSeen.includes(m.pct)) {
        state.milestonesSeen.push(m.pct);
        showCelebrate(m.emoji, m.title, m.msg);
        save();
      }
    });
  }

  /* ─────────────────────────────────────────
     CELEBRATE OVERLAY
  ───────────────────────────────────────── */
  function showCelebrate(emoji, title, msg) {
    setEl('celebrate-emoji', emoji);
    setEl('celebrate-title', title);
    setEl('celebrate-msg',   msg);
    document.getElementById('celebrate-overlay').classList.remove('hidden');
    spawnConfetti();
  }

  function closeCelebrate() {
    document.getElementById('celebrate-overlay').classList.add('hidden');
  }

  function spawnConfetti() {
    const container = document.getElementById('confetti-container');
    if (!container) return;
    container.innerHTML = '';
    const colors = ['#06b6d4','#2dd4bf','#fbbf24','#f472b6','#4ade80','#818cf8','#fb923c'];
    for (let i = 0; i < 40; i++) {
      const piece = document.createElement('div');
      piece.className = 'confetti-piece';
      piece.style.left     = Math.random() * 100 + '%';
      piece.style.top      = '-20px';
      piece.style.background = colors[Math.floor(Math.random() * colors.length)];
      piece.style.animationDuration  = (0.8 + Math.random() * 1.5) + 's';
      piece.style.animationDelay     = (Math.random() * 0.5) + 's';
      piece.style.width  = (6 + Math.random() * 8) + 'px';
      piece.style.height = (6 + Math.random() * 8) + 'px';
      piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
      container.appendChild(piece);
    }
  }

  /* ─────────────────────────────────────────
     LOG WATER
  ───────────────────────────────────────── */
  function logWater(ml, fromBtn) {
    const pts = POINTS_TABLE[ml] || Math.round(ml / 12.5);
    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-US', { hour:'2-digit', minute:'2-digit' });

    state.todayIntake += ml;
    state.points      += pts;
    state.todayEntries.push({ ml, pts, time: timeStr });

    // Pulse ring
    if (fromBtn) {
      const rect = fromBtn.getBoundingClientRect();
      const cx   = rect.left + rect.width / 2;
      const cy   = rect.top + rect.height / 2;
      spawnPulse(cx, cy);
      fromBtn.classList.add('clicked');
      setTimeout(() => fromBtn.classList.remove('clicked'), 500);
    }

    showToast(`💧 +${ml} ml logged! +${pts} pts ⭐`);
    sendBrowserNotif(`💧 +${ml} ml logged! Total: ${state.todayIntake} ml`);

    renderAll();
    checkMilestones();
    save();
  }

  function logCustom() {
    const input = document.getElementById('custom-log-input');
    const ml    = parseInt(input.value);
    if (!ml || ml < 50 || ml > 5000) {
      showToast('⚠️ Enter a valid amount between 50–5000 ml');
      return;
    }
    logWater(ml, null);
    input.value = '';
  }

  function logFromReminder() {
    closeReminder();
    logWater(250, null);
  }

  /* ─────────────────────────────────────────
     UNDO LAST
  ───────────────────────────────────────── */
  function undoLast() {
    if (state.todayEntries.length === 0) {
      showToast('Nothing to undo!');
      return;
    }
    const last = state.todayEntries.pop();
    state.todayIntake = Math.max(0, state.todayIntake - last.ml);
    state.points      = Math.max(0, state.points - last.pts);
    showToast(`↩ Removed ${last.ml} ml. -${last.pts} pts.`);
    renderAll();
    save();
  }

  /* ─────────────────────────────────────────
     RESET DAY
  ───────────────────────────────────────── */
  function resetDay() {
    if (!confirm('Reset today\'s data? This can\'t be undone.')) return;
    state.todayIntake    = 0;
    state.todayEntries   = [];
    state.milestonesSeen = [];
    renderAll();
    showToast('🔄 Today\'s data reset!');
    save();
  }

  /* ─────────────────────────────────────────
     REMINDER SYSTEM
  ───────────────────────────────────────── */
  function scheduleReminder(minutes) {
    if (reminderTimer) clearTimeout(reminderTimer);
    nextReminderAt = Date.now() + minutes * 60 * 1000;
    reminderTimer  = setTimeout(triggerReminder, minutes * 60 * 1000);
  }

  function triggerReminder() {
    // Don't show if snoozed
    if (state.snoozeUntil && Date.now() < state.snoozeUntil) {
      const remaining = (state.snoozeUntil - Date.now()) / 60000;
      scheduleReminder(Math.ceil(remaining));
      return;
    }

    const pick  = REMINDER_MESSAGES[Math.floor(Math.random() * REMINDER_MESSAGES.length)];
    const chal  = CHALLENGES[Math.floor(Math.random() * CHALLENGES.length)];
    const pct   = getPct();

    // Tweak message based on progress
    let msg = pick.msg;
    if (pct === 0)      msg = "You haven't had any water yet today! Time to start! 💧";
    else if (pct >= 100) msg = "You've hit your goal! Great job — one more glass won't hurt! 🏆";

    setEl('reminder-emoji',          pick.emoji);
    setEl('reminder-title',          pick.title);
    setEl('reminder-msg',            msg);
    setEl('reminder-challenge-text', chal);

    document.getElementById('reminder-overlay').classList.remove('hidden');
    sendBrowserNotif(`${pick.emoji} ${pick.title}\n${msg}`);

    // Adaptive next interval: if below 50%, slightly shorter interval
    const nextInterval = pct < 50
      ? Math.max(30, state.intervalMin - 10)
      : state.intervalMin;
    scheduleReminder(nextInterval);
  }

  function triggerReminderNow() {
    triggerReminder();
  }

  function closeReminder() {
    document.getElementById('reminder-overlay').classList.add('hidden');
    // Reschedule from now
    scheduleReminder(state.intervalMin);
  }

  function snoozeReminder() {
    state.snoozeUntil = Date.now() + 15 * 60 * 1000;
    closeReminder();
    showToast('😴 Snoozed for 15 minutes! I\'ll remind you again soon.');
    scheduleReminder(15);
  }

  /* ─────────────────────────────────────────
     COUNTDOWN DISPLAY
  ───────────────────────────────────────── */
  function startCountdown() {
    if (countdownTimer) clearInterval(countdownTimer);
    countdownTimer = setInterval(() => {
      if (!nextReminderAt) return;
      const remaining = nextReminderAt - Date.now();
      if (remaining <= 0) {
        setEl('countdown-text', 'Reminder triggered!');
        return;
      }
      const m = String(Math.floor(remaining / 60000)).padStart(2,'0');
      const s = String(Math.floor((remaining % 60000) / 1000)).padStart(2,'0');
      setEl('countdown-text', `Next reminder in: ${m}:${s}`);
    }, 1000);
  }

  /* ─────────────────────────────────────────
     NOTIFICATIONS
  ───────────────────────────────────────── */
  function requestNotifications() {
    if (!('Notification' in window)) {
      showToast('⚠️ Your browser doesn\'t support notifications.');
      return;
    }
    Notification.requestPermission().then(perm => {
      state.notifEnabled = perm === 'granted';
      save();
      showToast(perm === 'granted'
        ? '🔔 Notifications enabled! I\'ll ping you to hydrate!'
        : '🔕 Notifications denied. Enable them in browser settings.');
    });
  }

  function sendBrowserNotif(msg) {
    if (state.notifEnabled && 'Notification' in window && Notification.permission === 'granted') {
      new Notification('HydroCoach 💧', { body: msg, icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><text y="52" font-size="52">💧</text></svg>' });
    }
  }

  /* ─────────────────────────────────────────
     GOAL MODAL
  ───────────────────────────────────────── */
  function openGoalModal() {
    document.getElementById('custom-goal-input').value      = state.goal;
    document.getElementById('reminder-interval-input').value = state.intervalMin;
    highlightPreset(state.goal);
    document.getElementById('goal-modal').classList.remove('hidden');
  }

  function closeGoalModal() {
    document.getElementById('goal-modal').classList.add('hidden');
  }

  function setGoalPreset(ml) {
    currentGoalPreset = ml;
    document.getElementById('custom-goal-input').value = ml;
    highlightPreset(ml);
  }

  function highlightPreset(ml) {
    document.querySelectorAll('.preset-btn').forEach(btn => {
      btn.classList.toggle('active', btn.textContent.trim() === ml/1000 + ' L' || btn.textContent.trim() === (ml/1000).toFixed(1) + ' L');
    });
    // map: 1500→1.5L, 2000→2L, 2500→2.5L, 3000→3L, 3500→3.5L
    const labels  = { 1500:'1.5 L', 2000:'2 L', 2500:'2.5 L', 3000:'3 L', 3500:'3.5 L' };
    const target  = labels[ml];
    document.querySelectorAll('.preset-btn').forEach(btn => {
      btn.classList.toggle('active', btn.textContent.trim() === target);
    });
  }

  function saveGoal() {
    const customInput = parseInt(document.getElementById('custom-goal-input').value);
    const intervalInput = parseInt(document.getElementById('reminder-interval-input').value);
    if (!customInput || customInput < 500 || customInput > 6000) {
      showToast('⚠️ Goal must be between 500 and 6000 ml');
      return;
    }
    if (!intervalInput || intervalInput < 15 || intervalInput > 120) {
      showToast('⚠️ Interval must be between 15 and 120 minutes');
      return;
    }
    state.goal        = customInput;
    state.intervalMin = intervalInput;
    save();
    closeGoalModal();
    showToast(`🎯 Goal set to ${customInput} ml! Reminder every ${intervalInput} min.`);
    scheduleReminder(state.intervalMin);
    renderAll();
  }

  /* ─────────────────────────────────────────
     WEEKLY REPORT
  ───────────────────────────────────────── */
  function openWeekly() {
    renderWeeklyReport();
    document.getElementById('weekly-panel').classList.remove('hidden');
  }

  function closeWeekly() {
    document.getElementById('weekly-panel').classList.add('hidden');
  }

  function renderWeeklyReport() {
    const chartEl = document.getElementById('weekly-chart');
    const statsEl = document.getElementById('weekly-stats');
    if (!chartEl || !statsEl) return;

    // Build last 7 days data
    const days   = [];
    const labels = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    for (let i = 6; i >= 0; i--) {
      const d  = new Date();
      d.setDate(d.getDate() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
      const isToday = key === todayStr();
      const histEntry = state.weekHistory[key] || null;
      const intake = isToday
        ? state.todayIntake
        : (histEntry ? histEntry.intake : 0);
      const goal   = isToday
        ? state.goal
        : (histEntry ? histEntry.goal : state.goal);
      days.push({
        label: labels[d.getDay()],
        isToday,
        intake,
        goal,
        pct: Math.min(100, Math.round((intake / goal) * 100)),
        hit: intake >= goal,
      });
    }

    // Bar chart
    chartEl.innerHTML = '';
    days.forEach(d => {
      const heightPct  = d.pct;
      const barColor   = d.hit
        ? 'linear-gradient(to top, #4ade80, #22d3ee)'
        : d.isToday
          ? 'linear-gradient(to top, #06b6d4, #2dd4bf)'
          : 'linear-gradient(to top, #1a7fc1, #0f3460)';
      const wrap = document.createElement('div');
      wrap.className = 'week-bar-wrap';
      wrap.innerHTML = `
        <div class="week-bar-bg">
          <div class="week-bar-fill" style="height:${heightPct}%;background:${barColor};" title="${d.intake} ml / ${d.goal} ml"></div>
        </div>
        <div class="week-bar-label">${d.label}${d.isToday ? ' ●' : ''}</div>
        <div class="week-bar-pct">${d.pct}%</div>
      `;
      chartEl.appendChild(wrap);
    });

    // Stats
    const totalIntake    = days.reduce((a,d) => a + d.intake, 0);
    const daysHit        = days.filter(d => d.hit).length;
    const daysWithData   = days.filter(d => d.intake > 0).length;
    const avgDaily       = daysWithData > 0 ? Math.round(totalIntake / daysWithData) : 0;
    const successRate    = getWeeklySuccessRate();
    const bestDay        = days.reduce((best, d) => d.intake > best.intake ? d : best, days[0]);
    const currentStreak  = state.streak;

    statsEl.innerHTML = `
      <div class="weekly-stat-item">
        <div class="weekly-stat-value">${successRate}%</div>
        <div class="weekly-stat-label">📈 Success Rate</div>
      </div>
      <div class="weekly-stat-item">
        <div class="weekly-stat-value">${daysHit}/7</div>
        <div class="weekly-stat-label">🎯 Goals Hit</div>
      </div>
      <div class="weekly-stat-item">
        <div class="weekly-stat-value">${avgDaily} ml</div>
        <div class="weekly-stat-label">💧 Avg Daily</div>
      </div>
      <div class="weekly-stat-item">
        <div class="weekly-stat-value">${currentStreak} 🔥</div>
        <div class="weekly-stat-label">Current Streak</div>
      </div>
      <div class="weekly-stat-item">
        <div class="weekly-stat-value">${bestDay.label}</div>
        <div class="weekly-stat-label">⭐ Best Day</div>
      </div>
      <div class="weekly-stat-item">
        <div class="weekly-stat-value">${(totalIntake / 1000).toFixed(1)}L</div>
        <div class="weekly-stat-label">🌊 Total Week</div>
      </div>
    `;
  }

  /* ─────────────────────────────────────────
     RENDER ALL
  ───────────────────────────────────────── */
  function renderAll() {
    renderProgress();
    renderStats();
    renderSummary();
    renderTimeline();
    renderBadges();
    updateMotivation();
  }

  /* ─────────────────────────────────────────
     INIT
  ───────────────────────────────────────── */
  function init() {
    load();
    checkDayReset();

    // Wire log buttons
    document.querySelectorAll('.log-btn').forEach(btn => {
      btn.addEventListener('click', e => {
        const amount = parseInt(e.currentTarget.id.replace('log-btn-', ''));
        if (amount) logWater(amount, e.currentTarget);
      });
    });

    // Close overlays on backdrop click
    ['reminder-overlay','celebrate-overlay','goal-modal','weekly-panel'].forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('click', e => {
          if (e.target === el) {
            el.classList.add('hidden');
            if (id === 'reminder-overlay') scheduleReminder(state.intervalMin);
          }
        });
      }
    });

    renderAll();
    startClock();

    // Show goal modal on first visit
    if (!localStorage.getItem(STORAGE_KEY)) {
      setTimeout(openGoalModal, 600);
    }

    // Start reminder schedule
    scheduleReminder(state.intervalMin);
    startCountdown();

    // Refresh motivation every 10 min
    setInterval(updateMotivation, 10 * 60 * 1000);

    console.log('💧 HydroCoach initialized! Stay hydrated!');
  }

  /* ─────────────────────────────────────────
     PUBLIC API
  ───────────────────────────────────────── */
  return {
    logWater,
    logCustom,
    logFromReminder,
    undoLast,
    resetDay,
    openGoalModal,
    closeGoalModal,
    setGoalPreset,
    saveGoal,
    snoozeReminder,
    closeReminder,
    closeCelebrate,
    openWeekly,
    closeWeekly,
    requestNotifications,
    triggerReminderNow,
    init,
  };

})();

/* ─── Auto-init on DOM ready ─── */
document.addEventListener('DOMContentLoaded', App.init);
