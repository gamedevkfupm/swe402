(() => {
const slides = [
  {
    "id": "purpose",
    "title": "A camera decides which information reaches the player",
    "topic": "Scene → image",
    "body": "<p>A scene contains objects, materials and lights. A game camera chooses a viewpoint and maps that scene to a flat image. The Editor’s Scene view is a separate working view; Game view is the image the game camera produces.</p><p>A high view can reveal a route around a wall. A close view can show a character clearly while hiding that route. The task determines whether either composition is useful.</p>",
    "question": "Does orbiting Scene view necessarily change Game view?",
    "answer": "No. The game camera must be changed separately, for example by a one-time Align With View operation.",
    "visual": ""
  },
  {
    "id": "projection",
    "title": "Two ways to map space onto an image",
    "topic": "Perspective and orthographic",
    "body": "<p>Perspective makes equally sized distant objects appear smaller. Orthographic keeps their apparent size unchanged with depth. Both can render 3D objects. Orthographic still uses depth: a nearer opaque object can obscure a farther one.</p><p>Compare equal flat signs facing the camera at depths 5 and 10 units. In perspective, the farther sign is half as tall on screen. In orthographic, both have equal screen height. This example assumes equal real size, parallel sign faces and neither sign being clipped.</p>",
    "question": "Does orthographic mean the objects have no depth?",
    "answer": "No. It removes distance-based shrinking, not depth-dependent visibility.",
    "visual": ""
  },
  {
    "id": "fov",
    "title": "FOV is an angle, not a movement",
    "topic": "Vertical degrees",
    "body": "<p>Field of view (FOV) is the angular span of a perspective camera. Specify the axis: this lesson uses vertical FOV and a fixed 16:9 image. Smaller FOV means less of the world fits, so objects occupy more of the image.</p><p>On a plane perpendicular to the camera at depth d, visible height = 2 × d × tan(FOV/2). At 10 units, 60° shows about 11.55 vertical units and 30° shows 5.36. A flat 1-unit sign occupies about 8.7% or 18.7% of image height. These are geometric predictions, not measurements from Unity.</p>",
    "question": "If FOV narrows while camera position stays fixed, does only the nearest object enlarge?",
    "answer": "No. Both magnify by the same factor; their relative apparent-size relationship remains.",
    "visual": "<div data-camera-demo></div>"
  },
  {
    "id": "distance",
    "title": "Moving closer changes relative distances",
    "topic": "Zoom versus movement",
    "body": "<p>Take equal flat subjects at camera depths 5 and 10. Their perspective image-size ratio is 10/5 = 2. Move the camera forward by 2 units: the depths become 3 and 8, giving a ratio of 8/3 ≈ 2.67.</p><p>Changing FOV from the original position magnifies the image without changing that ratio of 2. You can match one subject’s framing with FOV or movement, yet get different background relationships. This example assumes both subjects stay in front of the camera and are not clipped.</p>",
    "question": "Why can a “zoomed” shot and a closer shot feel different even with the same character height?",
    "answer": "The camera movement changes relative distances and therefore the character/background size relationship.",
    "visual": ""
  },
  {
    "id": "size",
    "title": "Orthographic Size is half the visible height",
    "topic": "World units and aspect ratio",
    "body": "<p>Orthographic Size is half the visible vertical height in world units. Size 5 shows 10 units vertically. At aspect 16:9, width = 10 × 16/9 ≈ 17.78 units. Size 2.5 halves both spans and doubles the image height of a given object.</p><p>Size changes the projection, not the Transform scale. Moving straight forward does not create orthographic zoom, although it can cross an object or a clipping boundary.</p>",
    "question": "A 2-unit object fits in a Size-5 view. Approximately what fraction of image height does it occupy?",
    "answer": "2/10 = 20%, assuming it faces the camera, is fully visible and is not clipped.",
    "visual": ""
  },
  {
    "id": "visibility",
    "title": "Clipping and masks answer different questions",
    "topic": "Depth range and object layers",
    "body": "<p>Clipping planes bound the depth range measured along the camera’s forward direction. With Near 6 and Far 1000, a cube spanning depths 4.5–5.5 is entirely outside the range; a cube spanning 9.5–10.5 remains inside. A surface crossing a boundary is cut.</p><p>A layer is an object category. Culling Mask selects which categories a camera draws. Excluding a platform’s layer can hide its mesh from that camera while its collider still blocks motion. Neither clipping nor camera layer filtering deletes the platform.</p>",
    "question": "The object remains absent after restoring Near. What other camera setting could explain it?",
    "answer": "Its layer may still be excluded from Culling Mask. Active state and obstruction are other separate checks.",
    "visual": ""
  },
  {
    "id": "background",
    "title": "Drawing the sky is separate from illumination",
    "topic": "Connect to Lighting",
    "body": "<p>Camera Background Type controls the pixels not covered by scene geometry. Skybox draws the sky there; Solid Color fills those pixels with a chosen color. A scene that fills every pixel can hide the difference.</p><p>The Lighting environment and Light components illuminate objects. Switching a camera to Solid Color does not remove the environment lighting source. This is the same responsibility distinction used in Lecture 13: a visible bright surface and a source of illumination are not interchangeable.</p>",
    "question": "Should a blue camera background automatically tint all objects blue?",
    "answer": "No. The camera background color alone does not set their illumination.",
    "visual": ""
  },
  {
    "id": "composition",
    "title": "Match the shot to the player’s task",
    "topic": "Views and framing",
    "body": "<p>First-person places the view at the character’s viewpoint; third-person includes the character. Top-down describes an elevated direction and can use either projection. A fixed view stays in a chosen place. These categories do not prescribe one FOV or Size.</p><p>A wide shot gives context; a close-up prioritizes a subject. A low angle can emphasize height; a high angle can expose layout. A wide shot is not simply maximum FOV: distance and composition matter too. Judge a route shot by whether it reveals the route, and a character shot by its stated emphasis.</p>",
    "question": "Must a top-down view use orthographic projection?",
    "answer": "No. Viewpoint direction and projection are independent choices.",
    "visual": ""
  },
  {
    "id": "ready",
    "title": "Predict the image, then test one decision",
    "topic": "Synthesis and readiness",
    "body": "<p>Viewpoint determines where you look from. Projection determines how space becomes an image. Clipping and layer filtering determine what can be drawn, while background fills uncovered pixels. Use Game view to judge their combined result.</p><p>In practice, you will hold two identical cubes at known depths, vary one camera setting, and explain what changes. Then remove the rig and design two useful shots with the same scene contents. Your independent choices matter more than copying particular numbers.</p>",
    "question": "You need equal-sized distant markers and a view of the route. Which two decisions are separate?",
    "answer": "Choose orthographic projection for consistent marker size, then choose a viewpoint and Size that reveal the route. Neither decision guarantees the other.",
    "visual": ""
  }
];
  const key = 'unity-cameras-slide-mode';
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
  deck.innerHTML = `<div class="slide-toolbar"><label for="slideTopic">Theory before practice</label><select id="slideTopic" aria-label="Choose a theory slide">${slides.map((s, i) => `<option value="${i}">${i + 1}. ${s.title}</option>`).join('')}</select><button type="button" class="quiet-button" id="slidePractice">Start practical →</button></div><nav class="slide-controls" aria-label="Slide navigation"><button type="button" class="quiet-button" id="slidePrevious">← Previous</button><span id="slideCount" role="status" aria-live="polite" aria-atomic="true"></span><button type="button" class="quiet-button" id="slideNext">Next →</button></nav><div class="slide-surface"><p class="slide-eyebrow" id="slideTopicLabel"></p><h2 id="slideTitle" tabindex="-1"></h2><div id="slideBody"></div><div id="slideVisual"></div><details class="slide-prediction"><summary id="slideQuestion"></summary><p id="slideAnswer"></p></details></div><nav class="slide-controls slide-controls-bottom" aria-label="Slide navigation after content"><button type="button" class="quiet-button" data-slide-move="-1">← Previous</button><span class="slide-count-copy"></span><button type="button" class="quiet-button" data-slide-move="1">Next →</button></nav><p class="slide-help">Use ← / → to move between slides. Escape returns to the article. Open a question to reveal its explanation.</p>`;
  document.querySelector('.hero').before(deck);
  const get = id => document.getElementById(id);
  const save = () => { try { localStorage.setItem(key, JSON.stringify({ ...state, topic: slides[state.index].id })); } catch {} };
  function render(focus = false) {
    const s = slides[state.index];
    get('slideTitle').textContent = s.title;
    get('slideTopicLabel').textContent = `Lecture 16 / ${s.topic}`;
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
