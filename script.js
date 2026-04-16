const body = document.body;
const intro = document.getElementById('intro');
const openExperience = document.getElementById('openExperience');
const pulseMessage = document.getElementById('pulseMessage');
const finalTrigger = document.getElementById('finalTrigger');
const messagePopup = document.getElementById('messagePopup');
const soundToggle = document.getElementById('soundToggle');
const toggleCinema = document.getElementById('toggleCinema');
const cinemaScreen = document.getElementById('cinemaScreen');
const memoryVideo = document.getElementById('memoryVideo');
const constellation = document.getElementById('constellation');
const secretMessage = document.getElementById('secretMessage');
const revealElements = document.querySelectorAll('.reveal');
const chapterCards = document.querySelectorAll('[data-card]');
const tiltCards = document.querySelectorAll('[data-tilt]');
const stars = document.getElementById('stars');

body.classList.add('intro-locked');

const popupMessages = [
  'Ты не просто вдохновляешь. Ты меняешь внутреннюю погоду.',
  'Есть люди, которых встречаешь однажды, а чувствуешь очень глубоко.',
  'Рядом с тобой даже обычный момент ощущается редким.',
  'Некоторые чувства не кричат. Они светятся.'
];

let popupTimer = 0;
let secretClicks = 0;
let audioEnabled = true;
let audioCtx;
let ambientGain;
let ambientOsc;

function createStars() {
  const total = window.innerWidth < 720 ? 36 : 64;
  stars.innerHTML = '';

  for (let i = 0; i < total; i += 1) {
    const star = document.createElement('span');
    star.className = 'star';
    star.style.left = `${Math.random() * 100}%`;
    star.style.top = `${Math.random() * 100}%`;
    star.style.animationDelay = `${Math.random() * 5}s`;
    star.style.opacity = `${0.35 + Math.random() * 0.6}`;
    star.style.transform = `scale(${0.65 + Math.random() * 1.2})`;
    stars.appendChild(star);
  }
}

function showPopup(text) {
  window.clearTimeout(popupTimer);
  messagePopup.textContent = text;
  messagePopup.classList.add('is-visible');

  popupTimer = window.setTimeout(() => {
    messagePopup.classList.remove('is-visible');
  }, 3200);
}

function ensureAudio() {
  if (audioCtx) {
    return;
  }

  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) {
    audioEnabled = false;
    soundToggle.textContent = 'sound: unsupported';
    return;
  }

  audioCtx = new Context();
  ambientGain = audioCtx.createGain();
  ambientGain.gain.value = 0.028;
  ambientGain.connect(audioCtx.destination);

  ambientOsc = audioCtx.createOscillator();
  const secondary = audioCtx.createOscillator();
  const beat = audioCtx.createOscillator();
  const beatGain = audioCtx.createGain();

  ambientOsc.type = 'sine';
  ambientOsc.frequency.value = 174;
  secondary.type = 'triangle';
  secondary.frequency.value = 261.63;
  beat.type = 'sine';
  beat.frequency.value = 0.12;
  beatGain.gain.value = 0.018;

  const master = audioCtx.createGain();
  master.gain.value = 0.9;
  master.connect(ambientGain);

  ambientOsc.connect(master);
  secondary.connect(master);
  beat.connect(beatGain);
  beatGain.connect(ambientGain.gain);

  ambientOsc.start();
  secondary.start();
  beat.start();

  setInterval(() => {
    if (!audioCtx || !audioEnabled) {
      return;
    }

    const now = audioCtx.currentTime;
    ambientOsc.frequency.linearRampToValueAtTime(174 + Math.random() * 18, now + 3);
    secondary.frequency.linearRampToValueAtTime(220 + Math.random() * 70, now + 3);
  }, 2800);
}

function resumeAudio() {
  ensureAudio();
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

function playClickTone() {
  if (!audioEnabled || !audioCtx) {
    return;
  }

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(540, audioCtx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(220, audioCtx.currentTime + 0.18);
  gain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.08, audioCtx.currentTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.2);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + 0.22);
}

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
      }
    });
  },
  { threshold: 0.18 }
);

revealElements.forEach((element) => revealObserver.observe(element));

openExperience.addEventListener('click', () => {
  body.classList.remove('intro-locked');
  intro.classList.remove('intro--active');
  resumeAudio();
  playClickTone();
  showPopup('Этот сайт оживает только после твоего касания.');
});

pulseMessage.addEventListener('click', () => {
  resumeAudio();
  playClickTone();
  const message = popupMessages[Math.floor(Math.random() * popupMessages.length)];
  showPopup(message);
});

finalTrigger.addEventListener('click', () => {
  resumeAudio();
  playClickTone();
  showPopup('Самое важное здесь не дизайн и не анимации. Самое важное здесь - чувство, ради которого всё это сделано.');
});

chapterCards.forEach((card) => {
  const trigger = card.querySelector('.chapter-card__trigger');
  trigger.addEventListener('click', () => {
    const isOpen = card.classList.contains('is-open');
    chapterCards.forEach((item) => {
      item.classList.remove('is-open');
      item.querySelector('.chapter-card__trigger').setAttribute('aria-expanded', 'false');
    });

    if (!isOpen) {
      card.classList.add('is-open');
      trigger.setAttribute('aria-expanded', 'true');
      resumeAudio();
      playClickTone();
    }
  });
});

async function enableVideoMode() {
  const source = memoryVideo.querySelector('source');
  if (!source || !source.getAttribute('src')) {
    showPopup('Видео не найдено. Добавь файл memory.mp4 в папку пример 4.');
    return false;
  }

  memoryVideo.hidden = false;
  cinemaScreen.classList.add('cinema-screen--video');

  try {
    await memoryVideo.play();
    showPopup('Видео-режим активирован.');
    return true;
  } catch (error) {
    showPopup('Браузер заблокировал автозапуск. Нажми по видео ещё раз.');
    return true;
  }
}

function enableAnimationMode() {
  memoryVideo.pause();
  memoryVideo.hidden = true;
  cinemaScreen.classList.remove('cinema-screen--video');
  showPopup('Анимационный режим активирован.');
}

let cinemaIsVideo = false;
toggleCinema.addEventListener('click', async () => {
  resumeAudio();
  playClickTone();

  if (!cinemaIsVideo) {
    const activated = await enableVideoMode();
    cinemaIsVideo = activated;
  } else {
    enableAnimationMode();
    cinemaIsVideo = false;
  }
});

constellation.addEventListener('click', () => {
  resumeAudio();
  playClickTone();
  secretClicks += 1;

  if (secretClicks >= 3) {
    secretMessage.classList.add('is-visible');
    showPopup('Скрытое сообщение найдено.');
    constellation.disabled = true;
  } else {
    showPopup(`Ещё ${3 - secretClicks} касания.`);
  }
});

soundToggle.addEventListener('click', async () => {
  resumeAudio();

  if (!audioCtx) {
    return;
  }

  if (audioEnabled) {
    audioEnabled = false;
    ambientGain.gain.value = 0;
    soundToggle.textContent = 'sound: off';
    soundToggle.setAttribute('aria-pressed', 'false');
    return;
  }

  audioEnabled = true;
  ambientGain.gain.value = 0.028;
  if (audioCtx.state === 'suspended') {
    await audioCtx.resume();
  }
  playClickTone();
  soundToggle.textContent = 'sound: on';
  soundToggle.setAttribute('aria-pressed', 'true');
});

tiltCards.forEach((card) => {
  card.addEventListener('pointermove', (event) => {
    const rect = card.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    const rotateY = (px - 0.5) * 10;
    const rotateX = (0.5 - py) * 10;
    card.style.transform = `perspective(1200px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
  });

  card.addEventListener('pointerleave', () => {
    card.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg)';
  });
});

window.addEventListener('resize', createStars);
createStars();
