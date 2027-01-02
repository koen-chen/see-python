'use strict';
(function initSeePythonPlayer() {
  const canvas = document.querySelector('canvas');
  const gate = document.getElementById('playGate');
  const btnPlay = document.getElementById('btnPlay');
  const btnMute = document.getElementById('btnMute');
  const btnSpeed = document.getElementById('btnSpeed');
  const scrub = document.getElementById('scrub');
  const timeEl = document.getElementById('timeEl');

  const audio = new Audio('./mix.mp3');
  audio.preload = 'auto';

  const speeds = [1, 1.25, 1.5];
  let speedIdx = 0;
  let rafId = 0;
  let hideTimer = 0;
  let isSeeking = false;
  let dur = window.DUR || (window.VO ? window.VO.dur : 180);

  const fmt = (sec) => {
    const s = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(s / 60);
    return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  };

  const iconPlay = '<svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor"><path d="M4 2.5v11l9.5-5.5z"/></svg>';
  const iconPause = '<svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor"><rect x="3.5" y="2.5" width="3.3" height="11" rx="1"/><rect x="9.2" y="2.5" width="3.3" height="11" rx="1"/></svg>';
  const iconVol = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>';
  const iconMute = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>';

  function showControls(persist) {
    document.body.classList.add('controls-visible');
    clearTimeout(hideTimer);
    if (!persist && !audio.paused) {
      hideTimer = setTimeout(() => {
        if (!audio.paused) document.body.classList.remove('controls-visible');
      }, 2400);
    }
  }

  function syncUI(sec) {
    const t = Math.max(0, Math.min(dur, sec));
    if (!isSeeking) scrub.value = String(t);
    timeEl.textContent = `${fmt(t)} / ${fmt(dur)}`;
    btnPlay.innerHTML = audio.paused ? iconPlay : iconPause;
    btnMute.innerHTML = audio.muted ? iconMute : iconVol;
    btnSpeed.textContent = `${speeds[speedIdx]}x`;
  }

  function drawFrame(sec) {
    if (typeof window.render === 'function') window.render(sec);
    syncUI(sec);
  }

  function loop() {
    drawFrame(audio.currentTime);
    if (!audio.paused && !audio.ended) {
      rafId = requestAnimationFrame(loop);
    }
  }

  function startPlay() {
    if (audio.ended || audio.currentTime >= dur - 0.1) audio.currentTime = 0;
    audio.playbackRate = speeds[speedIdx];
    audio.play().then(() => {
      gate.hidden = true;
      cancelAnimationFrame(rafId);
      loop();
      showControls(false);
    }).catch(() => {
      gate.hidden = false;
      showControls(true);
    });
  }

  function togglePlay() {
    if (audio.paused) startPlay();
    else {
      audio.pause();
      cancelAnimationFrame(rafId);
      drawFrame(audio.currentTime);
      showControls(true);
    }
  }

  gate.addEventListener('click', startPlay);
  btnPlay.addEventListener('click', (e) => { e.stopPropagation(); togglePlay(); });
  canvas.addEventListener('click', togglePlay);
  btnMute.addEventListener('click', (e) => {
    e.stopPropagation();
    audio.muted = !audio.muted;
    syncUI(audio.currentTime);
    showControls(false);
  });
  btnSpeed.addEventListener('click', (e) => {
    e.stopPropagation();
    speedIdx = (speedIdx + 1) % speeds.length;
    audio.playbackRate = speeds[speedIdx];
    syncUI(audio.currentTime);
    showControls(false);
  });

  scrub.addEventListener('input', () => {
    isSeeking = true;
    const sec = Number(scrub.value);
    audio.currentTime = sec;
    drawFrame(sec);
    showControls(true);
  });
  scrub.addEventListener('change', () => {
    isSeeking = false;
    showControls(false);
  });

  audio.addEventListener('ended', () => {
    cancelAnimationFrame(rafId);
    drawFrame(dur);
    gate.hidden = false;
    showControls(true);
  });

  document.addEventListener('mousemove', () => showControls(false));
  document.addEventListener('touchstart', () => showControls(false), { passive: true });
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) togglePlay(); }
    else if (e.code === 'KeyR') { audio.currentTime = 0; startPlay(); }
    else if (e.code === 'ArrowRight') { audio.currentTime = Math.min(dur, audio.currentTime + 5); drawFrame(audio.currentTime); showControls(false); }
    else if (e.code === 'ArrowLeft') { audio.currentTime = Math.max(0, audio.currentTime - 5); drawFrame(audio.currentTime); showControls(false); }
  });

  Promise.resolve(window.__ready).then(() => {
    dur = window.DUR || (window.VO ? window.VO.dur : 180);
    scrub.max = String(dur);
    drawFrame(0);
    showControls(true);
    // Attempt autoplay inside dialog; if blocked by browser policy, play gate stays visible on Frame 0 cover.
    startPlay();
  });
})();
