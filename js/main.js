/* ═══════════════════════════════════════════════════════
   ЛЮБА · Nova — main.js  (complete clean rewrite)
   ═══════════════════════════════════════════════════════ */

/* ── AUDIO ─────────────────────────────────────────── */
const mainAudio = new Audio('audio/main-bg.mp3');
const quizAudio = new Audio('audio/quiz-bg.mp3');
mainAudio.loop = true;  mainAudio.volume = 0.30;
quizAudio.loop = true;  quizAudio.volume = 0.00;
let audioPlaying = false;
const MAIN_VOL = 0.30;
const QUIZ_VOL = 0.38;
const FADE_MS  = 1500; // crossfade duration

function fadeTo(audio, targetVol, ms) {
  const startVol = audio.volume;
  const startTime = performance.now();
  (function tick(now) {
    const t = Math.min((now - startTime) / ms, 1);
    const ease = t < 0.5 ? 2*t*t : -1+(4-2*t)*t;
    audio.volume = Math.max(0, Math.min(1, startVol + (targetVol - startVol) * ease));
    if (t < 1) requestAnimationFrame(tick);
  })(startTime);
}

function crossfade(fadeOut, fadeIn, targetVol) {
  fadeTo(fadeOut, 0, FADE_MS);
  fadeIn.play().catch(() => {});
  fadeTo(fadeIn, targetVol, FADE_MS);
  setTimeout(() => fadeOut.pause(), FADE_MS + 50);
}

const audioBtn = document.getElementById('audio-btn');
audioBtn?.addEventListener('click', () => {
  if (audioPlaying) {
    fadeTo(mainAudio, 0, 600);
    fadeTo(quizAudio, 0, 600);
    setTimeout(() => { mainAudio.pause(); quizAudio.pause(); }, 650);
    audioBtn.classList.remove('playing'); audioPlaying = false;
  } else {
    mainAudio.volume = 0;
    mainAudio.play().catch(() => {});
    fadeTo(mainAudio, MAIN_VOL, 800);
    audioBtn.classList.add('playing'); audioPlaying = true;
  }
});

/* ── OPENING SCREEN ────────────────────────────────── */
const actOpening = document.getElementById('act-opening');
const mainEl     = document.getElementById('main');

function openSite() {
  if (actOpening?.classList.contains('gone')) return;
  actOpening?.classList.add('gone');
  mainEl?.classList.add('visible');
  if (!audioPlaying) {
    mainAudio.volume = 0;
    mainAudio.play().catch(() => {});
    fadeTo(mainAudio, MAIN_VOL, 1200);
    audioBtn?.classList.add('playing');
    audioPlaying = true;
  }
}

document.getElementById('open-btn')?.addEventListener('click', openSite);

// Skip by tapping anywhere on the opening screen (after 1.2s so animation has a moment)
let skipEnabled = false;
setTimeout(() => { skipEnabled = true; }, 1200);
actOpening?.addEventListener('click', (e) => {
  if (!skipEnabled) return;
  // Don't trigger if clicking the button itself (it handles its own click)
  if (e.target.id === 'open-btn') return;
  openSite();
});
actOpening?.addEventListener('touchstart', (e) => {
  if (!skipEnabled) return;
  if (e.target.id === 'open-btn') return;
  openSite();
}, { passive: true });

/* ── HERO SLIDER ───────────────────────────────────── */
const heroSlides = document.querySelectorAll('.hero-slide');
let slideIdx = 0;
if (heroSlides.length > 1) {
  setInterval(() => {
    heroSlides[slideIdx].classList.remove('active');
    slideIdx = (slideIdx + 1) % heroSlides.length;
    heroSlides[slideIdx].classList.add('active');
  }, 7000);
}

/* ── PLURALISATION ─────────────────────────────────── */
function plural(n, one, few, many) {
  const a = Math.abs(n) % 100, m = a % 10;
  if (a > 10 && a < 20) return many;
  if (m === 1) return one;
  if (m >= 2 && m <= 4) return few;
  return many;
}
const pf = {
  years:  n => plural(n, 'год',     'года',    'лет'),
  months: n => plural(n, 'месяц',   'месяца',  'месяцев'),
  days:   n => plural(n, 'день',    'дня',     'дней'),
  hours:  n => plural(n, 'час',     'часа',    'часов'),
  mins:   n => plural(n, 'минута',  'минуты',  'минут'),
  secs:   n => plural(n, 'секунда', 'секунды', 'секунд'),
};

/* ── COUNTER ───────────────────────────────────────── */
const BIRTH = new Date(1989, 4, 29, 13, 30, 0);
const pad   = n => String(n).padStart(2, '0');

function calcAge() {
  const d = Date.now() - BIRTH.getTime();
  const ts = Math.floor(d / 1000), tm = Math.floor(ts / 60),
        th = Math.floor(tm / 60),  td = Math.floor(th / 24);
  return {
    years:  Math.floor(td / 365.25),
    months: Math.floor((td % 365.25) / 30.44),
    days:   Math.floor((td % 365.25) % 30.44),
    hours:  th % 24, mins: tm % 60, secs: ts % 60,
  };
}

let counterStarted = false;

function animateNum(elId, lblId, key, target, dur) {
  const el = document.getElementById(elId), lb = document.getElementById(lblId);
  const start = performance.now();
  (function tick(now) {
    const t = Math.min((now - start) / dur, 1);
    const ease = 1 - Math.pow(1 - t, 4);
    const v = Math.round(target * ease);
    if (el)  el.textContent  = key === 'years' ? String(v) : pad(v);
    if (lb)  lb.textContent  = pf[key](v);
    if (t < 1) requestAnimationFrame(tick);
  })(start);
}

function startCounter() {
  if (counterStarted) return;
  counterStarted = true;
  const v = calcAge();
  animateNum('cnt-years',  'lbl-years',  'years',  v.years,  1600);
  animateNum('cnt-months', 'lbl-months', 'months', v.months, 1300);
  animateNum('cnt-days',   'lbl-days',   'days',   v.days,   1000);
  animateNum('cnt-hours',  'lbl-hours',  'hours',  v.hours,  800);
  animateNum('cnt-mins',   'lbl-mins',   'mins',   v.mins,   600);
  animateNum('cnt-secs',   'lbl-secs',   'secs',   v.secs,   400);
}

// Live tick every second
setInterval(() => {
  if (!counterStarted) return;
  const v = calcAge();
  const keys = ['years','months','days','hours','mins','secs'];
  keys.forEach(k => {
    const el = document.getElementById('cnt-' + k);
    const lb = document.getElementById('lbl-' + k);
    if (el) el.textContent = k === 'years' ? String(v[k]) : pad(v[k]);
    if (lb) lb.textContent = pf[k](v[k]);
  });
}, 1000);

/* ── SCROLL REVEAL ─────────────────────────────────── */
const revealObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('on');
    if (e.target.id === 'counter-grid') startCounter();
    revealObs.unobserve(e.target);
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal, #counter-grid').forEach(el => revealObs.observe(el));

/* ── TYPEWRITER LETTER ─────────────────────────────── */
// HTML has 5 paragraphs; we use 4 texts
const letterTexts = [
  'Зайка, ты сейчас далеко — в солнечной Валенсии, и между нами километры, горы, моря и пара часовых поясов.',
  'Сегодня тебе исполняется 37, но для меня ты всё та же — родная, удивительная девочка, которая искренне верит в чудеса. Моя невероятная трудяжка, которая способна опоздать на самолёт, но ни за что на свете не бросит недоделанную работу. Моя любимая «потом-потом» — человек, который откладывает до последнего, а потом берёт и делает всё лучше всех.',
  'Ты вредная и упрямая, непредсказуемая и внезапно нежная. Ты умеешь обнимать так, что хочется остановить время. Ты настоящая — без фильтров, без масок.',
  'Эти 2\u00A0700 километров — просто расстояние. А ты — это направление. Куда бы я ни шёл, я иду к тебе.',
];

const sleep = ms => new Promise(r => setTimeout(r, ms));
const rnd   = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;

async function runTypewriter() {
  for (let i = 0; i < letterTexts.length; i++) {
    const p   = document.getElementById('letter-p' + (i + 1));
    if (!p) continue;
    p.style.display = '';
    const tw  = p.querySelector('.tw-text');
    const cur = p.querySelector('.tw-cursor');
    if (!tw) continue;
    if (cur) cur.style.display = 'inline-block';
    const txt = letterTexts[i];
    for (let c = 0; c <= txt.length; c++) {
      tw.textContent = txt.slice(0, c);
      await sleep(rnd(13, 24));
    }
    await sleep(550);
    if (cur && i < letterTexts.length - 1) cur.style.display = 'none';
  }
  await sleep(400);
  const sig = document.getElementById('letter-sig');
  if (sig) sig.classList.add('visible');
}

let twStarted = false;
const letterSection = document.getElementById('letter');
if (letterSection) {
  new IntersectionObserver(([e], obs) => {
    if (e.isIntersecting && !twStarted) {
      twStarted = true;
      obs.disconnect();
      setTimeout(runTypewriter, 600);
    }
  }, { threshold: 0.20 }).observe(letterSection);
}

/* ── TIMELINE FILL LINE ────────────────────────────── */
const tlFill = document.getElementById('tl-fill');
const tlSect = document.getElementById('timeline');
if (tlFill && tlSect) {
  window.addEventListener('scroll', () => {
    const r = tlSect.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (window.innerHeight - r.top) / (r.height + window.innerHeight)));
    tlFill.style.height = (pct * 100) + '%';
  }, { passive: true });
}

/* ── LIGHTBOX ──────────────────────────────────────── */
const lb    = document.getElementById('lightbox');
const lbImg = document.getElementById('lb-img');
const lbCap = document.getElementById('lb-cap');
let lbList = [], lbCur = 0;

document.querySelectorAll('.star-photo').forEach((card, i) => {
  const img = card.querySelector('img');
  const cap = card.querySelector('.star-photo-cap');
  if (!img) return;
  lbList.push({ src: img.src, cap: cap?.textContent?.trim() || '' });
});

function lbOpen(idx) {
  lbCur = idx;
  lbShow();
  lb?.removeAttribute('hidden');
  document.body.style.overflow = 'hidden';
}
function lbClose() {
  lb?.setAttribute('hidden', '');
  document.body.style.overflow = '';
}
function lbShow() {
  const it = lbList[lbCur];
  if (!it || !lbImg) return;
  lbImg.style.opacity = '0';
  lbImg.src = it.src;
  if (lbCap) lbCap.textContent = it.cap;
  lbImg.onload = () => { lbImg.style.transition = 'opacity .4s'; lbImg.style.opacity = '1'; };
}

document.getElementById('lb-close')?.addEventListener('click', lbClose);
lb?.addEventListener('click', e => { if (e.target === lb) lbClose(); });
document.addEventListener('keydown', e => {
  if (!lb || lb.hasAttribute('hidden')) return;
  if (e.key === 'Escape') lbClose();
  if (e.key === 'ArrowLeft')  { lbCur = (lbCur - 1 + lbList.length) % lbList.length; lbShow(); }
  if (e.key === 'ArrowRight') { lbCur = (lbCur + 1) % lbList.length; lbShow(); }
});

/* ── STAR MAP GALLERY ──────────────────────────────── */
const starsData = [
  { src:'photos/gallery-1.jpg',  cap:'Кофе + море = идеальное утро' },
  { src:'photos/gallery-5.jpg',  cap:'Когда дарят цветы — это праздник 🌹' },
  { src:'photos/gallery-2.jpg',  cap:'Момент покоя. Редкий. 🌾' },
  { src:'photos/gallery-3.jpg',  cap:'Не думая о работе 💼' },
  { src:'photos/gallery-6.jpg',  cap:'37 — это уровень ✨' },
  { src:'photos/gallery-4.jpg',  cap:'Зима не остановит ❄️' },
  { src:'photos/gallery-7.jpg',  cap:'Красивая. Всегда. Везде. 🌹' },
  { src:'photos/gallery-8.jpg',  cap:'В своей стихии ✨' },
  { src:'photos/gallery-9.jpg',  cap:'Такой её видел только я ❤' },
  { src:'photos/gallery-10.jpg', cap:'Непредсказуемая 💕' },
  { src:'photos/gallery-11.jpg', cap:'Она не знает, как это красиво 🌸' },
  { src:'photos/gallery-12.jpg', cap:'Вот за это я и влюбился ☕' },
  { src:'photos/gallery-13.jpg', cap:'Улыбка, от которой всё хорошо 😊' },
  { src:'photos/gallery-14.jpg', cap:'Лучший вид — это она 🌹' },
  { src:'photos/gallery-15.jpg', cap:'С каждым годом лучше ✨' },
];
// Хаотичные позиции звёзд (% от поля)
const starPos = [
  [8,  14], [23, 12],  [41, 19], [67, 11],  [83, 22],
  [12, 38], [35, 31], [58, 44], [78, 35], [92, 15],
  [5,  62], [29, 55], [51, 68], [74, 58], [88, 72],
];

const starField = document.getElementById('star-field');
const starCanvas = document.getElementById('star-canvas');
const starWrap   = document.getElementById('star-field-wrap');

if (starField && starWrap) {
  let openStar = null;

  starsData.forEach((d, i) => {
    const [lp, tp] = starPos[i] || [Math.random()*85+5, Math.random()*80+5];
    // Ключевые звёзды Близнецов крупнее — головы самые большие
    const baseSize = [28, 22, 28, 22, 20, 20, 20, 20, 18, 18, 18, 18, 18, 18, 18][i] || 18;
    const delay    = (Math.random() * 2.4).toFixed(2);
    const dur      = (1.8 + Math.random() * 1.4).toFixed(2);

    const star = document.createElement('div');
    star.className = 'star';
    star.style.cssText = `left:${lp}%;top:${tp}%`;
    star.innerHTML =
      `<div class="star-dot" style="font-size:${baseSize}px;animation-delay:${delay}s;animation-duration:${dur}s"></div>
       <div class="star-photo">
         <img src="${d.src}" alt="${d.cap}" loading="lazy"/>
         <p class="star-photo-cap">${d.cap}</p>
       </div>`;

    star.addEventListener('click', e => {
      e.stopPropagation();
      if (openStar && openStar !== star) openStar.classList.remove('open');
      star.classList.toggle('open');
      openStar = star.classList.contains('open') ? star : null;
    });

    starField.appendChild(star);
  });

  // ── Звёздное небо — мелкие звёздочки-символы ★
  const bgStarData = [
    // size, opacity, twinkle-duration
  ];
  for (let i = 0; i < 350; i++) {
    const bg = document.createElement('div');
    const tier = Math.random();
    // Три уровня яркости/размера для глубины
    let sz, op, dur;
    if (tier > 0.85) {
      // Яркие, средние — 8%
      sz = (5 + Math.random() * 4).toFixed(1);
      op = (0.45 + Math.random() * 0.3).toFixed(2);
      dur = (2 + Math.random() * 2).toFixed(1);
    } else if (tier > 0.55) {
      // Средние — 30%
      sz = (3 + Math.random() * 3).toFixed(1);
      op = (0.2 + Math.random() * 0.2).toFixed(2);
      dur = (3 + Math.random() * 3).toFixed(1);
    } else {
      // Мелкие, далёкие — 55%
      sz = (1.5 + Math.random() * 2).toFixed(1);
      op = (0.07 + Math.random() * 0.12).toFixed(2);
      dur = (4 + Math.random() * 4).toFixed(1);
    }
    const delay = (Math.random() * 6).toFixed(2);
    const x = (Math.random() * 98 + 1).toFixed(2);
    const y = (Math.random() * 98 + 1).toFixed(2);
    bg.style.cssText =
      `position:absolute;left:${x}%;top:${y}%;`
      + `font-size:${sz}px;color:rgba(242,232,210,${op});`
      + `pointer-events:none;line-height:1;`
      + `animation:star-twinkle ${dur}s ease-in-out ${delay}s infinite;`
      + `filter:drop-shadow(0 0 ${parseFloat(sz)*0.4}px rgba(220,200,160,${parseFloat(op)*0.8}))`;
    bg.textContent = '★';
    starField.appendChild(bg);
  }

  // Close on backdrop
  starWrap.addEventListener('click', () => {
    if (openStar) { openStar.classList.remove('open'); openStar = null; }
  });

  let cX = 0, cY = 0;
  function drawConstellations() {
    if (!starCanvas) return;
    const wr = starWrap.getBoundingClientRect();
    starCanvas.width  = wr.width;
    starCanvas.height = wr.height;
    // линии убраны
  }

  // Drag
  let dragging = false, dStartX = 0, dStartY = 0, vX = 0, vY = 0;
  const LIM_X = starWrap.offsetWidth  * 1.25;
  const LIM_Y = starWrap.offsetHeight * 0.75;

  function applyPos() {
    starField.style.transform = `translate(${cX}px,${cY}px)`;
    drawConstellations();
  }

  starWrap.addEventListener('mousedown', e => {
    if (e.target.closest('.star-photo')) return;
    dragging = true; vX = vY = 0;
    dStartX = e.clientX - cX; dStartY = e.clientY - cY;
    starWrap.classList.add('dragging');
  });
  window.addEventListener('mousemove', e => {
    if (!dragging) return;
    const nx = e.clientX - dStartX, ny = e.clientY - dStartY;
    vX = nx - cX; vY = ny - cY;
    cX = Math.max(-LIM_X, Math.min(LIM_X, nx));
    cY = Math.max(-LIM_Y, Math.min(LIM_Y, ny));
    applyPos();
  });
  window.addEventListener('mouseup', () => {
    dragging = false;
    starWrap.classList.remove('dragging');
    glide();
  });

  let tSX = 0, tSY = 0;
  starWrap.addEventListener('touchstart', e => {
    tSX = e.touches[0].clientX - cX;
    tSY = e.touches[0].clientY - cY;
    vX = vY = 0;
  }, { passive: true });
  starWrap.addEventListener('touchmove', e => {
    const nx = e.touches[0].clientX - tSX, ny = e.touches[0].clientY - tSY;
    vX = nx - cX; vY = ny - cY;
    cX = Math.max(-LIM_X, Math.min(LIM_X, nx));
    cY = Math.max(-LIM_Y, Math.min(LIM_Y, ny));
    applyPos();
  }, { passive: true });
  starWrap.addEventListener('touchend', glide);

  function glide() {
    if (Math.abs(vX) < 0.5 && Math.abs(vY) < 0.5) return;
    vX *= 0.87; vY *= 0.87;
    cX = Math.max(-LIM_X, Math.min(LIM_X, cX + vX));
    cY = Math.max(-LIM_Y, Math.min(LIM_Y, cY + vY));
    applyPos();
    requestAnimationFrame(glide);
  }

  drawConstellations();
  window.addEventListener('resize', drawConstellations, { passive: true });
}

/* ── QUIZ ──────────────────────────────────────────── */
// IDs as they exist in HTML:
// quiz-q-num, quiz-question, quiz-options, quiz-feedback,
// quiz-next (button.quiz-next-btn), quiz-progress (inside .quiz-progress-track),
// quiz-content, quiz-result, quiz-video-reveal
// result-emoji, result-title, result-diagnosis, result-score

const QD = [
  {q:'Сколько чашек кофе — это «нормально»?',
   o:['Одна, я слежу за собой','Две — утром и после обеда','Сколько налито — столько и выпито'],c:2,
   f:'☕ Именно! Кофе не считают — его просто пьют.'},   
  {q:'Какая суперсила просыпается в тебе, когда речь заходит о любимой работе?',
   o:['Способность игнорировать сон, еду и время суток','Режим «Я сама всё сделаю быстрее и идеальнее»','Все вышеперечисленное, помноженное на бесконечность'],c:2,
   f:'💼 Её трудоголизм и перфекционизм не знают границ!'},    
  {q:'Ты заходишь в магазин «просто посмотреть». Что происходит?',
   o:['Выхожу с тем, зачем пришла','Включится режим «Вижу цель, не вижу препятствий», тарелки уже едут домой','Выхожу с новой лишней мелочью, которая «была нужна»'],c:1,
   f:'🍽️ Посуда сама себя не купит!'},  
  {q:'Какое идеальное количество сумок должно быть в гардеробе?',
   o:['Мне буквально не с чем ходить, эта последняя!','Одна базовая и одна вечерняя','Столько, чтобы можно было открыть филиал бутика прямо дома'],c:0,
   f:'👜 Правильный ответ всегда кроется в её фирменной фразе!'},  
  {q:'До встречи 20 минут. Ты...',
   o:['Уже на месте, жду','Только крашусь — успею','Выхожу прямо сейчас'],c:1,
   f:'💄 Опоздать красиво — тоже искусство!'},  
  {q:'Еда должна быть:',
   o:['Нежной и лёгкой','Сытной и домашней','Острой. Очень острой. Ещё и солёной'],c:2,
   f:'🌶 Муж страдает, но молчит. Потому что любит.'},  
  {q:'Что означает фраза «Потом-потом»?',
   o:['Я займусь этим прямо сейчас','В самый последний момент — и то не факт','Это вообще не важно'],c:1,
   f:'😄 Потом-потом — это целая философия жизни!'},     
  {q:'Если в споре ты не права, то...',
   o:['Я сразу признаю ошибку','Включается закон физики: Люба права по умолчанию','Законы логики переписываются, и я снова права'],c:2,
   f:'🐏 Бесполезно!'},        
  {q:'Какое фирменное слово звучит, когда ты включаешь своё фирменное упрямство?',
   o:['Потому что','Я так решила','Ой, всё'],c:0,
   f:'🤫 Бесполезно!'},   
  {q:'Что важнее самолёта?',
   o:['Ничего, самолёт ждать не будет','Укроп, петрушка, грибы... и работа','Красивый маникюр перед вылетом'],c:1,
   f:'✈️ Самолёт подождёт. Укроп — нет.'},  
  {q:'Сколько часов в сутки ты сидишь в Instagram?',
   o:['Я не сижу в Instagram 24 часа в сутки','Ну... иногда','Постоянно, это моя работа'],c:0,
   f:'📱 Это не Instagram — это исследование рынка.'},   
  {q:'Каков твой главный жизненный принцип?',
   o:['Всё, что ни делается — к лучшему','Живи и давай жить другим','Всруся, но не покорюся'],c:2,
   f:'💪 Это не принцип — это суперсила!'},  
  {q:'Кто здесь самая красивая, самая любимая и самая-самая?',
   o:['Я. Конечно я.','Кто бы сомневался — я.','Ну а кто ещё, как не я?'],c:-1,
   f:'💕 Правильно! Ты вообще всегда права. 💕'},
];

let qIdx = 0, qScore = 0, qDone = false;

// Element refs — matching EXACT HTML ids
const qNum      = document.getElementById('quiz-q-num');
const qQuestion = document.getElementById('quiz-question');
const qOptions  = document.getElementById('quiz-options');
const qFeedback = document.getElementById('quiz-feedback');
const qNext     = document.getElementById('quiz-next');       // button#quiz-next.quiz-next-btn
const qProgress = document.getElementById('quiz-progress');   // div.quiz-progress-fill
const qContent  = document.getElementById('quiz-content');
const qResult   = document.getElementById('quiz-result');
const qVideo    = document.getElementById('quiz-video-reveal');

function quizRender() {
  qDone = false;
  const q = QD[qIdx];
  if (qNum)      qNum.textContent      = `Вопрос ${qIdx + 1} из ${QD.length}`;
  if (qQuestion) qQuestion.textContent = q.q;
  if (qFeedback) qFeedback.textContent = '';
  if (qNext)     qNext.classList.remove('show');
  if (qProgress) qProgress.style.width = `${(qIdx / QD.length) * 100}%`;
  if (!qOptions) return;
  qOptions.innerHTML = '';
  ['А', 'Б', 'В'].forEach((letter, i) => {
    const btn = document.createElement('button');
    btn.className = 'quiz-option';
    btn.innerHTML = `<span class="opt-letter">${letter}</span><span>${q.o[i]}</span>`;
    btn.addEventListener('click', () => quizAnswer(i, btn));
    qOptions.appendChild(btn);
  });
}

function quizAnswer(idx, btn) {
  if (qDone) return;
  qDone = true;
  const q = QD[qIdx];
  qOptions.querySelectorAll('.quiz-option').forEach(b => b.classList.add('disabled'));
  if (q.c === -1 || idx === q.c) {
    btn.classList.add('correct');
    qScore++;
    if (qFeedback) qFeedback.textContent = q.f;
  } else {
    btn.classList.add('wrong');
    qOptions.querySelectorAll('.quiz-option')[q.c]?.classList.add('correct');
    if (qFeedback) qFeedback.textContent = '😅 Почти... но нет!';
  }
  if (qNext) qNext.classList.add('show');
}

qNext?.addEventListener('click', () => {
  qIdx++;
  if (qIdx < QD.length) quizRender();
  else quizFinish();
});

function quizFinish() {
  if (qProgress) qProgress.style.width = '100%';
  if (qContent)  qContent.style.display = 'none';
  if (qResult)   qResult.classList.add('show');

  const pct = qScore / QD.length;
  const [em, ti, di] = pct === 1
    ? ['🏆', 'Идеально!', 'Ты официально признана идеальной Зайкой, которая всегда права (и спорить с этим бесполезно!).']
    : pct >= 0.7
    ? ['🌹', 'Отличный результат!', 'Ты почти разгадала все свои секреты. Но где-то ты всё же поскромничала.']
    : pct >= 0.5
    ? ['☕', 'Знаешь себя... примерно!', 'Возможно, часть ответов откладывалась на потом?']
    : ['😄', 'Себя познать сложнее всего!', 'Загадочная личность. Даже ты сама — тайна.'];

  const rEmoji = document.getElementById('result-emoji');
  const rTitle = document.getElementById('result-title');
  const rDiag  = document.getElementById('result-diagnosis');
  const rScore = document.getElementById('result-score');
  if (rEmoji) rEmoji.textContent = em;
  if (rTitle) rTitle.textContent = ti;
  if (rDiag)  rDiag.textContent  = di;
  if (rScore) rScore.textContent  = `${qScore} из ${QD.length} правильно`;

  launchConfetti(5000);
  crossfade(quizAudio, mainAudio, MAIN_VOL);
  setTimeout(() => { if (qVideo) qVideo.classList.add('show'); }, 1600);
}

// Quiz audio swap — crossfade
const quizSect = document.getElementById('quiz');
if (quizSect) {
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && audioPlaying) {
      crossfade(mainAudio, quizAudio, QUIZ_VOL);
    } else if (!e.isIntersecting && audioPlaying) {
      crossfade(quizAudio, mainAudio, MAIN_VOL);
    }
  }, { threshold: 0.5 }).observe(quizSect);
}

quizRender();

/* ── 37 REASONS ────────────────────────────────────── */
const reasonsList = [
  'Потому что ты умеешь любить так глубоко и искренне, как никто другой на этой планете.',
  'За твою упрямость. Это невероятная сила, которая меняет реальность вокруг тебя.',
  'За то, что твоё «потом-потом» в итоге всегда превращается в шедевр.',
  'Потому что рядом с тобой не бывает серых будней. Каждый день — маленькое событие.',
  'За то, как загораются твои глаза, когда ты видишь охапку свежих цветов. 🌹',
  'Потому что твоя целеустремлённость и вера в успех восхищают меня каждый день.',
  'Потому что ты способна превратить любое блюдо в кулинарный праздник.',
  'За твою трогательную заботу, которую ты проявляешь даже в самых незаметных мелочах.',
  'Потому что ты бываешь невероятно нежной и хрупкой.',
  'За то, с каким священным трепетом ты создавала нашу свадьбу.',
  'За твой легендарный девиз «Всруся, но не покорюся»!',
  'Потому что рядом с тобой мир обретает яркие краски и глубокий смысл.',
  'За то, с каким удовольствием ты делаешь первый глоток утреннего горячего кофе.',
  'Потому что ты умеешь искренне радоваться простым маленьким вещам.',
  'Потому что твои болградские корни подарили тебе уникальный, завораживающий шарм.',
  'Потому что даже когда ты вредничаешь, ты остаёшься моей самой любимой девочкой.',
  'За твой фантастический трудоголизм. Ты горишь своим делом так ярко, что авиация тихо отдыхает.',
  'Потому что ты умеешь создавать неповторимый уют абсолютно везде.',
  'Потому что твоя искренняя улыбка — лучшее зрелище, которое я видел в своей жизни.',
  'Потому что мы прошли 8 лет, а я влюбляюсь в тебя всё сильнее с каждым днём.',
  'За твою внутреннюю стойкость — умение держать удар и оставаться королевой в любых ситуациях.',
  'Потому что ты вся — острое, солёное, пряное и безумно притягательное пламя.',
  'За то, что ты умеешь находить вещи, которые магически делают наш дом особенным.',
  'Потому что ты главная муза в моей жизни.',
  'Потому что твоя красота завораживает, и мне приятно осознавать, что ты — моя женщина.',
  'За редкие, но такие ценные моменты, когда ты полностью открываешь мне свою ласковую душу.',
  'Потому что само понятие «дом» привязано не к стенам, а к твоему голосу.',
  'Потому что ...',
  'За твоё умение великодушно прощать меня, даже когда я не виноват.',
  'Потому что ты — абсолютный оригинал. Нет ни одной точной копии твоей многогранной души.',
  'Потому что благодаря твоей любви и поддержке я стал намного лучше и увереннее.',
  'За твою несокрушимую внутреннюю силу. Ты никогда не опускаешь руки.',
  'Потому что даже за тысячи километров ты остаёшься моей упрямой, родной Зайкой.',
  'Потому что само слово «любовь» ассоциируется у меня исключительно с тобой.',
  'Потому что твои 37 лет — это лишь потрясающее начало нашей новой главы.',
  'Потому что... ну, ты сама знаешь. Просто за всё. Сразу. Навсегда.',
  'Потому что я люблю тебя. Без условий. Просто за то, что ты есть. ❤',
];

const rGrid = document.getElementById('reasons-grid');
reasonsList.forEach((text, i) => {
  const card = document.createElement('div');
  card.className = 'reason-card';
  card.innerHTML =
    `<div class="reason-inner">
       <div class="reason-face reason-front">
         <span class="reason-num">${i + 1}</span>
         <span class="reason-tap">нажми</span>
       </div>
       <div class="reason-face reason-back"><p>${text}</p></div>
     </div>`;
  // Simple flip only — NO petals, no DOM side effects
  card.addEventListener('click', () => card.classList.toggle('flipped'));
  rGrid?.appendChild(card);
});

/* ── CONFETTI ──────────────────────────────────────── */
const cCanvas = document.getElementById('confetti-canvas');
const cCtx    = cCanvas?.getContext('2d');
function resizeCanvas() {
  if (cCanvas) { cCanvas.width = innerWidth; cCanvas.height = innerHeight; }
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas, { passive: true });

const COLORS = ['#c17f3e','#d4a06a','#f2ede4','#8a5820','#e8d5b0'];
let cParts = [];

class Particle {
  constructor() {
    this.x = Math.random() * innerWidth; this.y = -10;
    this.w = Math.random() * 8 + 4;     this.h = this.w * 0.5;
    this.color = COLORS[Math.floor(Math.random() * COLORS.length)];
    this.rot = Math.random() * Math.PI * 2;
    this.vx = (Math.random() - 0.5) * 1.5;
    this.vy = Math.random() * 2 + 1.5;
    this.vr = (Math.random() - 0.5) * 0.12;
  }
  step() { this.x += this.vx; this.y += this.vy; this.rot += this.vr; }
  draw(ctx) {
    ctx.save(); ctx.translate(this.x, this.y); ctx.rotate(this.rot);
    ctx.fillStyle = this.color;
    ctx.fillRect(-this.w / 2, -this.h / 2, this.w, this.h);
    ctx.restore();
  }
}

function launchConfetti(ms) {
  if (!cCtx) return;
  const end = Date.now() + ms;
  const addBatch = () => { for (let i = 0; i < 4; i++) cParts.push(new Particle()); };
  addBatch();
  const timer = setInterval(addBatch, 80);
  setTimeout(() => clearInterval(timer), ms);
  (function loop() {
    cCtx.clearRect(0, 0, cCanvas.width, cCanvas.height);
    cParts = cParts.filter(p => p.y < cCanvas.height + 20);
    cParts.forEach(p => { p.step(); p.draw(cCtx); });
    if (Date.now() < end || cParts.length) requestAnimationFrame(loop);
    else cCtx.clearRect(0, 0, cCanvas.width, cCanvas.height);
  })();
}

/* ── CAPSULE ───────────────────────────────────────── */
const CAP_KEY   = 'lubasha-capsule-nova';
const capForm   = document.getElementById('capsule-form');
const capLocked = document.getElementById('capsule-locked');
const capOpen   = document.getElementById('capsule-open');
const capInput  = document.getElementById('capsule-input');
const capSave   = document.getElementById('capsule-save');
const capReset  = document.getElementById('capsule-reset');
const capMsg    = document.getElementById('capsule-message');
const capMeta   = document.getElementById('capsule-locked-meta');

function capsuleShow() {
  [capForm, capLocked, capOpen].forEach(el => { if (el) el.hidden = true; });
  const raw = localStorage.getItem(CAP_KEY);
  if (!raw) { if (capForm) capForm.hidden = false; return; }
  try {
    const d = JSON.parse(raw);
    if (Date.now() >= d.openAt) {
      if (capMsg)  capMsg.textContent = d.text;
      if (capOpen) capOpen.hidden = false;
    } else {
      if (capMeta) capMeta.textContent =
        `Откроется ${new Date(d.openAt).toLocaleDateString('ru-RU', { day:'numeric', month:'long', year:'numeric' })}`;
      if (capLocked) capLocked.hidden = false;
    }
  } catch { if (capForm) capForm.hidden = false; }
}

capSave?.addEventListener('click', () => {
  const text = capInput?.value.trim();
  if (!text) {
    if (capInput) {
      capInput.focus();
      capInput.style.borderColor = 'rgba(193,127,62,.5)';
      setTimeout(() => { capInput.style.borderColor = ''; }, 2000);
    }
    return;
  }
  localStorage.setItem(CAP_KEY, JSON.stringify({
    text, openAt: Date.now() + 365 * 24 * 60 * 60 * 1000, sealedAt: Date.now(),
  }));
  capsuleShow();
  launchConfetti(2500);
});

capReset?.addEventListener('click', () => {
  if (confirm('Переписать желание?')) { localStorage.removeItem(CAP_KEY); capsuleShow(); }
});

capsuleShow();

