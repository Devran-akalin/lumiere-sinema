import * as T from 'three';

// One local 18-second audio+video trailer clip per film (H.264 MP4 + stereo AAC).
// Falls back to the projector canvas if the clip cannot be played.
export function trailerPlayer(movie, screen, projector, reduced, onPause, onAudio) {
  const video = document.createElement('video');
  video.muted = false;
  video.defaultMuted = false;
  let masterVol = 0.62;
  video.volume = 0.36 * masterVol;
  video.playsInline = true;
  video.loop = true;
  video.preload = 'metadata';
  video.src = '/trailers/' + movie.id + '.mp4?v=1';

  const texture = new T.VideoTexture(video);
  texture.colorSpace = T.SRGBColorSpace;
  texture.generateMipmaps = false;

  let active = false,
    paused = false,
    failed = false,
    suspended = false,
    muted = false,
    inSeat = false,
    targetVol = 0.36 * masterVol;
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
    video.muted = muted;
    video.play().catch((error) => {
      if (ticket !== request || error.name === 'AbortError') return;
      if (error.name === 'NotAllowedError') {
        // If the browser blocks unmuted playback before a gesture, gracefully start muted.
        if (!muted) {
          muted = true;
          video.muted = true;
          onAudio?.(false);
          video.play().catch(() => {
            if (ticket !== request) return;
            paused = true;
            video.currentTime = 1.2;
            onPause(true);
          });
        } else {
          paused = true;
          video.currentTime = 1.2;
          onPause(true);
        }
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
    onAudio?.(!muted);
    sync();
  }

  function toggle() {
    if (!active) return;
    paused = !paused;
    last = performance.now();
    onPause(paused);
    sync();
  }

  function setMuted(isMuted) {
    muted = !!isMuted;
    video.muted = muted;
    onAudio?.(!muted);
    if (active && !paused && !suspended && !failed && video.paused) sync();
  }

  function toggleMute() {
    setMuted(!muted);
  }

  function setInSeat(seated) {
    inSeat = !!seated;
    targetVol = (inSeat ? 0.88 : 0.36) * masterVol;
  }

  function setVolume(v) {
    masterVol = T.MathUtils.clamp(v, 0, 1);
    targetVol = (inSeat ? 0.88 : 0.36) * masterVol;
    if (masterVol <= 0.001) {
      if (!muted) setMuted(true);
    } else {
      video.volume = targetVol;
      if (muted) setMuted(false);
    }
  }

  function suspend(value) {
    if (suspended === value) return;
    suspended = value;
    last = performance.now();
    sync();
  }

  function tick(now) {
    if (!active) return;
    const dt = Math.max(0, now - last) / 1000;
    if (!paused && !suspended) elapsed += dt;
    last = now;
    // Smoothly ramp cinema volume up when sitting in a seat, and softer in rear overview.
    if (!muted && Math.abs(video.volume - targetVol) > 0.005) {
      video.volume = T.MathUtils.clamp(video.volume + (targetVol - video.volume) * Math.min(1, dt * 4), 0, 1);
    }
    if (!failed && video.readyState >= 2 && !video.seeking) {
      use(texture);
    } else if ((failed || elapsed > 1) && screen.map === projector.texture && elapsed - painted >= 0.042) {
      projector.paint(elapsed);
      painted = elapsed;
    }
  }

  function stop() {
    active = false;
    inSeat = false;
    targetVol = 0.36 * masterVol;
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
    setMuted,
    toggleMute,
    setInSeat,
    setVolume,
    stop,
    suspend,
    tick,
    dispose,
    get paused() {
      return active ? paused : null;
    },
    get muted() {
      return muted;
    },
    get volume() {
      return masterVol;
    },
    get time() {
      return failed ? elapsed : video.currentTime;
    },
  };
}
