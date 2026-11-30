(() => {
  const players = new Map();
  let youtubeApi;

  function loadYouTube() {
    if (window.YT?.Player) return Promise.resolve(window.YT);
    if (!youtubeApi) {
      youtubeApi = new Promise((resolve, reject) => {
        const previous = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = () => {
          previous?.();
          resolve(window.YT);
        };
        const script = document.createElement('script');
        script.src = 'https://www.youtube.com/iframe_api';
        script.addEventListener('error', reject, { once: true });
        document.head.append(script);
      });
    }
    return youtubeApi;
  }

  function pauseOtherPlayers(except) {
    players.forEach(player => {
      if (player !== except) player.pauseVideo?.();
    });
  }

  async function mount(panel) {
    const container = panel.querySelector('.official-video');
    if (container.dataset.mounted) return;
    container.dataset.mounted = 'true';
    const error = panel.querySelector('.video-error');
    const message = 'The embedded video is unavailable. Open the official video using the link below.';
    try {
      const api = await loadYouTube();
      const frame = document.createElement('iframe');
      frame.title = container.dataset.title;
      frame.allow = 'encrypted-media; fullscreen; picture-in-picture';
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      const parameters = new URLSearchParams({
        enablejsapi: '1', playsinline: '1', start: container.dataset.start,
      });
      if (location.origin !== 'null') parameters.set('origin', location.origin);
      frame.src = `https://www.youtube-nocookie.com/embed/${container.dataset.youtube}?${parameters}`;
      container.append(frame);
      new api.Player(frame, {
        events: {
          onReady(event) {
            const player = event.target;
            players.set(panel, player);
            if (player.getAvailablePlaybackRates().includes(2)) player.setPlaybackRate(2);
            new ResizeObserver(() => {
              if (!frame.getClientRects().length) player.pauseVideo();
            }).observe(frame);
          },
          onStateChange(event) {
            if (event.data !== api.PlayerState.PLAYING) return;
            pauseOtherPlayers(event.target);
            document.querySelectorAll('article video').forEach(video => video.pause());
          },
          onError() { error.textContent = message; },
        },
      });
    } catch {
      container.removeAttribute('data-mounted');
      error.textContent = message;
    }
  }

  const thumbnails = [...document.querySelectorAll('.video-thumb')];
  thumbnails.forEach(button => {
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    button.addEventListener('click', () => {
      const open = panel.hidden;
      panel.hidden = !open;
      button.setAttribute('aria-expanded', String(open));
      if (open) mount(panel);
      else players.get(panel)?.pauseVideo();
    });
  });
  document.getElementById('proToggle').addEventListener('click', () => {
    thumbnails.forEach(button => {
      const panel = document.getElementById(button.getAttribute('aria-controls'));
      panel.hidden = true;
      button.setAttribute('aria-expanded', 'false');
      players.get(panel)?.pauseVideo();
    });
  });
  document.querySelectorAll('article video').forEach(video => {
    video.addEventListener('play', () => pauseOtherPlayers());
  });
})();
