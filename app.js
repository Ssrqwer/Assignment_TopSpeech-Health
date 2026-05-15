/* ── app.js – TopSpeech Health PWA ─────────────────────────────────── */

// ── Register service worker ──────────────────────────────────────────
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js'));
}

// ── Card data ────────────────────────────────────────────────────────
const CARDS = [
  {
    id: 1,
    type: 'A',
    label: 'Listen & Repeat',
    word: 'Red',
    tip: 'Start with a gentle growl at the back of your throat.',
  },
  {
    id: 2,
    type: 'B',
    label: 'Pick the R Sound',
    instruction: 'Tap the words that contain the /r/ sound.',
    choices: ['Rabbit', 'Lamp', 'Rocket', 'Table'],
    correct: ['Rabbit', 'Rocket'],
  },
  {
    id: 3,
    type: 'C',
    label: 'Mirror Practice',
    instruction: 'Watch your mouth in a mirror. Try to round your lips gently as you say /r/.',
    tips: ['Lips slightly rounded', 'Tongue tip raised, not touching', 'Feel the vibration in your throat'],
  },
  {
    id: 4,
    type: 'D',
    label: 'Sentence Challenge',
    sentence: 'The red rabbit runs around the river.',
    rWords: ['red', 'rabbit', 'runs', 'around', 'river'],
    tip: 'Say it slowly first, then try at normal speed.',
  },
];

// ── State ────────────────────────────────────────────────────────────
let current = 0;
let xp = 0;
let streak = 3; // mocked
const TOTAL = CARDS.length;

// ── DOM refs ─────────────────────────────────────────────────────────
const stage          = document.getElementById('stage');
const progressTrack  = document.getElementById('progressTrack');
const breatheOverlay = document.getElementById('breatheOverlay');
const breatheTimer   = document.getElementById('breatheTimer');
const xpPill         = document.querySelector('.xp-pill');

// ── Progress helper ──────────────────────────────────────────────────
function updateProgress() {
  const pct = (current / TOTAL) * 100;
  progressTrack.style.setProperty('--pct', pct + '%');
  progressTrack.setAttribute('aria-valuenow', pct);
}

function addXP(pts) {
  xp += pts;
  xpPill.textContent = `⚡ ${xp} XP`;
  xpPill.style.animation = 'none';
  void xpPill.offsetWidth;
  xpPill.style.animation = 'scalePop .3s ease-out';
}

// ── Card rendering ───────────────────────────────────────────────────
function renderCard(data) {
  const card = document.createElement('div');
  card.className = 'card enter-right';
  card.id = 'card-' + data.id;

  let innerHTML = '';

  if (data.type === 'A') {
    innerHTML = `
      <div class="card-inner" id="inner-${data.id}">
        <span class="card-type-label">${data.label}</span>
        <p class="card-sub">Listen to the word, then say it out loud.</p>
        <div class="big-word">${data.word}</div>
        <button class="play-btn" id="playBtn-${data.id}" aria-label="Play audio for ${data.word}">
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
          Play word
        </button>
        <div id="success-${data.id}" style="display:none"></div>
      </div>
      <button class="action-btn" id="said-${data.id}">I said it ✓</button>`;
  }

  if (data.type === 'B') {
    const choicesBtns = data.choices.map(c =>
      `<button class="choice-btn" data-word="${c}" aria-label="Choose ${c}">${c}</button>`
    ).join('');
    innerHTML = `
      <div class="card-inner">
        <span class="card-type-label">${data.label}</span>
        <p class="card-title" style="font-size:18px">${data.instruction}</p>
        <div class="choices-grid" id="choices-${data.id}">${choicesBtns}</div>
        <p class="card-sub" id="b-hint-${data.id}" style="text-align:center;min-height:20px"></p>
      </div>`;
  }

  if (data.type === 'C') {
    const tips = data.tips.map(t => `<li>${t}</li>`).join('');
    innerHTML = `
      <div class="card-inner">
        <span class="card-type-label">${data.label}</span>
        <p class="card-sub">${data.instruction}</p>
        <div class="mirror-frame" aria-label="Mirror viewfinder">
          <svg width="72" height="72" viewBox="0 0 72 72" fill="none">
            <ellipse cx="36" cy="26" rx="16" ry="18" stroke="#2a9d8f" stroke-width="2.5"/>
            <path d="M12 66c0-13.25 10.745-24 24-24s24 10.75 24 24" stroke="#2a9d8f" stroke-width="2.5" stroke-linecap="round"/>
          </svg>
        </div>
        <ul class="mirror-tips">${tips}</ul>
      </div>
      <button class="action-btn" id="done-${data.id}">Done ✓</button>`;
  }

  if (data.type === 'D') {
    // Highlight R words
    const highlighted = data.sentence.split(' ').map(word => {
      const clean = word.replace(/[^a-zA-Z]/g, '').toLowerCase();
      return data.rWords.includes(clean)
        ? `<span class="r-highlight">${word}</span>`
        : word;
    }).join(' ');

    innerHTML = `
      <div class="card-inner">
        <span class="card-type-label">${data.label}</span>
        <p class="card-sub">${data.tip}</p>
        <div class="sentence-box">${highlighted}</div>
        <button class="play-btn" id="playBtn-${data.id}" aria-label="Play sentence" style="align-self:center">
          <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20"><path d="M8 5v14l11-7z"/></svg>
          Hear it first
        </button>
        <p class="card-sub" style="text-align:center;font-weight:600;color:var(--text)">How did it feel?</p>
        <div class="rating-row">
          <button class="rate-btn" id="good-${data.id}" aria-label="Good">👍</button>
          <button class="rate-btn" id="bad-${data.id}"  aria-label="Try again">👎</button>
        </div>
      </div>`;
  }

  card.innerHTML = innerHTML;
  stage.appendChild(card);

  // Trigger enter animation
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      card.classList.remove('enter-right');
      card.classList.add('enter-active');
    });
  });

  attachCardListeners(card, data);
  return card;
}

// ── Listeners per card type ──────────────────────────────────────────
function attachCardListeners(card, data) {
  // Play button (fake)
  const playBtn = card.querySelector(`#playBtn-${data.id}`);
  if (playBtn) {
    playBtn.addEventListener('click', () => {
      playBtn.classList.add('playing');
      playBtn.textContent = ' Playing…';
      playBtn.prepend((() => {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('fill', 'currentColor');
        svg.style.width = '20px'; svg.style.height = '20px';
        svg.innerHTML = '<rect x="6" y="5" width="4" height="14"/><rect x="14" y="5" width="4" height="14"/>';
        return svg;
      })());
      setTimeout(() => {
        playBtn.classList.remove('playing');
        playBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20"><path d="M8 5v14l11-7z"/></svg> Play word`;
      }, 1800);
    });
  }

  // Type A – "I said it"
  if (data.type === 'A') {
    const saidBtn = card.querySelector(`#said-${data.id}`);
    saidBtn.addEventListener('click', () => {
      showSuccess(card, data.id, 'Nice R sound! Keep it up 🎉');
      addXP(5);
      setTimeout(() => advance(card), 1500);
    });
  }

  // Type B – multiple choice
  if (data.type === 'B') {
    const grid = card.querySelector(`#choices-${data.id}`);
    const hint = card.querySelector(`#b-hint-${data.id}`);
    let correctHits = 0;
    const needed = data.correct.length;

    grid.querySelectorAll('.choice-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (btn.disabled) return;
        const word = btn.dataset.word;

        if (data.correct.includes(word)) {
          btn.classList.add('correct');
          btn.disabled = true;
          correctHits++;
          hint.textContent = correctHits < needed ? `Great! Find ${needed - correctHits} more.` : '';
          addXP(4);
          if (correctHits === needed) {
            hint.textContent = '';
            showSuccess(card, data.id, 'You found all the R words! 🌟');
            grid.querySelectorAll('.choice-btn').forEach(b => b.disabled = true);
            setTimeout(() => advance(card), 1500);
          }
        } else {
          btn.classList.add('wrong');
          setTimeout(() => btn.classList.remove('wrong'), 400);
          triggerBreathe(() => {
            /* reset wrongs */ grid.querySelectorAll('.choice-btn.wrong').forEach(b => b.classList.remove('wrong'));
          });
        }
      });
    });
  }

  // Type C – Done
  if (data.type === 'C') {
    card.querySelector(`#done-${data.id}`).addEventListener('click', () => {
      addXP(3);
      advance(card);
    });
  }

  // Type D – rating
  if (data.type === 'D') {
    card.querySelector(`#good-${data.id}`).addEventListener('click', () => {
      card.querySelector(`#good-${data.id}`).classList.add('good');
      showSuccess(card, data.id, 'Excellent effort! You\'re building a stronger R. 💪');
      addXP(6);
      setTimeout(() => advance(card), 1500);
    });
    card.querySelector(`#bad-${data.id}`).addEventListener('click', () => {
      card.querySelector(`#bad-${data.id}`).classList.add('bad');
      triggerBreathe(() => {
        card.querySelector(`#bad-${data.id}`).classList.remove('bad');
      });
    });
  }
}

// ── Success strip ────────────────────────────────────────────────────
function showSuccess(card, id, msg) {
  // Try to find a slot inside card-inner first
  const inner = card.querySelector('.card-inner');
  const slot  = card.querySelector(`#success-${id}`) || null;

  const strip = document.createElement('div');
  strip.className = 'success-strip';
  strip.innerHTML = `
    <div class="check">
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="M3 8l4 4 6-6" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </div>
    <p>${msg}</p>`;

  if (slot) { slot.style.display = 'block'; slot.appendChild(strip); }
  else if (inner) inner.appendChild(strip);
}

// ── Card advance (slide transition) ─────────────────────────────────
function advance(outCard) {
  outCard.classList.remove('enter-active');
  outCard.classList.add('exit-left');

  current++;
  updateProgress();

  setTimeout(() => {
    outCard.remove();
    if (current < TOTAL) {
      renderCard(CARDS[current]);
    } else {
      showComplete();
    }
  }, 320);
}

// ── Breathe overlay ─────────────────────────────────────────────────
function triggerBreathe(onDone) {
  breatheOverlay.classList.add('visible');
  breatheOverlay.setAttribute('aria-hidden', 'false');

  let t = 4;
  breatheTimer.textContent = t;
  const interval = setInterval(() => {
    t--;
    breatheTimer.textContent = t;
    if (t <= 0) {
      clearInterval(interval);
      breatheOverlay.classList.remove('visible');
      breatheOverlay.setAttribute('aria-hidden', 'true');
      if (onDone) onDone();
    }
  }, 1000);
}

// ── Lesson complete screen ───────────────────────────────────────────
function showComplete() {
  const screen = document.createElement('div');
  screen.className = 'complete-screen';
  screen.id = 'completeScreen';
  screen.setAttribute('role', 'main');
  screen.innerHTML = `
    <div class="flame-icon">🔥</div>
    <h1 class="complete-title">Lesson Complete!</h1>
    <p class="complete-sub">You're building a stronger R every day. Consistency is your superpower.</p>
    <div class="reward-row">
      <div class="reward-chip">
        <span class="rval" id="xpCounter">0</span>
        <span class="rlbl">XP Earned</span>
      </div>
      <div class="reward-chip">
        <span class="rval">${streak}</span>
        <span class="rlbl">Day Streak 🔥</span>
      </div>
    </div>
    <button class="continue-btn" onclick="alert('Great job! See you tomorrow.')">Continue →</button>`;

  document.getElementById('shell').appendChild(screen);
  requestAnimationFrame(() => requestAnimationFrame(() => screen.classList.add('visible')));

  // Animate XP counter
  const xpCounter = screen.querySelector('#xpCounter');
  let counted = 0;
  const end = xp;
  const step = Math.ceil(end / 30);
  const ticker = setInterval(() => {
    counted = Math.min(counted + step, end);
    xpCounter.textContent = counted;
    if (counted >= end) clearInterval(ticker);
  }, 40);

  // Confetti
  spawnConfetti(screen);
}

// ── Confetti ─────────────────────────────────────────────────────────
function spawnConfetti(container) {
  const colors = ['#2a9d8f', '#57cc99', '#f4a261', '#e9c46a', '#a8e6df'];
  for (let i = 0; i < 40; i++) {
    const dot = document.createElement('div');
    dot.className = 'confetti-piece';
    dot.style.cssText = `
      left: ${Math.random() * 100}%;
      top:  ${Math.random() * -20}px;
      background: ${colors[Math.floor(Math.random() * colors.length)]};
      width:  ${6 + Math.random() * 8}px;
      height: ${6 + Math.random() * 8}px;
      animation-duration: ${2 + Math.random() * 2}s;
      animation-delay: ${Math.random() * 1}s;
    `;
    container.appendChild(dot);
  }
}

// ── Exit (close) button ──────────────────────────────────────────────
document.getElementById('closeBtn').addEventListener('click', () => {
  if (confirm('Exit lesson? Your progress will be lost.')) {
    current = 0; xp = 0; updateProgress();
    stage.innerHTML = '';
    document.getElementById('completeScreen')?.remove();
    renderCard(CARDS[0]);
  }
});

// ── Boot ─────────────────────────────────────────────────────────────
updateProgress();
renderCard(CARDS[0]);
