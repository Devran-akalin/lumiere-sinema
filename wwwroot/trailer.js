import * as T from 'three';

// One local, silent clip per film. Keep the projector canvas as a fallback
// for browsers without VP8 support or if the clip cannot be read.
export function trailerPlayer(movie, screen, projector, reduced, onPause) {
  const video = document.createElement('video');
  video.muted = video.defaultMuted = true;
  video.playsInline = true;
  video.loop = true;
  video.preload = 'metadata';
  video.src = '/trailers/' + movie.id + '.webm';
  const texture = new T.VideoTexture(video);
  texture.colorSpace = T.SRGBColorSpace;
  texture.generateMipmaps = false;
  let active = false,
    paused = false,
    failed = false,
    suspended = false;
  let elapsed = 0,
    last = 0,
    painted = -1,
    request = 0;
  function use(map) {
    if (screen.map === map) return;
    screen.map = map;
    screen.needsUpdate = true;
  }
  function fallback() {
    failed = true;
    video.pause();
    use(projector.texture);
    painted = -1;
  }
  video.addEventListener('error', fallback);
  function sync() {
    const ticket = ++request;
    if (!active || suspended || paused || failed) {
      video.pause();
      return;
    }
    video.play().catch((error) => {
      if (ticket !== request || error.name === 'AbortError') return;
      if (error.name === 'NotAllowedError') {
        paused = true;
        video.currentTime = 1.2;
        onPause(true);
      } else fallback();
    });
  }
  function begin(now) {
    active = true;
    paused = reduced.matches;
    elapsed = paused ? 1.2 : 0;
    last = now;
    painted = -1;
    if (!failed) video.currentTime = elapsed;
    onPause(paused);
    sync();
  }
  function toggle() {
    if (!active) return;
    paused = !paused;
    last = performance.now();
    onPause(paused);
    sync();
  }
  function suspend(value) {
    if (suspended === value) return;
    suspended = value;
    last = performance.now();
    sync();
  }
  function tick(now) {
    if (!active) return;
    if (!paused && !suspended) elapsed += Math.max(0, now - last) / 1000;
    last = now;
    if (!failed && video.readyState >= 2 && !video.seeking) {
      use(texture);
    } else if ((failed || elapsed > 1) && screen.map === projector.texture && elapsed - painted >= 0.042) {
      projector.paint(elapsed);
      painted = elapsed;
    }
  }
  function stop() {
    active = false;
    sync();
    use(projector.texture);
    projector.paint(-1);
    onPause(null);
  }
  function dispose() {
    active = false;
    sync();
    use(projector.texture);
    video.removeEventListener('error', fallback);
    video.removeAttribute('src');
    video.load();
    texture.dispose();
  }
  return {
    begin,
    toggle,
    stop,
    suspend,
    tick,
    dispose,
    get paused() {
      return active ? paused : null;
    },
    get time() {
      return failed ? elapsed : video.currentTime;
    },
  };
}
