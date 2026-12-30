{
  const $ = (s, el = document) => el.querySelector(s);

  /* Mobile menu */
  const menu = $(".menu"), nav = $("#nav");
  menu.addEventListener("click", () => {
    menu.setAttribute("aria-expanded", nav.classList.toggle("open"));
  });

  /* Video grid and player */
  const grid = $("#vids");
  if (grid) {
    const max = Number(grid.dataset.max) || VIDEOS.length;
    const draw = type => {
      grid.innerHTML = VIDEOS.filter(v => !type || v.type === type).slice(0, max).map(v => `
        <li><button class="vid" data-id="${v.id}">
          <figure><img src="assets/img/poster-${v.id}.webp" alt="" width="450" height="800" loading="lazy"><span class="dur">${v.time}</span></figure>
          <h3>${v.title}</h3><p>${v.text}</p>
        </button></li>`).join("");
    };
    draw("");

    const box = $("#player"), film = $("video", box);
    grid.addEventListener("click", e => {
      const b = e.target.closest(".vid");
      if (!b) return;
      const v = VIDEOS.find(x => x.id === b.dataset.id);
      $("h2", box).textContent = v.title;
      film.poster = `assets/img/poster-${v.id}.webp`;
      film.src = `assets/video/${v.id}.mp4`;
      box.showModal();
      film.play().catch(() => {});
    });
    $("button", box).addEventListener("click", () => box.close());
    box.addEventListener("click", e => { if (e.target === box) box.close(); });
    box.addEventListener("close", () => { film.pause(); film.removeAttribute("src"); film.load(); });

    const chips = $("#chips");
    if (chips) {
      chips.innerHTML = ["", ...new Set(VIDEOS.map(v => v.type))]
        .map(t => `<button data-t="${t}" aria-pressed="${!t}">${t || "All"}</button>`).join("");
      chips.addEventListener("click", e => {
        const b = e.target.closest("button");
        if (!b) return;
        for (const c of chips.children) c.setAttribute("aria-pressed", c === b);
        draw(b.dataset.t);
      });
    }
  }

  /* Quiz */
  const quiz = $("#quiz");
  if (quiz) {
    let n = 0, score = 0;
    const ask = focus => {
      const q = QUESTIONS[n];
      quiz.innerHTML = `<p class="ask" tabindex="-1">Question ${n + 1} of ${QUESTIONS.length}</p>
        <div class="opts">${[q.a, q.b].map((t, i) => `<button class="opt" data-i="${i}"><i>${"AB"[i]}</i>${t}</button>`).join("")}</div>
        <div class="fb" aria-live="polite"></div>`;
      if (focus) $(".ask", quiz).focus({ preventScroll: true });
    };
    quiz.addEventListener("click", e => {
      const opt = e.target.closest(".opt");
      if (opt) {
        const q = QUESTIONS[n], ok = Number(opt.dataset.i) === q.right;
        if (ok) score++;
        quiz.querySelectorAll(".opt").forEach((o, i) => { o.disabled = true; if (i === q.right) o.classList.add("yes"); });
        if (!ok) opt.classList.add("no");
        $(".fb", quiz).innerHTML = `<strong>${ok ? "Correct!" : "Not quite."}</strong>${q.why}<br>
          <button class="btn navy" data-next>${n + 1 < QUESTIONS.length ? "Next question" : "See my score"}</button>`;
        $("[data-next]", quiz).focus({ preventScroll: true });
      } else if (e.target.closest("[data-next]")) {
        if (++n < QUESTIONS.length) return ask(true);
        quiz.innerHTML = `<p class="ask" tabindex="-1">Your score: ${score} out of ${QUESTIONS.length}</p>
          <p>${score === QUESTIONS.length ? "Perfect. Now try saying the correct sentences out loud." : "A mistake is not the end. It is a step. Try again and beat your score."}</p>
          <div class="row"><button class="btn navy" data-again>Try again</button></div>`;
        $(".ask", quiz).focus({ preventScroll: true });
      } else if (e.target.closest("[data-again]")) { n = score = 0; ask(true); }
    });
    ask();
  }

  /* Read text aloud with the browser's own English voice */
  const canSpeak = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
  const say = (text, rate, done) => {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const voices = speechSynthesis.getVoices();
    u.voice = voices.find(v => /en[-_]GB/i.test(v.lang)) || voices.find(v => /^en/i.test(v.lang)) || null;
    u.lang = "en-GB";
    u.rate = rate;
    u.onend = () => done(true);
    u.onerror = e => done(false, e.error);
    say.now = u; /* keeps a reference so the end event always fires */
    speechSynthesis.speak(u);
  };

  /* Shadowing */
  const card = $("#shadow");
  if (card) {
    const go = $(".go", card), prev = $("[data-prev]", card), next = $("[data-nextline]", card), msg = $(".msg", card);
    let i = 0, timer = 0, run = 0;
    const show = () => {
      run++; clearTimeout(timer);
      if (canSpeak) speechSynthesis.cancel();
      $(".n", card).textContent = `Sentence ${i + 1} of ${SENTENCES.length}`;
      $(".say", card).textContent = SENTENCES[i];
      go.disabled = false; go.textContent = "Listen"; msg.textContent = "";
      prev.disabled = i === 0; next.disabled = i === SENTENCES.length - 1;
    };
    go.addEventListener("click", () => {
      const me = ++run;
      const turn = () => {
        if (me !== run) return;
        go.disabled = true; go.textContent = "Your turn";
        msg.textContent = "Say it out loud now.";
        timer = setTimeout(() => {
          go.disabled = false; go.textContent = "Listen again";
          msg.textContent = i === SENTENCES.length - 1 ? "Great job! See you next time." : "Ready? Go to the next sentence.";
        }, 1800 + SENTENCES[i].length * 60);
      };
      if (!canSpeak) { turn(); msg.textContent = "No voice on this browser. Read the sentence out loud."; return; }
      msg.textContent = "Listen…";
      say(SENTENCES[i], .85, ok => {
        if (me !== run) return;
        turn();
        if (!ok) msg.textContent = "No voice on this browser. Read the sentence out loud.";
      });
    });
    prev.addEventListener("click", () => { i--; show(); });
    next.addEventListener("click", () => { i++; show(); });
    show();
  }

  /* Listen buttons on the stories page */
  let playing = null;
  document.querySelectorAll("[data-read]").forEach(b => {
    if (!canSpeak) { b.hidden = true; return; }
    const reset = () => { b.textContent = "Listen to the story"; if (playing === b) playing = null; };
    b.addEventListener("click", () => {
      if (playing === b) { speechSynthesis.cancel(); return reset(); }
      if (playing) playing.textContent = "Listen to the story";
      playing = b; b.textContent = "Stop";
      const lines = [...document.getElementById(b.dataset.read).querySelectorAll("p")].map(p => p.textContent);
      const step = k => {
        if (playing !== b) return;
        if (k === lines.length) return reset();
        say(lines[k], .9, ok => { if (playing === b) ok ? step(k + 1) : reset(); });
      };
      step(0);
    });
  });
  addEventListener("pagehide", () => { if (canSpeak) speechSynthesis.cancel(); });
}
