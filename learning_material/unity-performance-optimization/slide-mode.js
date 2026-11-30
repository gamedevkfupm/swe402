/* Self-contained theory; prompts are ungraded. */
(() => {
  const slides = [
  {
    "id": "result",
    "title": "The arena does less work for the same result",
    "topic": "The result",
    "body": "<p>The scene has 240 blue drones that turn toward nearby beacons. The orange pulses appear, travel and expire on a schedule. Across all our tests the workload and rules stay fixed. The goal is to improve the cost of running the scene without changing how it works.</p><p>A profiler measures how much time or memory different work uses. See the arena first, then decide which measurements would prove that it is lighter.</p>",
    "visual": "<figure class=\"slide-figure\"><img src=\"assets/drone-arena.webp\" alt=\"Optimized desktop arena with blue drones and orange pulses across a floor grid\"><figcaption>Actual Unity 6.3 desktop player.</figcaption></figure>",
    "question": "What would an arena with half as many drones reveal about these code changes?",
    "answer": "Changing the drone count tests a smaller workload. To quantify the effect of the code changes, compare two runs with the same drone count."
  },
  {
    "id": "budget",
    "title": "A frame target gives you a time budget",
    "topic": "Frame budget",
    "body": "<p>FPS means frames per second. Divide 1,000 milliseconds by the target FPS to find the time available per frame. At 60 FPS the budget is about 16.7 ms. At 30 FPS it is 33.3 ms.</p><p>Suppose two independent tasks take 7 ms and 5 ms in the same main thread, with no overlap. Together they use 12 ms. With a 60 FPS goal that leaves about 4.7 ms on that thread for its remaining work.</p>",
    "question": "One frame takes 18 ms. Does it meet a 60 FPS budget?",
    "answer": "No. The time available at 60 FPS is approximately 16.7 ms per frame."
  },
  {
    "id": "markers",
    "title": "A marker locates a cost within a frame",
    "topic": "Time and allocations",
    "body": "<p>The CPU runs scripts and prepares much of the scene’s work. The GPU draws the image. A CPU marker labels a region of code, such as <code>Arena.TargetScan</code>, for the Profiler. Measure the time spent in the marker in milliseconds.</p><p>A managed allocation reserves memory for a C# object such as a temporary array. The garbage collector later reclaims memory the program has stopped using. GC Alloc shows bytes allocated during the selected frame. High allocation can put pressure on future frames, even when the current frame has no collection pause.</p>",
    "question": "A marker has 20 KB of GC Alloc. Has a garbage collection pause been proved?",
    "answer": "No. That reading tells you how much managed memory was allocated. A collection is a separate event."
  },
  {
    "id": "cache",
    "title": "Cache membership and keep the behavior current",
    "topic": "Repeated search work",
    "body": "<p>A cache stores a result so you can use it again. This arena creates 64 beacons and keeps them for the run. Asking Unity to rediscover all of them 240 times each frame costs time and creates temporary arrays. Each drone can read the same stored list while still calculating which beacon is nearest to its current position.</p><p>The cached list answers which beacons exist. The distance calculation answers which one is nearest now.</p>",
    "question": "A drone crosses from one beacon to another. What must still run?",
    "answer": "The nearest-beacon calculation must use the drone’s current position. The cached membership is still valid."
  },
  {
    "id": "pool",
    "title": "An expired pulse can become a new pulse",
    "topic": "Object pooling",
    "body": "<p>An object pool lends a ready object and takes it back after use. Consider a pulse moving across the floor. After its lifetime expires, the arena deactivates it. On a later spawn, the arena takes that object from the pool and sets its new origin, movement and expiration.</p><p>At 120 pulses per second and two seconds of lifetime, roughly 240 pulses must still be active at steady load. The pool helps the game avoid repeatedly creating and destroying them. It keeps objects available in memory.</p>",
    "question": "What would happen if reuse reset position but kept an expired timer?",
    "answer": "The pulse would start in the right place and expire almost immediately. All per-use state needs a reset."
  },
  {
    "id": "assets",
    "title": "Measure texture size and check the camera view",
    "topic": "Texture memory and rendering",
    "body": "<p>A texture is an image sampled by a material. Its runtime footprint depends on imported dimensions and GPU format, among other settings. A 2,048 × 2,048 image has sixteen times the base pixels of a 512 × 512 image. The smallest readable floor grid from the game camera is a sensible choice for this scene.</p><p>A draw call is a command to draw geometry. Reducing texture dimensions can save memory even if the number of draw calls does not change. Look at each measure in its own units.</p>",
    "question": "If the image on disk uses fewer bytes after PNG compression, does GPU texture memory necessarily shrink?",
    "answer": "No. The target can import both files at the same dimensions and GPU format, using the same runtime memory."
  },
  {
    "id": "target",
    "title": "A build result belongs to a target and a workload",
    "topic": "Deployment and readiness",
    "body": "<p>Begin with a baseline, the first measured run. Change one cause and repeat the same scenario. Then run a desktop development build to see the scene in a player. A browser or phone has different limits, so it needs its own measurement.</p><p>Before starting the practical, be ready to say what you will hold constant, what code or asset you will change, and which measure should respond.</p>",
    "question": "On the same machine, allocations fall after removing repeated lookups. What else do you verify?",
    "answer": "Verify that CPU time is measured with the same settings and that the drones still choose and face their nearest beacons with the same active workload."
  }
];
  const key = 'unity-performance-optimization-slide-mode';
  let state = { enabled: false, index: 0 };
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved) {
      const legacyTopics = slides.map(slide => slide.id);
      const topic = saved.topic || legacyTopics[saved.index];
      state = { enabled: saved.enabled === true, index: Math.max(0, slides.findIndex(slide => slide.id === topic)) };
    }
  } catch { /* The walkthrough also works without storage. */ }
  let articleScroll = 0;
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.id = 'slideToggle';
  toggle.className = 'quiet-button';
  toggle.setAttribute('role', 'switch');
  toggle.setAttribute('aria-label', 'Slide mode');
  toggle.setAttribute('aria-controls', 'theorySlides');
  document.querySelector('.site-actions').prepend(toggle);

  const deck = document.createElement('section');
  deck.id = 'theorySlides';
  deck.className = 'theory-slides';
  deck.setAttribute('aria-label', 'Theory slides');
  deck.innerHTML = `<div class="slide-toolbar"><label for="slideTopic">Theory before practice</label><select id="slideTopic" aria-label="Choose a theory slide">${slides.map((s, i) => `<option value="${i}">${i + 1}. ${s.topic}</option>`).join('')}</select><button type="button" class="quiet-button" id="slidePractice">Start practical →</button></div><nav class="slide-controls" aria-label="Slide navigation"><button type="button" class="quiet-button" id="slidePrevious">← Previous</button><span id="slideCount" role="status" aria-live="polite" aria-atomic="true"></span><button type="button" class="quiet-button" id="slideNext">Next →</button></nav><div class="slide-surface"><p class="slide-eyebrow" id="slideTopicLabel"></p><h2 id="slideTitle" tabindex="-1"></h2><div id="slideBody"></div><div id="slideVisual"></div><details class="slide-prediction"><summary id="slideQuestion"></summary><p id="slideAnswer"></p></details></div><nav class="slide-controls slide-controls-bottom" aria-label="Slide navigation after content"><button type="button" class="quiet-button" data-slide-move="-1">← Previous</button><span class="slide-count-copy"></span><button type="button" class="quiet-button" data-slide-move="1">Next →</button></nav><p class="slide-help">Use ← / → to move between slides. Escape returns to the article. Open a question to reveal its explanation.</p>`;
  document.querySelector('.hero').before(deck);
  const get = id => document.getElementById(id);
  const save = () => { try { localStorage.setItem(key, JSON.stringify({ ...state, topic: slides[state.index].id })); } catch {} };
  function render(focus = false) {
    const s = slides[state.index];
    get('slideTitle').textContent = s.title;
    get('slideTopicLabel').textContent = `Lecture 19 / ${s.topic}`;
    get('slideBody').innerHTML = s.body;
    get('slideVisual').innerHTML = s.visual || '';
    document.dispatchEvent(new Event('lesson-slide-render'));
    get('slideQuestion').textContent = `Think it through: ${s.question}`;
    get('slideAnswer').textContent = s.answer;
    deck.querySelector('details').open = false;
    get('slideCount').textContent = `${state.index + 1} / ${slides.length}`;
    get('slideTopic').value = state.index;
    deck.querySelector('.slide-count-copy').textContent = get('slideCount').textContent;
    deck.querySelector('[data-slide-move="-1"]').disabled = state.index === 0;
    deck.querySelector('[data-slide-move="1"]').disabled = state.index === slides.length - 1;
    get('slidePrevious').disabled = state.index === 0;
    get('slideNext').disabled = state.index === slides.length - 1;
    save();
    if (focus) get('slideTitle').focus({ preventScroll: true });
  }
  function setMode(enabled, focus = true) {
    if (enabled && !state.enabled) articleScroll = window.scrollY;
    state.enabled = enabled;
    document.body.classList.toggle('slide-mode', enabled);
    deck.hidden = !enabled;
    toggle.setAttribute('aria-checked', String(enabled));
    toggle.innerHTML = `Slide mode <span>${enabled ? 'On' : 'Off'}</span>`;
    if (enabled) document.querySelectorAll('video').forEach(video => video.pause());
    save();
    if (!focus) return;
    if (enabled) { window.scrollTo({ top: 0, behavior: 'instant' }); get('slideTitle').focus({ preventScroll: true }); }
    else { window.scrollTo({ top: articleScroll, behavior: 'instant' }); toggle.focus({ preventScroll: true }); }
  }
  function move(index) {
    state.index = Math.max(0, Math.min(slides.length - 1, index));
    render(true);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
  toggle.addEventListener('click', () => setMode(!state.enabled));
  get('slidePrevious').addEventListener('click', () => move(state.index - 1));
  get('slideNext').addEventListener('click', () => move(state.index + 1));
  get('slideTopic').addEventListener('change', event => move(Number(event.target.value)));
  get('slidePractice').addEventListener('click', () => {
    setMode(false, false);
    const target = get('preparation');
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
    target.scrollIntoView({ behavior: 'instant' });
  });
  deck.addEventListener('click', event => {
    const navigation = event.target.closest('[data-slide-move]');
    if (navigation) { move(state.index + Number(navigation.dataset.slideMove)); return; }
  });
  deck.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.target.closest('select,input,textarea,[contenteditable]')) return;
    const moves = { ArrowRight: state.index + 1, ArrowLeft: state.index - 1, Home: 0, End: slides.length - 1 };
    if (event.key === 'Escape') { event.preventDefault(); setMode(false); }
    else if (event.key in moves) { event.preventDefault(); move(moves[event.key]); }
  });
  render();
  setMode(state.enabled, false);
})();
