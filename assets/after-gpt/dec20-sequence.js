(() => {
  const project = document.getElementById('after-gpt');
  const grid = project.querySelector('.agMoments');
  const clips = Array.from(grid.querySelectorAll('[data-shot]'), tile => ({
    tile, video: tile.querySelector('video'), alt: tile.querySelector('.agFramesAlt'),
    length: Number(tile.dataset.frames), passes: Number(tile.dataset.passes)
  }));
  let current = 0, hovered = -1, passesLeft = clips[0].passes;
  let visible = !('IntersectionObserver' in window);
  let running = false, useFrames = false, timer, paintId, start, elapsed = 0;
  let generation = 0;
  const play = document.getElementById('ag-playback');
  let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function setPlayback(value) {
    paused = value;
    play.textContent = paused ? 'Play sequence' : 'Pause sequence';
    sync();
  }
  play.addEventListener('click', () => setPlayback(!paused));
  const active = () => clips[current];
  const next = () => (current + 1) % clips.length;
  const available = () => !paused && visible && !project.hidden && !document.hidden && !document.querySelector('dialog[open]');

  function stop(reset) {
    const {video, tile} = active();
    ++generation;
    if (running && useFrames) elapsed = performance.now() - start;
    running = false;
    clearTimeout(timer);
    cancelAnimationFrame(paintId);
    video.pause();
    video.loop = false;
    tile.classList.remove('playing', 'usingFrames');
    if (reset) {
      elapsed = 0;
      if (video.readyState) video.currentTime = 0;
    }
  }

  function select(index) {
    stop(true);
    current = index;
    passesLeft = active().passes;
    sync();
  }
  function ended() {
    if (hovered === current || --passesLeft > 0) selectAgain();
    else select(next());
  }
  function selectAgain() {
    stop(true);
    sync();
  }

  // On a blocked play request or decode failure use frames from this same edit.
  function playFrames() {
    const {tile, alt, length} = active();
    alt.style.backgroundImage = 'url("' + tile.dataset.sheet + '")';
    tile.classList.add('usingFrames');
    start = performance.now() - elapsed;
    function step() {
      const frame = (performance.now() - start) * 30 / 1000;
      if (frame >= length) return ended();
      const cell = Math.floor(frame / 2);
      alt.style.backgroundPosition = (cell % 8 * 100 / 7) + '% ' + (Math.floor(cell / 8) * 100 / 7) + '%';
      tile.style.setProperty('--progress', frame / length);
      timer = setTimeout(step, Math.ceil((Math.min(2 * cell + 2, length) - frame) * 1000 / 30));
    }
    step();
  }
  function fallback() {
    if (useFrames) return;
    stop(true);
    useFrames = true;
    for (const {video} of clips) {
      if (!video.hasAttribute('src')) continue;
      video.removeAttribute('src');
      video.load();
    }
    sync();
  }
  function prepare(video) {
    if (!video.hasAttribute('src')) {
      video.muted = true;
      video.preload = 'auto';
      video.src = video.dataset.src;
    }
  }
  function sync() {
    if (!available()) {
      if (running) stop(false);
      return;
    }
    if (running) return;
    running = true;
    if (useFrames) return playFrames();
    const {video} = active();
    const token = ++generation;
    video.loop = hovered === current;
    prepare(video);
    video.play().catch(() => {
      if (token === generation && running) fallback();
    });
  }
  function progress() {
    const {tile, video, length} = active();
    tile.style.setProperty('--progress', Math.min(1, video.currentTime * 30 / length));
    paintId = requestAnimationFrame(progress);
  }

  clips.forEach(({tile, video}, index) => {
    video.addEventListener('playing', () => {
      if (useFrames || !running || index !== current) return;
      tile.classList.add('playing');
      cancelAnimationFrame(paintId);
      progress();
      prepare(clips[next()].video);
    });
    video.addEventListener('ended', () => {
      if (running && !useFrames && current === index && video.ended) ended();
    });
    video.addEventListener('error', () => {
      if (running && current === index) fallback();
    });
    tile.addEventListener('pointerenter', event => {
      if (event.pointerType === 'touch') return;
      hovered = index;
      if (current !== index) select(index);
      if (!useFrames) video.loop = true;
    });
    function release() {
      if (hovered !== index) return;
      hovered = -1;
      video.loop = false;
      if (index === current) passesLeft = 1;
    }
    tile.addEventListener('pointerleave', release);
    tile.addEventListener('pointercancel', release);
  });

  if (!visible) new IntersectionObserver(entries => {
    visible = entries[entries.length - 1].isIntersecting;
    sync();
  }).observe(grid);
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pageshow', sync);
  const observer = new MutationObserver(sync);
  observer.observe(project, {attributes:true, attributeFilter:['hidden']});
  for (const dialog of document.querySelectorAll('dialog')) {
    observer.observe(dialog, {attributes:true, attributeFilter:['open']});
  }
  setPlayback(paused);
})();
