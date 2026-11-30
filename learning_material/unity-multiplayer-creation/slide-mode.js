/* Self-contained theory; prompts are ungraded. */
(() => {
  const slides = [
  {
    "id": "two-views",
    "title": "Two players see the same game",
    "topic": "Networked play",
    "body": "<p>In the prefab exercises, a single game made an object during Play mode. Here two game instances each load the scene and each draw their own Game view. When a second player arrives, both views should show two cubes. When that player moves, both views should show the orange cube’s new position.</p><p>Each game instance runs its own input, script and camera. They exchange information about the game world. That lets the cameras look different while the underlying positions agree.</p>",
    "question": "If one instance zooms its camera in, must the other see the same zoom?",
    "answer": "No. The two cameras render independently. Positions can agree while the framing differs."
  },
  {
    "id": "roles",
    "title": "A host is a server and a player",
    "topic": "Host, client and transport",
    "body": "<p>A server coordinates the shared game. A client connects to it and plays. In this lab the host runs both roles in one instance. Player 2 runs as a client. Netcode for GameObjects (NGO) manages connected players and networked GameObjects. Unity Transport carries their messages.</p><p>The two instances run on one computer. The loopback address <code>127.0.0.1</code> refers to the current computer, and the port identifies where the host is listening. Another computer using that same address reaches itself.</p>",
    "visual": "<ul class=\"network-roles\" aria-label=\"Roles in the two-instance example\"><li><strong>Main Editor</strong> runs the host (server plus blue player).</li><li><strong>Player 2</strong> runs a client (orange player).</li><li><strong>Unity Transport</strong> carries their traffic through the loopback address on this computer.</li></ul>",
    "question": "Which instance must start listening before the second can join?",
    "answer": "The host. Its server role receives the new client’s connection."
  },
  {
    "id": "spawn",
    "title": "One network object can have two copies",
    "topic": "Prefab, spawn and identity",
    "body": "<p>A prefab is a reusable object definition. A player prefab is the definition the server uses when a player connects. To spawn means to create a live object during the game. A Network Object component gives NGO an identity to associate one player with its copies on the connected instances.</p><p>With two connections, the host and client each see a copy of blue and a copy of orange. Joining adds the orange player. Leaving removes that player from the shared game.</p>",
    "question": "If both views show orange, have two different orange players joined?",
    "answer": "No. Both views have a copy of the same network object for the same connection."
  },
  {
    "id": "owner",
    "title": "Ownership decides which copy reads the keyboard",
    "topic": "Owner-only input",
    "body": "<p>Ownership associates a spawned object with a particular connected player. The movement script exists on both copies of both players. A check for local ownership makes one cube respond to keyboard input in each instance.</p><p>In Player 2’s window, orange is locally owned. Blue is visible but owned by the other participant. When Player 2 presses W, only orange should read that input and move upward locally.</p>",
    "question": "What would several copies do if all of them read the same keyboard without an ownership check?",
    "answer": "Several local copies could try to move on one key press. Ownership allows each instance to move only its own cube."
  },
  {
    "id": "authority",
    "title": "Authority decides which position is shared",
    "topic": "Owner and Server authority",
    "body": "<p>Synchronization updates the copies in other instances. A Network Transform component shares Transform values such as position. Authority decides which instance may publish those values.</p><p>With Owner authority, Player 2 can publish orange’s new position. With Server authority, the server publishes orange’s position. If only the client runs orange’s input and movement code, the server copy never receives an instruction to move. Looking at the host’s copy reveals whether orange’s movement was shared.</p>",
    "question": "Why can blue still move in both views after changing the authority to Server?",
    "answer": "The host is both blue’s owner and the server. It can read blue’s keyboard input and publish the position from the same instance."
  },
  {
    "id": "session",
    "title": "A join code helps players find the same game",
    "topic": "Session membership",
    "body": "<p>A managed session groups players and helps them establish a connection. The host creates it, and the other player uses a list or a code to select that same session. The session matches the two players to a game. NGO still handles the spawned objects and their positions.</p><p>In the lab, both instances know the same address and port in advance. In Unity’s widget demo the UI provides a way to find and enter the same session.</p>",
    "question": "If two people each create their own session, will their cubes be shared?",
    "answer": "They are in two different groups. One player must join the other’s session before their games can share player state."
  },
  {
    "id": "ready",
    "title": "Test connection, ownership and synchronization",
    "topic": "Readiness for practice",
    "body": "<p>Connect two instances and look for two players in both views. Change the active input window and identify which cube moves. Compare the other view to determine whether that move was shared. Use this sequence to separate problems with joining, input and synchronization.</p>",
    "question": "Both views show orange, and orange moves only in Player 2’s view. Which part should you investigate first?",
    "answer": "The position is changing locally and the object has spawned. Check which copy may publish the position and which position axes are synchronized."
  }
];
  const key = 'unity-multiplayer-creation-slide-mode';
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
    get('slideTopicLabel').textContent = `Lecture 18 / ${s.topic}`;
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
