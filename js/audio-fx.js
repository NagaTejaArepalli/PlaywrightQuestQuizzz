import { state } from './state.js?v=4';

export function getMascotSVG(mood = 'idle') {
  const animClass = mood === 'happy' || mood === 'celebrate'
    ? 'mascot-happy'
    : mood === 'oops'
      ? 'mascot-oops'
      : 'mascot-idle';

  let eyesSVG = `
    <g class="svg-eye-blink">
      <circle cx="52" cy="70" r="6" fill="#1E1B4B"/>
      <circle cx="54" cy="68" r="2.2" fill="#FFFFFF"/>
      <circle cx="88" cy="70" r="6" fill="#1E1B4B"/>
      <circle cx="90" cy="68" r="2.2" fill="#FFFFFF"/>
    </g>
  `;
  let mouthSVG = `<path d="M58 88 Q70 98 82 88" fill="none" stroke="#1E1B4B" stroke-width="4" stroke-linecap="round"/>`;
  let extraSVG = ``;

  if (mood === 'happy' || mood === 'celebrate') {
    eyesSVG = `
      <path d="M44 72 Q52 60 60 72" fill="none" stroke="#1E1B4B" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M80 72 Q88 60 96 72" fill="none" stroke="#1E1B4B" stroke-width="4.5" stroke-linecap="round"/>
    `;
    mouthSVG = `<path d="M53 84 Q70 104 87 84 Z" fill="#FF6B6B" stroke="#1E1B4B" stroke-width="3.5" stroke-linejoin="round"/>`;
    extraSVG = `
      <g class="svg-star-spin">
        <polygon points="118,22 121,29 128,30 123,35 124,42 118,38 112,42 113,35 108,30 115,29" fill="#FFD93D" stroke="#1E1B4B" stroke-width="2"/>
      </g>
      <g class="svg-star-spin">
        <polygon points="18,30 20,35 26,36 22,40 23,45 18,42 13,45 14,40 10,36 16,35" fill="#38E4FF" stroke="#1E1B4B" stroke-width="2"/>
      </g>
    `;
  } else if (mood === 'oops') {
    eyesSVG = `
      <path d="M46 66 L58 76 M58 66 L46 76" stroke="#1E1B4B" stroke-width="3.8" stroke-linecap="round"/>
      <path d="M82 66 L94 76 M94 66 L82 76" stroke="#1E1B4B" stroke-width="3.8" stroke-linecap="round"/>
    `;
    mouthSVG = `<path d="M56 91 Q63 85 70 91 Q77 97 84 90" fill="none" stroke="#1E1B4B" stroke-width="3.8" stroke-linecap="round"/>`;
    extraSVG = `
      <path class="svg-sweat" d="M107 46 Q114 58 107 62 Q100 58 107 46 Z" fill="#38E4FF" stroke="#1E1B4B" stroke-width="2.5"/>
    `;
  } else if (mood === 'thinking') {
    eyesSVG = `
      <circle cx="55" cy="67" r="5.5" fill="#1E1B4B"/>
      <circle cx="57" cy="65" r="2" fill="#FFFFFF"/>
      <circle cx="91" cy="67" r="5.5" fill="#1E1B4B"/>
      <circle cx="93" cy="65" r="2" fill="#FFFFFF"/>
    `;
    mouthSVG = `<ellipse cx="70" cy="90" rx="6" ry="4.5" fill="#1E1B4B"/>`;
    extraSVG = `<text x="106" y="38" font-size="20">💭</text>`;
  }

  return `
    <svg viewBox="0 0 140 140" class="w-full h-full ${animClass} drop-shadow-[3px_4px_0_#1E1B4B]" xmlns="http://www.w3.org/2000/svg">
      <g class="svg-antenna">
        <line x1="70" y1="20" x2="70" y2="34" stroke="#1E1B4B" stroke-width="4" stroke-linecap="round"/>
        <circle cx="70" cy="15" r="7" fill="#FFD93D" stroke="#1E1B4B" stroke-width="3.5"/>
      </g>
      <path d="M36 42 Q70 20 104 42 Z" fill="#845EC2" stroke="#1E1B4B" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M28 43 Q70 36 114 45 Q90 48 28 43 Z" fill="#6C4AB6" stroke="#1E1B4B" stroke-width="3.5" stroke-linejoin="round"/>
      <rect x="20" y="62" width="12" height="24" rx="5" fill="#FFD93D" stroke="#1E1B4B" stroke-width="3.5"/>
      <rect x="108" y="62" width="12" height="24" rx="5" fill="#FFD93D" stroke="#1E1B4B" stroke-width="3.5"/>
      <rect x="30" y="42" width="80" height="68" rx="22" fill="#38E4FF" stroke="#1E1B4B" stroke-width="4"/>
      <rect x="39" y="52" width="62" height="50" rx="14" fill="#FFFDF5" stroke="#1E1B4B" stroke-width="3"/>
      <circle cx="70" cy="34" r="6" fill="#FFD93D" stroke="#1E1B4B" stroke-width="2.5"/>
      <circle cx="68" cy="33" r="1.2" fill="#1E1B4B"/>
      <circle cx="72" cy="33" r="1.2" fill="#1E1B4B"/>
      <path d="M67.5 36 Q70 38 72.5 36" fill="none" stroke="#1E1B4B" stroke-width="1.5" stroke-linecap="round"/>
      <ellipse cx="46" cy="80" rx="5" ry="3" fill="#FF6B6B" opacity="0.45"/>
      <ellipse cx="94" cy="80" rx="5" ry="3" fill="#FF6B6B" opacity="0.45"/>
      ${eyesSVG}
      ${mouthSVG}
      <path d="M48 110 L92 110 L98 130 L42 130 Z" fill="#FF6B6B" stroke="#1E1B4B" stroke-width="4" stroke-linejoin="round"/>
      <rect x="61" y="116" width="18" height="8" rx="3" fill="#FFD93D" stroke="#1E1B4B" stroke-width="2.5"/>
      ${extraSVG}
    </svg>
  `;
}

let audioCtx = null;
export function playSound(type) {
  if (!state.soundEnabled) return;
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    if (type === 'correct') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.08);
      osc.frequency.setValueAtTime(880.0, now + 0.16);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
      osc.start(now);
      osc.stop(now + 0.38);
    } else if (type === 'wrong') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.linearRampToValueAtTime(145, now + 0.14);
      osc.frequency.linearRampToValueAtTime(175, now + 0.22);
      osc.frequency.linearRampToValueAtTime(120, now + 0.3);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      osc.start(now);
      osc.stop(now + 0.34);
    } else if (type === 'pop') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(380, now);
      osc.frequency.exponentialRampToValueAtTime(680, now + 0.06);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.start(now);
      osc.stop(now + 0.08);
    } else if (type === 'fanfare') {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        const o = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        o.type = 'triangle';
        o.connect(g);
        g.connect(audioCtx.destination);
        o.frequency.setValueAtTime(freq, now + i * 0.1);
        g.gain.setValueAtTime(0.16, now + i * 0.1);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.36);
        o.start(now + i * 0.1);
        o.stop(now + i * 0.1 + 0.38);
      });
    }
  } catch (e) { }
}

export function fireConfetti() {
  const canvas = document.getElementById('confetti-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const colors = ['#FFD93D', '#38E4FF', '#FF6B6B', '#845EC2', '#6BCB77'];
  const particles = Array.from({ length: 120 }, () => ({
    x: Math.random() * canvas.width,
    y: -20 - Math.random() * 140,
    w: 8 + Math.random() * 8,
    h: 6 + Math.random() * 6,
    color: colors[Math.floor(Math.random() * colors.length)],
    vx: (Math.random() - 0.5) * 6,
    vy: 3 + Math.random() * 5,
    rot: Math.random() * Math.PI * 2,
    vRot: (Math.random() - 0.5) * 0.22
  }));

  let frames = 0;
  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let alive = false;
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.08;
      p.rot += p.vRot;
      if (p.y < canvas.height + 30) alive = true;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.strokeStyle = '#1E1B4B';
      ctx.lineWidth = 1.5;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.strokeRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
    frames++;
    if (alive && frames < 220) {
      requestAnimationFrame(animate);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }
  requestAnimationFrame(animate);
}

export function spawnOptionXpPopup(optionBtnEl, amount) {
  if (!optionBtnEl) return;
  const badge = document.createElement('div');
  badge.className = 'option-xp-float font-comic text-base sm:text-lg font-bold px-3 py-1 rounded-full bg-[#FFD93D] text-[#1E1B4B] border-[3px] border-[#1E1B4B] shadow-[3px_3px_0_#1E1B4B] whitespace-nowrap';
  badge.textContent = `+${amount} XP!`;
  optionBtnEl.appendChild(badge);
  setTimeout(() => badge.remove(), 1200);
}

export function spawnComicBurst(isCorrect, anchorEl) {
  const words = isCorrect ? ['POW!', 'NICE!', 'BOOM!'] : ['OOPS!'];
  const word = words[Math.floor(Math.random() * words.length)];
  const bg = isCorrect ? '#FFD93D' : '#E63946';
  const textCol = isCorrect ? '#1E1B4B' : '#FFFFFF';

  const rect = anchorEl ? anchorEl.getBoundingClientRect() : { left: window.innerWidth / 2, top: window.innerHeight / 2, width: 0 };
  const x = Math.min(Math.max(rect.left + rect.width * 0.78, 70), window.innerWidth - 70);
  const y = Math.min(Math.max(rect.top, 80), window.innerHeight - 80);

  const el = document.createElement('div');
  el.className = 'comic-burst-badge font-comic text-xl sm:text-2xl font-bold px-4 py-1.5 rounded-2xl border-[3px] border-[#1E1B4B] shadow-[4px_4px_0_#1E1B4B]';
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  el.style.backgroundColor = bg;
  el.style.color = textCol;
  el.textContent = word;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 980);
}

export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function highlightCode(code) {
  let html = escapeHtml(code);
  const tokens = [];
  const store = (cls, match) => {
    const id = `___TOK${tokens.length}___`;
    tokens.push(`<span class="${cls}">${match}</span>`);
    return id;
  };

  // Comments (//..., --..., # ...)
  html = html.replace(/(\/\/[^\n]*|--[^\n]*|#[^\n]*)/g, (m) => store('tok-cm', m));
  // Strings
  html = html.replace(/('(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`)/g, (m) => store('tok-str', m));
  // Annotations (@Test, @BeforeMethod, @smoke, etc.)
  html = html.replace(/(@[A-Za-z_][A-Za-z0-9_]*)/g, (m) => store('tok-type', m));
  // Keywords (TS, Java, Gherkin, SQL)
  html = html.replace(
    /\b(const|let|var|async|await|function|return|import|from|export|interface|type|class|public|private|protected|static|final|void|extends|implements|new|try|finally|catch|for|of|if|else|while|true|false|null|undefined|instanceof|Feature|Scenario|Outline|Background|Examples|Given|When|Then|And|But|SELECT|FROM|WHERE|JOIN|ORDER|BY|DESC|ASC|INSERT|UPDATE|GET|POST|PUT|DELETE)\b/g,
    '<span class="tok-kw">$1</span>'
  );
  // Types & Core Symbols
  html = html.replace(
    /\b(Page|Locator|Browser|BrowserContext|APIRequestContext|Promise|test|expect|defineConfig|WebDriver|WebElement|By|WebDriverWait|ExpectedConditions|Duration|ThreadLocal|ChromeDriver|RemoteWebDriver|SoftAssert|Assert|String|Map|HashMap|Object|LocalFileDetector|Paths|System)\b/g,
    '<span class="tok-type">$1</span>'
  );
  // Numbers
  html = html.replace(/\b(\d+)\b/g, '<span class="tok-num">$1</span>');

  tokens.forEach((val, i) => {
    html = html.replace(`___TOK${i}___`, val);
  });
  return html;
}

export function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const bgMap = {
    info: 'bg-[#FFD93D] text-[#1E1B4B]',
    success: 'bg-[#6BCB77] text-[#1E1B4B]',
    warning: 'bg-[#E63946] text-white'
  };
  const el = document.createElement('div');
  el.className = `pointer-events-auto comic-card-sm px-4 py-2.5 text-xs sm:text-sm font-extrabold ${bgMap[type] || bgMap.info} animate-pop`;
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.25s ease';
    setTimeout(() => el.remove(), 260);
  }, 3000);
}

export function copyTextToClipboard(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.left = '-9999px';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
    showToast('📋 Snippet copied to clipboard!', 'success');
  } catch (e) {
    showToast('Could not copy snippet.', 'warning');
  }
  document.body.removeChild(ta);
}

export function triggerSpeechAnimation(elId) {
  const el = document.getElementById(elId);
  if (!el) return;
  el.classList.remove('animate-speech');
  void el.offsetWidth;
  el.classList.add('animate-speech');
}
