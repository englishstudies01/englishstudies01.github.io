{
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const mix = list => {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };

  /* Lessons open without internet (see sw.js) */
  if (window.isSecureContext && location.protocol !== "file:" && "serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");

  /* ---------- Menu ---------- */
  const menu = $(".menu"), nav = $("#nav");
  menu.addEventListener("click", () => menu.setAttribute("aria-expanded", nav.classList.toggle("open")));

  /* ---------- Voice: the browser reads English text aloud ---------- */
  const canSpeak = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
  const say = (text, rate, done = () => {}) => {
    speechSynthesis.cancel();
    hush();
    const u = new SpeechSynthesisUtterance(text), voices = speechSynthesis.getVoices();
    u.voice = voices.find(v => /en[-_]GB/i.test(v.lang)) || voices.find(v => /^en/i.test(v.lang)) || null;
    u.lang = "en-GB"; u.rate = rate;
    u.onend = () => done(true);
    u.onerror = e => done(e.error === "interrupted" || e.error === "canceled");
    say.now = u; /* keeps a reference so the end event always fires */
    speechSynthesis.speak(u);
  };
  addEventListener("pagehide", () => { if (canSpeak) speechSynthesis.cancel(); });

  /* Any element with data-say is a button that speaks */
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-say]");
    if (!b || !canSpeak) return;
    for (const x of $$(".on[data-say]")) x.classList.remove("on");
    b.classList.add("on");
    say(b.dataset.say || b.textContent, .85, () => b.classList.remove("on"));
  });

  /* Buttons that read a whole text */
  let playing = null;
  for (const b of $$("[data-read]")) {
    const label = b.textContent;
    if (!canSpeak) { b.hidden = true; continue; }
    const reset = () => { b.textContent = label; if (playing === b) playing = null; };
    b.addEventListener("click", () => {
      if (playing === b) { reset(); speechSynthesis.cancel(); return; }
      if (playing) playing.textContent = label;
      playing = b; b.textContent = "Stop";
      const lines = $$("p", document.getElementById(b.dataset.read)).map(p => p.textContent);
      const step = k => {
        if (playing !== b) return;
        if (k === lines.length) return reset();
        say(lines[k], .88, ok => { if (playing === b) ok ? step(k + 1) : reset(); });
      };
      step(0);
    });
  }

  /* ---------- Videos ---------- */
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
  const box = $("#player");
  if (box) {
    const film = $("video", box);
    document.addEventListener("click", e => {
      const b = e.target.closest("[data-id]");
      if (!b) return;
      const v = VIDEOS.find(x => x.id === b.dataset.id);
      if (canSpeak) speechSynthesis.cancel();
      hush();
      $("h2", box).textContent = v.title;
      film.poster = `assets/img/poster-${v.id}.webp`;
      film.src = `assets/video/${v.id}.mp4`;
      box.showModal();
      film.play().catch(() => {});
    });
    $("button", box).addEventListener("click", () => box.close());
    box.addEventListener("click", e => { if (e.target === box) box.close(); });
    box.addEventListener("close", () => { film.pause(); film.removeAttribute("src"); film.load(); });
  }

  /* ---------- Audio stories ---------- */
  const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const sounds = $$(".track audio");
  const hush = keep => { for (const a of sounds) if (a !== keep) a.pause(); };
  for (const t of $$(".track")) {
    const a = $("audio", t), play = $(".play", t), bar = $("input", t), slow = $("[data-slow]", t), name = $("h3", t).textContent;
    const secs = Number(t.dataset.secs);
    let at = 0; /* the place to start from before the file has loaded */
    const draw = s => {
      bar.value = s; bar.style.setProperty("--p", `${s / secs * 100}%`);
      bar.setAttribute("aria-valuetext", `${clock(s)} of ${clock(secs)}`);
      $(".clock", t).textContent = `${clock(s)} / ${clock(secs)}`;
    };
    const go = s => {
      s = Math.min(Math.max(s, 0), secs);
      if (a.readyState) a.currentTime = s; else at = s;
      draw(s);
    };
    a.controls = false; $(".deck", t).hidden = false; draw(0);
    a.addEventListener("loadedmetadata", () => { if (at) a.currentTime = at; at = 0; });
    a.addEventListener("timeupdate", () => { if (!at) draw(Math.min(a.currentTime, secs)); });
    a.addEventListener("play", () => {
      if (canSpeak) speechSynthesis.cancel();
      hush(a); t.classList.add("on"); play.setAttribute("aria-label", `Pause ${name}`);
    });
    a.addEventListener("pause", () => { t.classList.remove("on"); play.setAttribute("aria-label", `Play ${name}`); });
    a.addEventListener("ended", () => go(0));
    a.addEventListener("error", () => { $(".clock", t).textContent = "The sound did not load. Check your internet and try again."; });
    play.addEventListener("click", () => {
      if (!a.paused) return a.pause();
      if (a.error) a.load();
      a.play().catch(() => {});
    });
    bar.addEventListener("input", () => go(Number(bar.value)));
    $("[data-back]", t).addEventListener("click", () => go(Number(bar.value) - 10));
    slow.addEventListener("click", () => {
      const on = slow.getAttribute("aria-pressed") !== "true";
      slow.setAttribute("aria-pressed", on);
      a.defaultPlaybackRate = a.playbackRate = on ? .75 : 1;
    });
  }

  /* ---------- Quizzes ---------- */
  /* make() gives the list of questions. The answer is a function that starts again with a new list. */
  const quiz = (el, make) => {
    let list = make(), n = 0, score = 0;
    const ask = focus => {
      const q = list[n];
      el.innerHTML = `${list.length > 1 ? `<p class="count">Question ${n + 1} of ${list.length}</p>` : ""}<p class="ask" tabindex="-1">${q.q}</p>
        <div class="opts">${q.o.map((t, i) => `<button class="opt" data-i="${i}"><i>${"ABCD"[i]}</i>${t}</button>`).join("")}</div>
        <div class="fb" aria-live="polite"></div>`;
      if (focus) $(".ask", el).focus({ preventScroll: true });
    };
    el.addEventListener("click", e => {
      const opt = e.target.closest(".opt");
      if (opt) {
        const q = list[n], ok = Number(opt.dataset.i) === q.right;
        if (ok) score++;
        $$(".opt", el).forEach((o, i) => { o.disabled = true; if (i === q.right) o.classList.add("yes"); });
        if (!ok) opt.classList.add("no");
        $(".fb", el).innerHTML = `<strong>${ok ? "Correct!" : "Not quite."}</strong>${q.why}${list.length > 1 ? `<br>
          <button class="btn navy" data-next>${n + 1 < list.length ? "Next question" : "See my score"}</button>` : ""}`;
        $("[data-next]", el)?.focus({ preventScroll: true });
      } else if (e.target.closest("[data-next]")) {
        if (++n < list.length) return ask(true);
        el.innerHTML = `<p class="ask" tabindex="-1">Your score: ${score} out of ${list.length}</p>
          <p>${score === list.length ? "Perfect. Now say the correct answers out loud." : "A mistake is not the end. It is a step. Try again and beat your score."}</p>
          <div class="row"><button class="btn navy" data-again>Try again</button></div>`;
        $(".ask", el).focus({ preventScroll: true });
      } else if (e.target.closest("[data-again]")) { list = make(); n = score = 0; ask(true); }
    });
    ask();
    return () => { list = make(); n = score = 0; ask(); };
  };
  for (const el of $$("[data-quiz]")) quiz(el, () => QUIZZES[el.dataset.quiz]);

  /* ---------- Vocabulary ---------- */
  const bold = t => t.replace(/\*(.+?)\*/g, "<b>$1</b>"), bare = t => t.replaceAll("*", "");
  const hear = w => canSpeak ? `<button class="hear" data-say="${w[0]}. ${bare(w[3])}" aria-label="Listen to ${w[0]}"></button>` : "";
  /* Which word has this meaning? The two wrong answers come from the same topic. */
  const meaning = (w, topic) => {
    const o = mix([w, ...mix(topic.words.filter(x => x !== w)).slice(0, 2)]);
    return { q: `Which word means “${w[2]}”?`, o: o.map(x => x[0]), right: o.indexOf(w), why: bold(w[3]) };
  };
  const vocab = $("#vocab");
  if (vocab) {
    const chips = $(".chips", vocab), pick = () => WORDS.find(t => "#" + t.id === location.hash) || WORDS[0];
    let topic = pick();
    chips.innerHTML = WORDS.map(t => `<button data-t="${t.id}">${t.name}</button>`).join("");
    const draw = () => {
      if (canSpeak) speechSynthesis.cancel();
      for (const c of chips.children) c.setAttribute("aria-pressed", c.dataset.t === topic.id);
      $(".topic", vocab).textContent = topic.name;
      $(".sub", vocab).textContent = topic.text;
      $(".words", vocab).innerHTML = topic.words.map(w => `
        <li><div class="w"><div><strong>${w[0]}</strong><small>${w[1]}</small></div>${hear(w)}</div><p>${w[2]}</p><em>${bold(w[3])}</em></li>`).join("");
    };
    draw();
    const again = quiz($("#wordquiz"), () => mix(topic.words).slice(0, 6).map(w => meaning(w, topic)));
    const change = t => { if (t !== topic) { topic = t; draw(); again(); } };
    chips.addEventListener("click", e => {
      const b = e.target.closest("button");
      if (!b) return;
      history.replaceState(null, "", "#" + b.dataset.t);
      change(pick());
    });
    addEventListener("hashchange", () => change(pick()));
  }

  /* ---------- Word of the day: the same word for everyone, a new one at midnight ---------- */
  const today = $("#today");
  if (today) {
    const now = new Date(), day = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 864e5;
    const of = d => { const t = WORDS[d % WORDS.length]; return [t.words[Math.floor(d / WORDS.length) % t.words.length], t]; };
    const [w, t] = of(day);
    $(".day", today).innerHTML = `<h2>Word of the day</h2>
      <p class="sub">${now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}</p>
      <div class="w"><div><strong>${w[0]}</strong><small>${w[1]}</small></div>${hear(w)}</div>
      <p class="means">${w[2]}</p><p class="eg">${bold(w[3])}</p>
      <a class="more" href="vocabulary.html#${t.id}">More words about ${t.name.toLowerCase()}</a>`;
    quiz($("#recall"), () => [meaning(...of(day - 1))]);
    today.hidden = false;
  }

  /* ---------- Shadowing ---------- */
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
      const turn = ok => {
        if (me !== run) return;
        go.disabled = true; go.textContent = "Your turn";
        msg.textContent = ok ? "Say it out loud now." : "No voice on this browser. Read the sentence out loud.";
        timer = setTimeout(() => {
          go.disabled = false; go.textContent = "Listen again";
          msg.textContent = i === SENTENCES.length - 1 ? "Great job! See you next time." : "Ready? Go to the next sentence.";
        }, 1800 + SENTENCES[i].length * 60);
      };
      if (!canSpeak) return turn(false);
      msg.textContent = "Listen…";
      say(SENTENCES[i], .85, turn);
    });
    prev.addEventListener("click", () => { i--; show(); });
    next.addEventListener("click", () => { i++; show(); });
    show();
  }

  /* ---------- Listen and write ---------- */
  const dic = $("#dictation");
  if (dic) {
    const form = $("form", dic), input = $("input", dic), out = $(".fb", dic), next = $("[data-nextline]", dic);
    const plain = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, "").replace(/[^a-z0-9 ]/g, " ").trim().split(/\s+/);
    let i = 0;
    const show = () => {
      $(".count", dic).textContent = `Sentence ${i + 1} of ${DICTATION.length}`;
      input.value = ""; out.textContent = "";
      next.textContent = i === DICTATION.length - 1 ? "Start again" : "Next sentence";
    };
    for (const b of $$("[data-rate]", dic)) b.addEventListener("click", () => {
      if (canSpeak) say(DICTATION[i], Number(b.dataset.rate), ok => { if (!ok) out.textContent = "No voice on this browser. Try another browser to hear the sentence."; });
      else out.textContent = "No voice on this browser. Try another browser to hear the sentence.";
      input.focus({ preventScroll: true });
    });
    form.addEventListener("submit", e => {
      e.preventDefault();
      const mine = plain(input.value), words = DICTATION[i].split(" ");
      if (!mine[0]) { out.textContent = "Listen first, then write what you hear."; return; }
      const same = plain(DICTATION[i]).join(" ") === mine.join(" ");
      out.innerHTML = `<strong>${same ? "Correct!" : "Almost. The red words are missing or different."}</strong><p class="line"></p>`;
      const line = $(".line", out);
      for (const w of words) {
        const s = document.createElement("span");
        s.textContent = w + " ";
        if (!mine.includes(plain(w)[0])) s.className = "bad";
        line.append(s);
      }
    });
    next.addEventListener("click", () => { i = (i + 1) % DICTATION.length; show(); input.focus({ preventScroll: true }); });
    show();
  }

  /* ---------- Introduce yourself ---------- */
  const intro = $("#intro");
  if (intro) {
    const draw = () => {
      const v = id => $("#" + id).value.trim();
      const text = `Hello! My name is ${v("i-name") || "Sara"}. I am from ${v("i-from") || "Morocco"}. I live in ${v("i-city") || "Agadir"}. I like ${v("i-like") || "music"}. Nice to meet you!`;
      $("#i-text").textContent = text;
      $("#i-say").dataset.say = text;
    };
    intro.addEventListener("input", draw);
    intro.addEventListener("submit", e => e.preventDefault());
    draw();
  }

  /* ---------- Games: clapping and popping bubbles after a right answer ---------- */
  const clap = $(".game") && new Audio("assets/audio/clap.mp3");
  const cheer = () => {
    clap.currentTime = 0;
    clap.play().catch(() => {}); /* no sound without internet */
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    $(".bubbles")?.remove();
    const box = document.createElement("div"), some = (a, b) => a + Math.random() * (b - a);
    box.className = "bubbles"; box.setAttribute("aria-hidden", "true");
    box.innerHTML = Array.from({ length: 24 }, (_, n) =>
      `<i style="left:${(n * 7 % 24 + some(.1, .9)) / 24 * 100}%;top:${some(12, 78)}%;font-size:${some(30, 74)}px;animation-delay:${some(0, 1.1)}s;color:${["#c7061c", "#ffc83b", "#2f6fe0", "#19a65a"][n % 4]}"></i>`).join("");
    document.body.append(box);
    setTimeout(() => box.remove(), 2800);
  };

  /* ---------- Game: match the pairs ---------- */
  const pairs = $("#pairs");
  if (pairs) {
    const board = $(".board", pairs), info = $(".info", pairs);
    let open = [], left = 0, moves = 0, wait = false;
    const start = () => {
      const six = mix(PICTURES).slice(0, 6);
      open = []; left = 6; moves = 0; wait = false;
      board.innerHTML = mix(six.flatMap(([w, p]) => [{ w, t: p, k: "pic" }, { w, t: w, k: "word" }]))
        .map((c, n) => `<button class="tile" data-w="${c.w}" data-t="${c.t}" data-k="${c.k}" aria-label="Card ${n + 1}, closed"></button>`).join("");
      info.textContent = "Find a picture and its word.";
    };
    const face = (b, up) => {
      b.classList.toggle("up", up); b.classList.toggle(b.dataset.k, up);
      b.textContent = up ? b.dataset.t : "";
      b.setAttribute("aria-label", up ? (b.dataset.k === "pic" ? "Picture of " + b.dataset.w : b.dataset.w) : "Closed card");
    };
    board.addEventListener("click", e => {
      const b = e.target.closest(".tile");
      if (!b || wait || b.classList.contains("up")) return;
      face(b, true); open.push(b);
      if (open.length < 2) return;
      moves++;
      const [x, y] = open; open = [];
      if (x.dataset.w === y.dataset.w) {
        x.classList.add("done"); y.classList.add("done"); left--;
        if (canSpeak) say(x.dataset.w, .85);
        if (!left) cheer();
        info.textContent = left ? `Yes, “${x.dataset.w}”! ${left} to find.` : `Well done! You found all the pairs in ${moves} moves.`;
      } else {
        wait = true; info.textContent = "Not a pair. Try again.";
        setTimeout(() => { if (x.isConnected) { face(x, false); face(y, false); wait = false; } }, 1000);
      }
    });
    $("[data-new]", pairs).addEventListener("click", start);
    start();
  }

  /* ---------- Games: put the letters / the words in order ---------- */
  const order = (el, items, split, glue, clue) => {
    if (!el) return;
    const slot = $(".slot", el), pool = $(".pool", el), info = $(".info", el), next = $("[data-nextline]", el);
    let i = 0, set = mix(items);
    const check = () => {
      const got = [...slot.children].map(b => b.textContent).join(glue), want = split(set[i]).join(glue);
      el.classList.remove("win", "lose");
      if (pool.children.length) { info.textContent = ""; return; }
      const ok = got === want;
      el.classList.add(ok ? "win" : "lose");
      info.textContent = ok ? "Correct!" : "Not yet. Tap a piece to send it back.";
      if (ok) { cheer(); for (const b of slot.children) b.disabled = true; if (canSpeak) say(want, .85); }
    };
    const show = () => {
      const parts = split(set[i]);
      let m = mix(parts);
      for (let t = 0; m.join(glue) === parts.join(glue) && t < 9; t++) m = mix(parts);
      $(".count", el).textContent = `${i + 1} of ${set.length}`;
      $(".clue", el).textContent = clue(set[i]);
      slot.replaceChildren(); pool.replaceChildren(...m.map(t => { const b = document.createElement("button"); b.className = "piece"; b.textContent = t; return b; }));
      check();
    };
    el.addEventListener("click", e => {
      const b = e.target.closest(".piece");
      if (!b) return;
      (b.parentNode === pool ? slot : pool).append(b);
      check();
      if (!b.disabled) b.focus({ preventScroll: true });
    });
    next.addEventListener("click", () => { if (++i === set.length) { i = 0; set = mix(items); } show(); });
    show();
  };
  order($("#scramble"), SCRAMBLE, x => [...x[0]], "", x => x[1]);
  order($("#builder"), BUILDER, x => x.split(" "), " ", () => "Make a correct sentence.");

  /* ---------- Level test ---------- */
  const seen = v => { try { return v ? localStorage.setItem("level", v) : localStorage.getItem("level"); } catch { return "off"; } };
  /* The welcome box opens once, on the first visit to the home page */
  const welcome = $("#welcome");
  if (welcome?.showModal && !seen() && !location.hash) {
    welcome.addEventListener("close", () => seen("skip"));
    welcome.addEventListener("click", e => { if (e.target === welcome || e.target.closest("button")) welcome.close(); else if (e.target.closest("a")) seen("skip"); });
    welcome.showModal();
  }
  const test = $("#test");
  if (test) {
    let at, n, right, set, log;
    const ask = focus => {
      const q = set[n], o = [...mix(q.slice(1)), "I don’t know"], done = at * 4 + n;
      test.innerHTML = `<p class="count">Question ${done + 1}</p><div class="meter" aria-hidden="true"><i style="width:${done / LEVELS.length / 4 * 100}%"></i></div>
        <p class="ask" tabindex="-1">${q[0].replace("___", '<span class="gap"><span>blank</span></span>')}</p>
        <div class="opts">${o.map((t, i) => `<button class="opt" data-a="${t}"><i>${"ABCD"[i]}</i>${t}</button>`).join("")}</div>`;
      if (focus) $(".ask", test).focus({ preventScroll: true });
    };
    const level = () => { set = mix(LEVELS[at].ask); n = right = 0; };
    const start = focus => { at = 0; log = []; level(); ask(focus); };
    const finish = () => {
      const l = LEVELS[at], bad = log.filter(x => x[1] !== x[0][1]);
      seen(l.id);
      test.innerHTML = `<p class="count">Your level is about</p><p class="ask got" tabindex="-1"><b>${l.id}</b> ${l.name}</p><p>${l.text}</p>
        <ol class="steps" aria-label="All levels">${LEVELS.map(x => `<li${x === l ? ' class="on" aria-current="true"' : ""}>${x.id}</li>`).join("")}</ol>
        <div class="go">${l.go.map(([h, t], i) => `<a class="btn${i ? " line" : ""}" href="${h}">${t}</a>`).join("")}</div>
        ${bad.length ? `<details><summary>See my mistakes (${bad.length})</summary><ul>${bad.map(([q]) => `<li>${q[0].includes("___") ? q[0].replace("___", `<b>${q[1]}</b>`) : `${q[0]} <b>${q[1]}</b>`}</li>`).join("")}</ul></details>` : ""}
        <p class="note">This is a quick guide, not an official test. <button data-again>Take it again</button></p>`;
      $(".got", test).focus({ preventScroll: true });
      test.scrollIntoView({ block: "center" });
    };
    test.addEventListener("click", e => {
      if (e.target.closest("[data-again]")) return start(true);
      const b = e.target.closest(".opt");
      if (!b) return;
      log.push([set[n], b.dataset.a]);
      if (b.dataset.a === set[n][1]) right++;
      if (++n < 4) return ask(true);
      /* Three right answers out of four open the next level */
      if (right < 3 || at === LEVELS.length - 1) return finish();
      at++; level(); ask(true);
    });
    start();
  }
}
