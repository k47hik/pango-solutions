// The one place to set the address the contact form and the footer use.
const CONTACT_EMAIL = "info@pangoinds.com";
// The contact form is delivered to this inbox by FormSubmit (info@ forwarding did not receive its activation mail).
const FORM_TO = "pangoinds@gmail.com";

document.getElementById("year").textContent = new Date().getFullYear();

document.querySelectorAll(".mail-link").forEach((a) => {
  a.textContent = CONTACT_EMAIL;
  a.href = "mailto:" + CONTACT_EMAIL;
});

// Tables: on phones styles.css lays each table row out as a grid, and some browsers then stop announcing a
// table. Stating the roles keeps the rows and their column headers announced at every width.
document.querySelectorAll(".table-wrap table").forEach((table) => {
  table.setAttribute("role", "table");
  table.querySelectorAll("thead, tbody").forEach((group) => group.setAttribute("role", "rowgroup"));
  table.querySelectorAll("tr").forEach((row) => row.setAttribute("role", "row"));
  table.querySelectorAll("th").forEach((cell) => cell.setAttribute("role", "columnheader"));
  table.querySelectorAll("td").forEach((cell) => cell.setAttribute("role", "cell"));
});

// Phone menu (980 px and below). The button comes before the links, so Tab goes from it into the open menu.
// Escape closes the menu and puts focus back on the button; a chosen link, a tap outside the header, or focus
// moving on past the menu closes it too.
const burger = document.getElementById("burger");
const links = document.getElementById("links");
const menuOpen = () => links.classList.contains("open");
function setMenu(open) {
  links.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", String(open));
}
burger.addEventListener("click", () => setMenu(!menuOpen()));
links.addEventListener("click", (e) => {
  if (menuOpen() && e.target.closest("a")) setMenu(false);
});
function leaveMenu(e) {
  const to = e.relatedTarget;
  if (menuOpen() && to && to !== burger && !links.contains(to)) setMenu(false);
}
links.addEventListener("focusout", leaveMenu);
burger.addEventListener("focusout", leaveMenu);
document.addEventListener("pointerdown", (e) => {
  if (menuOpen() && !e.target.closest(".nav")) setMenu(false);
});
window.addEventListener("pageshow", (e) => {
  if (e.persisted) setMenu(false); // never come Back to an open menu
});

// Skip link: <main> takes focus only when the skip link sends it there, so a click on its text does not
// pull focus (and the next Tab) back to the top of the page.
const skipTarget = document.getElementById("main");
document.querySelector(".skip").addEventListener("click", () => {
  skipTarget.setAttribute("tabindex", "-1");
  skipTarget.addEventListener("blur", () => skipTarget.removeAttribute("tabindex"), { once: true });
});
// A click or tap inside <main> drops that tabindex first, so focus leaves <main> and the next Tab goes on
// from the click point, not from the top of the content.
skipTarget.addEventListener("pointerdown", () => skipTarget.removeAttribute("tabindex"));

// Products menu (wider than 980 px): it opens on hover or focus. Escape hides it until the pointer and the
// focus have both left it (styles.css: .drop.shut): moving only one of them away does not bring it back.
const wide = window.matchMedia("(min-width: 981px)");
const drops = [...document.querySelectorAll(".drop")];
drops.forEach((drop) => {
  drop.addEventListener("mouseleave", () => {
    if (!drop.contains(document.activeElement)) drop.classList.remove("shut");
  });
  drop.addEventListener("focusout", (e) => {
    if (!drop.contains(e.relatedTarget) && !drop.matches(":hover")) drop.classList.remove("shut");
  });
});
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if (menuOpen()) {
    setMenu(false);
    burger.focus();
    return;
  }
  if (!wide.matches) return;
  drops.forEach((drop) => {
    if (!drop.matches(":hover, :focus-within")) return;
    drop.classList.add("shut");
    if (drop.contains(document.activeElement)) drop.querySelector("a").focus();
  });
});

// Contact form: the message is posted to FormSubmit, which emails it to FORM_TO; the page stays open.
const form = document.getElementById("form");
if (form) {
  const note = document.getElementById("form-note");
  const asks = { name: "your name", email: "a valid email", case: "a few lines about the case" };
  const needed = [...form.querySelectorAll("[required]")];
  // While "Your case" is empty, the box grows to show the whole example message (its placeholder).
  const caseBox = form.elements.case;
  const fitCase = () => {
    if (caseBox.value) return;
    caseBox.style.height = "";
    const border = caseBox.offsetHeight - caseBox.clientHeight;
    if (caseBox.scrollHeight > caseBox.clientHeight) caseBox.style.height = caseBox.scrollHeight + border + "px";
  };
  fitCase();
  document.fonts?.ready.then(fitCase); // measured again in the web font
  window.addEventListener("resize", fitCase);
  // Tab in the empty box takes the example as real text, with the name and company already typed above;
  // the next Tab moves on as usual.
  caseBox.addEventListener("keydown", (e) => {
    if (e.key !== "Tab" || e.shiftKey || caseBox.value) return;
    e.preventDefault();
    const name = form.elements.name.value.trim();
    const company = form.elements.company.value.trim();
    const sign = [name || "[Name]", company].filter(Boolean).join(", ");
    caseBox.value = caseBox.placeholder.replace("[Name], [Company]", sign);
    caseBox.style.height = "";
    caseBox.style.height = caseBox.scrollHeight + caseBox.offsetHeight - caseBox.clientHeight + "px";
    const at = caseBox.value.indexOf("[Name]");
    if (at >= 0) caseBox.setSelectionRange(at, at + 6); // still to fill in: selected, ready to type over
    else caseBox.setSelectionRange(caseBox.value.length, caseBox.value.length);
    caseBox.dispatchEvent(new Event("input", { bubbles: true }));
  });
  // Mark each wrong field (aria-invalid, described by the note) and name only those fields in the note.
  const check = () => {
    const missing = [];
    needed.forEach((el) => {
      if (el.checkValidity()) {
        el.removeAttribute("aria-invalid");
        el.removeAttribute("aria-describedby");
      } else {
        el.setAttribute("aria-invalid", "true");
        el.setAttribute("aria-describedby", "form-note");
        missing.push(asks[el.name]);
      }
    });
    const last = missing.pop();
    const text = last ? `Please fill in ${missing.length ? missing.join(", ") + " and " : ""}${last}.` : "";
    note.classList.remove("ok");
    if (note.textContent !== text) note.textContent = text; // the status region speaks only when the words change
    return !last;
  };
  // Once a send has been tried, every change re-checks, so a fixed field loses its mark at once.
  form.addEventListener("input", () => {
    if (form.classList.contains("tried")) check();
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    form.classList.add("tried");
    if (!check()) {
      form.reportValidity();
      return;
    }
    const d = Object.fromEntries(new FormData(form));
    if (d._honey) return; // a bot filled the hidden field
    d._subject = `Website enquiry: ${d.topic}`;
    d._replyto = d.email;
    const button = form.querySelector('button[type="submit"]');
    const label = button.textContent;
    button.disabled = true;
    button.textContent = "Sending…";
    // The relay can take half a minute to answer: say so, and give up after a minute.
    note.classList.add("ok");
    note.textContent = "Sending your message…";
    const slow = setTimeout(() => {
      note.textContent = "Still sending. This can take up to a minute; please keep this page open.";
    }, 8000);
    const stop = new AbortController();
    const giveUp = setTimeout(() => stop.abort(), 60000);
    fetch(`https://formsubmit.co/ajax/${FORM_TO}`, {
      method: "POST",
      signal: stop.signal,
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(d),
    })
      .then((r) => r.json())
      .then((r) => {
        if (String(r.success) !== "true") throw new Error(r.message || "not sent");
        form.reset();
        fitCase();
        form.classList.remove("tried");
        note.classList.add("ok"); // a confirmation, shown in ink
        note.textContent =
          "Thank you for contacting Pango Industrial Solutions. We have received your message, and a member of our team will contact you shortly.";
      })
      .catch(() => {
        note.classList.remove("ok");
        note.textContent = `The message could not be sent. Please write to ${CONTACT_EMAIL} instead.`;
      })
      .finally(() => {
        clearTimeout(slow);
        clearTimeout(giveUp);
        button.disabled = false;
        button.textContent = label;
      });
  });
}

// Animations: each one is a run of solved frames, one image per frame, played by this script so it
// behaves the same in every browser. They always start by themselves and the home figure always
// slides, also when the system asks for reduced motion (owner's decision, 2026-11-17): the
// simulations are the content of the site, not decoration.
const calm = false;

function makePlayer(img) {
  const data = img.dataset.frames ? img.dataset : img.closest("figure").dataset;
  const count = Number(data.frames);
  const slow = Number(data.slow || 0);
  const step = Number(data.ms || 95); // ms a frame stays; a slow replay (a conversation) sets data-ms
  const hold = Number(data.hold || 1400); // ms on the last frame
  const url = (k) => `${data.base}${String(k).padStart(3, "0")}.webp`;
  const AHEAD = 24; // frames a slide waiting its turn loads: a little more than its 2 s on screen
  const frames = []; // an Image once loaded, null if the file failed
  let at = 0;
  let timer = 0;
  let on = false;
  let mode = "none"; // "all" while it plays, "start" while it waits its turn, "none" once stopped
  let next = 0; // the next frame to ask for
  let busy = false;

  // One request at a time, as before. A playing run loads to its end, a waiting one only its first frames,
  // and a stopped one asks for nothing more, so a figure off screen stops using the visitor's data.
  function load() {
    if (busy || next >= count || mode === "none" || (mode === "start" && next > at + AHEAD)) return;
    busy = true;
    const k = next++;
    const im = new Image();
    im.onload = () => {
      frames[k] = im;
      busy = false;
      load();
    };
    im.onerror = () => {
      frames[k] = null;
      busy = false;
      load();
    };
    im.src = url(k);
  }

  function tick() {
    clearTimeout(timer);
    if (!on) return;
    const n = (at + 1) % count;
    if (frames[n] !== undefined) {
      at = n;
      if (frames[at]) img.src = frames[at].src;
    }
    timer = setTimeout(tick, at === count - 1 ? hold : at >= count - slow ? Math.max(240, step) : step);
  }

  return {
    fetch() {
      if (mode === "none") mode = "start";
      load();
    },
    play() {
      mode = "all";
      load();
      on = true;
      tick();
    },
    stop() {
      mode = "none";
      on = false;
      clearTimeout(timer);
    },
  };
}

// Run `show(true)` while the figure is on screen and `show(false)` while it is not. The observer decides; the
// 2.5 s timer is only for embedded browsers whose observer never reports, and its first report cancels it.
function whileVisible(fig, show) {
  let fallback = 0;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(
      (entries) => {
        clearTimeout(fallback);
        show(entries[entries.length - 1].isIntersecting);
      },
      { rootMargin: "300px" }
    ).observe(fig);
  }
  if (fig.getBoundingClientRect().top < window.innerHeight + 300) show(true);
  else {
    // A tab opened in the background: its observer first reports when the tab is shown, so the timer starts the
    // figure only after a whole 2.5 s on screen without a report.
    let seen = !document.hidden;
    const late = () => {
      if (seen && !document.hidden) return show(true);
      seen = !document.hidden;
      fallback = setTimeout(late, 2500);
    };
    fallback = setTimeout(late, 2500);
  }
}

// A single animation.
document.querySelectorAll("figure[data-frames]").forEach((fig) => {
  const player = makePlayer(fig.querySelector(".stage-anim"));
  let wanted = !calm;
  whileVisible(fig, (visible) => {
    if (visible && wanted) player.play();
    else if (visible) player.fetch();
    else player.stop();
  });
  if (calm) {
    fig.style.cursor = "pointer";
    fig.addEventListener("click", () => {
      wanted = !wanted;
      if (wanted) player.play();
      else player.stop();
    });
  }
});

// The home page figure: one process after another.
document.querySelectorAll("figure.slides").forEach((fig) => {
  const slides = [...fig.querySelectorAll(".slide")];
  const tabs = [...fig.querySelectorAll(".slide-tab")];
  const players = slides.map(makePlayer);
  const every = Number(fig.dataset.every || 2000);
  let now = 0;
  let timer = 0;
  let visible = false;
  let wanted = !calm;

  function show(k) {
    players[now].stop();
    slides[now].classList.remove("is-on");
    now = (k + slides.length) % slides.length;
    slides[now].classList.add("is-on");
    // The red tab and its pressed state follow the slide on screen.
    tabs.forEach((tab, i) => {
      tab.classList.toggle("is-on", i === now);
      tab.setAttribute("aria-pressed", String(i === now));
    });
    if (visible && wanted) players[now].play();
    players[(now + 1) % slides.length].fetch(); // have the start of the next one ready
  }

  function run() {
    clearInterval(timer);
    if (!visible || !wanted) {
      players.forEach((p) => p.stop()); // the next slide's start too: off screen, no frame requests
      return;
    }
    players[now].play();
    players[(now + 1) % slides.length].fetch();
    timer = setInterval(() => show(now + 1), every);
  }

  tabs.forEach((tab, k) =>
    tab.addEventListener("click", () => {
      show(k);
      run();
    })
  );
  if (calm) {
    slides.forEach((s) =>
      s.addEventListener("click", () => {
        wanted = !wanted;
        run();
      })
    );
  }
  whileVisible(fig, (v) => {
    visible = v;
    run();
  });
});

// HTPro: the coupling tetrahedron. It draws only the couplings listed beside it, so the picture never shows
// more than the text states. It turns slowly and lights one coupling at a time; the list item lights with it.
document.querySelectorAll("figure.tetra").forEach((fig) => {
  const svg = fig.querySelector("svg");
  const list = document.getElementById(fig.dataset.list);
  if (!svg || !list) return;
  const NS = "http://www.w3.org/2000/svg";
  const make = (tag, attrs, parent) => {
    const e = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v));
    parent.appendChild(e);
    return e;
  };
  const NODES = {
    T: { label: "Temperature", sym: "T", p: [0, 1, 0] },
    P: { label: "Phases", sym: "f", p: [0.9428, -0.3333, 0] },
    S: { label: "Stress", sym: "σ", p: [-0.4714, -0.3333, 0.8165] },
    C: { label: "Carbon", sym: "C", p: [-0.4714, -0.3333, -0.8165] },
  };
  const keys = Object.keys(NODES);
  const pairs = [];
  keys.forEach((a, i) => keys.slice(i + 1).forEach((b) => pairs.push([a, b])));
  const links = [...list.querySelectorAll("li[data-from]")].map((li) => ({
    li,
    a: li.dataset.from,
    b: li.dataset.to,
    partly: li.dataset.model === "partly",
  }));

  const gEdges = make("g", {}, svg);
  const edges = pairs.map(() => make("line", { class: "t-edge" }, gEdges));
  const gArrows = make("g", {}, svg);
  const arrows = links.map(() => make("path", { class: "t-arrow" }, gArrows));
  const pulse = make("circle", { class: "t-pulse", r: 5 }, svg);
  const gNodes = make("g", {}, svg);
  const nodes = {};
  keys.forEach((k) => {
    const g = make("g", { class: "t-node" }, gNodes);
    make("circle", { r: 28 }, g);
    make("text", { class: "t-sym", "text-anchor": "middle", dy: "0.36em" }, g).textContent = NODES[k].sym;
    const label = make("text", { class: "t-label", "text-anchor": "middle" }, g);
    label.textContent = NODES[k].label;
    nodes[k] = { g, label };
  });

  const CX = 280;
  const CY = 268;
  const R = 196;
  const TILT = 0.3;
  let angle = 0.55;
  let active = calm ? -1 : 0;
  let since = 0;
  let last = 0;
  let running = false;

  function project([x, y, z]) {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    const x1 = x * c + z * s;
    const z1 = -x * s + z * c;
    const y2 = y * Math.cos(TILT) - z1 * Math.sin(TILT);
    const z2 = y * Math.sin(TILT) + z1 * Math.cos(TILT);
    const f = 1 / (1 - 0.16 * z2);
    return { x: CX + R * x1 * f, y: CY - R * y2 * f, z: z2, f };
  }

  // A point on the line from A to B, moved to its left side: each direction of an edge gets its own side.
  function along(A, B, t, side) {
    const dx = B.x - A.x;
    const dy = B.y - A.y;
    const L = Math.hypot(dx, dy) || 1;
    const ux = dx / L;
    const uy = dy / L;
    const d = 34 + (L - 74) * t;
    return { x: A.x + ux * d - uy * side, y: A.y + uy * d + ux * side, ux, uy };
  }

  const f1 = (v) => v.toFixed(1);

  function draw(phase) {
    const P = {};
    keys.forEach((k) => (P[k] = project(NODES[k].p)));
    const on = links[active];
    pairs.forEach(([a, b], i) => {
      const e = edges[i];
      e.setAttribute("x1", f1(P[a].x));
      e.setAttribute("y1", f1(P[a].y));
      e.setAttribute("x2", f1(P[b].x));
      e.setAttribute("y2", f1(P[b].y));
      const lit = on && ((on.a === a && on.b === b) || (on.a === b && on.b === a));
      e.setAttribute("class", lit ? "t-edge on" : "t-edge");
      e.style.opacity = lit ? 1 : (0.35 + 0.65 * ((P[a].z + P[b].z) / 2 + 1) / 2).toFixed(2);
    });
    links.forEach((l, i) => {
      const tip = along(P[l.a], P[l.b], 1, 7);
      const nx = -tip.uy;
      const ny = tip.ux;
      const bx = tip.x - tip.ux * 12;
      const by = tip.y - tip.uy * 12;
      arrows[i].setAttribute(
        "d",
        `M${f1(tip.x)},${f1(tip.y)}L${f1(bx + nx * 5)},${f1(by + ny * 5)}L${f1(bx - nx * 5)},${f1(by - ny * 5)}Z`
      );
      arrows[i].setAttribute("class", "t-arrow" + (l.partly ? " partly" : "") + (l === on ? " on" : ""));
    });
    if (on && phase !== null) {
      const q = along(P[on.a], P[on.b], phase, 7);
      pulse.setAttribute("cx", f1(q.x));
      pulse.setAttribute("cy", f1(q.y));
      pulse.style.opacity = phase < 0.9 ? 1 : 0;
    } else {
      pulse.style.opacity = 0;
    }
    keys
      .slice()
      .sort((a, b) => P[a].z - P[b].z)
      .forEach((k) => gNodes.appendChild(nodes[k].g));
    keys.forEach((k) => {
      const q = P[k];
      const n = nodes[k];
      n.g.setAttribute("transform", `translate(${f1(q.x)},${f1(q.y)}) scale(${(0.8 + 0.2 * q.f).toFixed(3)})`);
      n.g.setAttribute("class", on && (on.a === k || on.b === k) ? "t-node on" : "t-node");
      n.label.setAttribute("y", q.y < CY - 60 ? -42 : 52);
    });
  }

  function mark() {
    links.forEach((l, i) => l.li.classList.toggle("is-on", i === active));
  }

  // Reduced motion: the drawing holds still and the pulse stops; the lit coupling still changes every 2.6 s.
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  function frame(now) {
    if (!running) return;
    const dt = last ? Math.min(now - last, 100) : 16;
    last = now;
    if (!still.matches) angle += dt * 0.00026; // one turn in about 24 s
    since += dt;
    if (since > 2600) {
      since = 0;
      active = (active + 1) % links.length;
      mark();
    }
    draw(still.matches ? null : (since % 1300) / 1300);
    requestAnimationFrame(frame);
  }

  links.forEach((l, i) =>
    l.li.addEventListener("mouseenter", () => {
      active = i;
      since = 0;
      mark();
      if (!running) draw(null);
    })
  );

  mark();
  draw(null);
  if (!calm) {
    whileVisible(fig, (visible) => {
      if (visible && !running) {
        running = true;
        last = 0;
        requestAnimationFrame(frame);
      } else if (!visible) {
        running = false;
      }
    });
  }
});
