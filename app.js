// Interactive 13x13 Preflop & Bubble ICM 3D Diff Preview
const RANKS = ['A', 'K', 'Q', 'J', 'T', '9', '8', '7', '6', '5', '4', '3', '2'];

// BTN 40 BB ChipEV vs Bubble ICM (BF 3.31x) interactive matrix data
const CHIPS_RAISE = new Set([
  'AA','AKs','AQs','AJs','ATs','A9s','A8s','A7s','A6s','A5s','A4s','A3s','A2s',
  'AKo','KK','KQs','KJs','KTs','K9s','K8s','K7s','K6s','K5s','K4s','K3s','K2s',
  'AQo','KQo','QQ','QJs','QTs','Q9s','Q8s','Q7s','Q6s','Q5s',
  'AJo','KJo','QJo','JJ','JTs','J9s','J8s','J7s',
  'ATo','KTo','QTo','JTo','TT','T9s','T8s','T7s',
  'A9o','K9o','Q9o','J9o','T9o','99','98s','97s',
  'A8o','K8o','88','87s','86s',
  'A7o','77','76s','66','65s','55','54s','44','33','22'
]);

const CHIPS_MIXED = new Set(['Q4s','Q3s','J6s','T6s','96s','75s','64s','A6o','A5o','A4o','K7o','Q8o']);

const ICM_TIGHTENED = new Set([
  'K4s','K3s','K2s','Q6s','Q5s','J7s','T7s','97s','86s','76s','65s','54s',
  'Q9o','J9o','T9o','A8o','A7o','K9o','K8o','33','22','A3s','A2s','K5s','Q7s','J8s','T8s'
]);

const HAND_NOTES = {
  'AA': { chipev: '100% Open Raise — Pure value powerhouse at every stack depth.', icm: '100% Open Raise (Unchanged) — Induce light shoves from covering stacks.' },
  'A5s': { chipev: '100% Open Raise — Ace blocker + nut flush & wheel equity.', icm: 'Shifts to Mixed (55%) under 3.31x Bubble Factor — fold facing aggressive big-stack 3-bets.' },
  'K9s': { chipev: '100% Open Raise — High-card dominance in position on BTN.', icm: '100% Open Raise — Retains strong playability while cutting weaker Kxo combos.' },
  'K4s': { chipev: '100% Open Raise — Profitable BTN steal in ChipEV.', icm: 'Tightens to Fold under Stone Bubble ICM — dominated when big stacks jam over you.' },
  '77': { chipev: '100% Open Raise — Strong medium pocket pair.', icm: '100% Open Raise — Avoid calling off 35 BB flips against covering stacks.' },
  '22': { chipev: '100% Open Raise — Set-mining & steal equity in ChipEV.', icm: 'Tightens to Fold on the Stone Bubble — high survival tax kills thin 50/50 flips.' },
};

let currentMatrixMode = 'chipev';
let selectedHand = 'A5s';

function renderMatrix() {
  const grid = document.getElementById('interactive-matrix');
  if (!grid) return;
  grid.innerHTML = '';

  for (let r = 0; r < 13; r++) {
    for (let c = 0; c < 13; c++) {
      const label = r === c
        ? `${RANKS[r]}${RANKS[c]}`
        : r < c
          ? `${RANKS[r]}${RANKS[c]}s`
          : `${RANKS[c]}${RANKS[r]}o`;

      const cell = document.createElement('div');
      cell.className = 'm-cell';
      if (currentMatrixMode === 'chipev') {
        if (CHIPS_RAISE.has(label)) cell.classList.add('m-raise');
        else if (CHIPS_MIXED.has(label)) cell.classList.add('m-mixed');
        else cell.classList.add('m-fold');
      } else {
        if (ICM_TIGHTENED.has(label) || CHIPS_MIXED.has(label)) cell.classList.add('m-tight');
        else if (label === 'A5s' || label === 'A4s') cell.classList.add('m-mixed');
        else cell.classList.add('m-fold');
      }
      if (label === selectedHand) cell.classList.add('selected');
      cell.textContent = label;
      cell.addEventListener('click', () => {
        selectedHand = label;
        renderMatrix();
        updateInspector();
      });
      grid.appendChild(cell);
    }
  }
  updateInspector();
}

function updateInspector() {
  const titleEl = document.getElementById('inspect-hand-title');
  const badgeEl = document.getElementById('inspect-hand-badge');
  const descEl = document.getElementById('inspect-hand-desc');
  if (!titleEl || !badgeEl || !descEl) return;

  titleEl.textContent = `TAP-TO-INSPECT: ${selectedHand}`;
  const custom = HAND_NOTES[selectedHand];
  if (currentMatrixMode === 'chipev') {
    const isRaise = CHIPS_RAISE.has(selectedHand);
    const isMix = CHIPS_MIXED.has(selectedHand);
    badgeEl.textContent = isRaise ? 'OPEN RAISE (100%)' : isMix ? 'MIXED (55%)' : 'FOLD';
    badgeEl.className = isRaise ? 'pill' : isMix ? 'pill pill-cyan' : 'pill pill-purple';
    descEl.textContent = custom
      ? custom.chipev
      : isRaise
        ? `${selectedHand} clears the BTN 40 BB ChipEV open-raise threshold cleanly.`
        : isMix
          ? `${selectedHand} is a borderline mix — open against tight blinds, fold vs active 3-bettors.`
          : `${selectedHand} falls below the BTN 40 BB open threshold — clean preflop fold.`;
  } else {
    const tightened = ICM_TIGHTENED.has(selectedHand) || CHIPS_MIXED.has(selectedHand);
    const shifted = selectedHand === 'A5s' || selectedHand === 'A4s';
    badgeEl.textContent = tightened ? 'TIGHTENS TO FOLD' : shifted ? 'LINE SHIFT (MIX)' : 'UNCHANGED';
    badgeEl.className = tightened ? 'pill pill-purple' : shifted ? 'pill pill-cyan' : 'pill pill-emerald';
    descEl.textContent = custom
      ? custom.icm
      : tightened
        ? `${selectedHand} tightens from Open Raise to Fold under 3.31x Stone Bubble ICM (+26.8% Risk Premium).`
        : `${selectedHand} holds its baseline line across both ChipEV and Stone Bubble ICM.`;
  }
}

function setMatrixMode(mode) {
  currentMatrixMode = mode;
  document.getElementById('tab-chipev')?.classList.toggle('active', mode === 'chipev');
  document.getElementById('tab-diff')?.classList.toggle('active-purple', mode === 'diff');
  const legend = document.getElementById('matrix-legend');
  if (legend) {
    legend.innerHTML = mode === 'chipev'
      ? `
        <span class="legend-item"><span class="legend-swatch m-raise"></span> Open Raise</span>
        <span class="legend-item"><span class="legend-swatch m-call"></span> Call / Flat</span>
        <span class="legend-item"><span class="legend-swatch m-mixed"></span> Mixed</span>
        <span class="legend-item"><span class="legend-swatch m-fold"></span> Fold</span>
      `
      : `
        <span class="legend-item"><span class="legend-swatch m-tight"></span> Tightened (Bubble ICM)</span>
        <span class="legend-item"><span class="legend-swatch m-mixed"></span> Line Shift</span>
        <span class="legend-item"><span class="legend-swatch m-fold"></span> Same Line</span>
      `;
  }
  renderMatrix();
}

// Interactive Kitsune Coach Mood Switcher
const COACH_MOODS = {
  disbelief: {
    img: 'assets/kitsune-facepalm.png',
    badge: 'EGO LEAK 9/10 • DISBELIEF',
    headline: 'CERTIFIED BUBBLE SUICIDE DETECTED',
    bullets: [
      '▸ Pot Odds vs Equity: 42.9% required against your 28.1% equity (-14.8% EV edge).',
      '▸ Range Read: Villain check-raise on A♠ T♥ 8♦ 5♣ is 64% value vs 13% air.',
      '▸ Optimal Line: Snap-fold cleanly. Save the curiosity tax for a spot with actual equity.'
    ]
  },
  shark: {
    img: 'assets/kitsune-shark.png',
    badge: 'EGO LEAK 1/10 • SHARK GRIN',
    headline: 'VALUE RAISE — SEND THE INVOICE',
    bullets: [
      '▸ Equity Dominance: Your Full House crushes 81.2% of Villain’s continuing range.',
      '▸ Sizing Edge: At SPR 2.4, a geometric 75% raise extracts max value from Trips & Two Pair.',
      '▸ Optimal Line: Pile chips in now — checking back leaves half a buy-in on the felt.'
    ]
  },
  debate: {
    img: 'assets/kitsune-debate.png',
    badge: 'ELITE DEBATE • PROVE IT',
    headline: '“HE LOOKED NERVOUS THOUGH”',
    bullets: [
      '▸ Ah yes, the legendary live tell — also known as pure adrenaline from holding the nuts.',
      '▸ Even if Villain bluffs 50% more often than theory, calling 75% pot still bleeds EV.',
      '▸ Unless you brought an X-ray machine to the table, trust the math over FBI fantasies.'
    ]
  },
  impressed: {
    img: 'assets/kitsune-impressed.png',
    badge: 'OPTIMAL LINE • RESPECT',
    headline: 'DISCIPLINED FOLD — BANKROLL PROTECTED',
    bullets: [
      '▸ Bubble Survival: With a 3.31x Bubble Factor, every chip risked costs 2.2x what you win.',
      '▸ Blocker Discipline: Letting go of marginal top pair preserves your 35 BB stack.',
      '▸ Next Orbit: Attack the short stacks relentlessly while avoiding covering-stack flips.'
    ]
  }
};

function setCoachMood(key) {
  const m = COACH_MOODS[key];
  if (!m) return;
  document.querySelectorAll('.mood-btn').forEach(b => b.classList.toggle('active', b.dataset.mood === key));
  const img = document.getElementById('coach-img');
  if (img) img.src = m.img;
  document.getElementById('coach-badge').textContent = m.badge;
  document.getElementById('coach-headline').textContent = m.headline;
  document.getElementById('coach-bullets').innerHTML = m.bullets.map(b => `<li>${b}</li>`).join('');
}

// Interactive Device Showcase
const SCREENS = [
  { img: 'assets/screens/01_home_dashboard.png', title: 'Monte Carlo Command Center' },
  { img: 'assets/screens/02_hand_solver_3d_range.png', title: '3D Villain Hand Range Matrix' },
  { img: 'assets/screens/03_tiltmaster_kitsune_coach.png', title: 'Kitsune TiltMaster Coach' },
  { img: 'assets/screens/04_compare_strats_3d_diff.png', title: 'Compare Strats 3D Diff' },
  { img: 'assets/screens/05_exact_icm_bubble_factor.png', title: 'Exact 2–9 Seat ICM & Bubble Factor' },
  { img: 'assets/screens/06_spot_trainer_drill.png', title: 'Interactive Spot Trainer' },
  { img: 'assets/screens/07_elite_session_analytics.png', title: 'Elite Session & Leak Analytics' },
];

function setShowcaseScreen(idx) {
  const img = document.getElementById('showcase-img');
  if (!img || !SCREENS[idx]) return;
  document.querySelectorAll('.screen-item').forEach((el, i) => el.classList.toggle('active', i === idx));
  img.style.opacity = '0.35';
  setTimeout(() => {
    img.src = SCREENS[idx].img;
    img.alt = SCREENS[idx].title;
    img.style.opacity = '1';
  }, 110);
}

// Hero Cycling Quips
const HERO_QUIPS = [
  '“Calling 75% pot vs a Nit with 28% equity? Bold charity strategy.”',
  '“3.31x Bubble Factor detected — tighten 39 hands and let short stacks bust.”',
  '“Your Turn Ego Leak averages 7.4/10. Export your CSV and plug it today.”',
];
let quipIdx = 0;

document.addEventListener('DOMContentLoaded', () => {
  renderMatrix();
  setCoachMood('disbelief');

  document.querySelectorAll('.faq-q').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.parentElement.classList.toggle('open');
    });
  });

  const bubbleText = document.getElementById('hero-bubble-text');
  if (bubbleText) {
    setInterval(() => {
      quipIdx = (quipIdx + 1) % HERO_QUIPS.length;
      bubbleText.textContent = HERO_QUIPS[quipIdx];
    }, 4500);
  }
});
