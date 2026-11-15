// lunatracker.app: the Interactives section (interactives/*.html).
// Ported from the Phaser scenes of All About You: The Puberty App, as plain
// DOM so they work on a phone, with a keyboard, and without a canvas.
// The labeled reproductive-system diagram is driven by site.js.
(function () {
  "use strict";

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var slice = function (list) {
    return Array.prototype.slice.call(list);
  };

  document.addEventListener("DOMContentLoaded", function () {
    slice(document.querySelectorAll("[data-begins]")).forEach(setupBegins);
    slice(document.querySelectorAll("[data-hormone-lab]")).forEach(setupHormoneLab);
    slice(document.querySelectorAll("[data-changes]")).forEach(setupChanges);
    slice(document.querySelectorAll("[data-cycle28]")).forEach(setupCycle28);
    slice(document.querySelectorAll("[data-feelings]")).forEach(setupFeelings);
  });

  /* ---------- Helpers ---------- */

  // Run a Web Animation, then `done`. With reduced motion (or no support) it
  // skips straight to `done`, so set the end state in CSS before calling.
  function play(el, frames, ms, done, easing) {
    if (reduce || !el.animate) {
      if (done) done();
      return null;
    }
    var anim = el.animate(frames, { duration: ms, easing: easing || "ease-in-out" });
    if (done) anim.onfinish = done;
    return anim;
  }

  function center(el) {
    var r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  function textOf(root, id) {
    var tpl = root.querySelector('template[data-text="' + id + '"]');
    return tpl ? tpl.innerHTML : "";
  }

  function shake(el) {
    el.classList.remove("is-wrong");
    void el.offsetWidth;
    el.classList.add("is-wrong");
  }

  // Move `el` into `parent` and glide it there from where it was (FLIP).
  // A parent can be rotated (data-angle), so the offset is turned to match.
  function moveInto(el, parent, ms) {
    var from = center(el);
    parent.appendChild(el);
    el.style.transform = "";
    var to = center(el);
    var dx = from.x - to.x;
    var dy = from.y - to.y;
    var angle = ((parseFloat(parent.dataset.angle) || 0) * Math.PI) / 180;
    var lx = dx * Math.cos(angle) + dy * Math.sin(angle);
    var ly = -dx * Math.sin(angle) + dy * Math.cos(angle);
    play(el, [{ transform: "translate(" + lx + "px," + ly + "px)" }, { transform: "none" }], ms || 280);
  }

  function justDragged(el) {
    return Date.now() - (el._dragEnd || 0) < 350;
  }

  // Pointer dragging. `onDrop(el, point)` returns true if it took the element;
  // otherwise the element glides back to where it started.
  function makeDraggable(el, onDrop) {
    var start = null;
    var dragging = false;

    el.addEventListener("pointerdown", function (e) {
      if (el.dataset.locked || (e.pointerType === "mouse" && e.button !== 0)) return;
      start = { x: e.clientX, y: e.clientY, id: e.pointerId, sx: window.scrollX, sy: window.scrollY };
      dragging = false;
      try {
        el.setPointerCapture(e.pointerId);
      } catch (err) {}
    });

    el.addEventListener("pointermove", function (e) {
      if (!start || e.pointerId !== start.id) return;
      // Scrolling mid-drag moves the page under the pointer; follow it.
      var dx = e.clientX - start.x + window.scrollX - start.sx;
      var dy = e.clientY - start.y + window.scrollY - start.sy;
      if (!dragging && Math.sqrt(dx * dx + dy * dy) < 6) return;
      dragging = true;
      el.classList.add("is-dragging");
      el.style.transform = "translate(" + dx + "px," + dy + "px)";
    });

    var end = function (e) {
      if (!start || e.pointerId !== start.id) return;
      start = null;
      if (!dragging) return;
      dragging = false;
      el.classList.remove("is-dragging");
      el._dragEnd = Date.now();
      if (e.type === "pointercancel" || !onDrop(el, center(el))) {
        var t = el.style.transform;
        el.style.transform = "";
        play(el, [{ transform: t }, { transform: "none" }], 250);
      }
    };
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
  }

  // The empty receptor whose binding site is close enough to the hormone.
  function nearestReceptor(root, point, hormone) {
    var reach = hormone.getBoundingClientRect().width * 0.9;
    var best = null;
    slice(root.querySelectorAll(".rx")).forEach(function (rx) {
      var c = center(rx.querySelector(".rx-seat"));
      var d = Math.sqrt(Math.pow(c.x - point.x, 2) + Math.pow(c.y - point.y, 2));
      if (d < reach && (!best || d < best.d)) best = { rx: rx, d: d };
    });
    return best && best.rx;
  }

  /* ---------- How does puberty begin? ---------- */

  function setupBegins(root) {
    var panel = root.querySelector("[data-panel]");
    var key = root.querySelector("[data-key]");
    var figures = slice(root.querySelectorAll("[data-figure]")).map(function (el) {
      return {
        el: el,
        brain: el.querySelector("[data-brain]"),
        zone: el.querySelector("[data-body]"),
        hormone: null,
      };
    });
    // 0 tap a brain, 1 tap a hormone, 2 travelling, 3 tap a body, 4 done
    var step = 0;

    var show = function (id) {
      panel.innerHTML = textOf(root, id);
    };

    var start = function () {
      slice(root.querySelectorAll(".pb-hormone, .pb-messenger")).forEach(function (el) {
        el.remove();
      });
      step = 0;
      show("start");
      key.hidden = true;
      figures.forEach(function (f) {
        f.brain.disabled = false;
        f.zone.disabled = true;
        f.hormone = null;
      });
    };

    var arrive = function () {
      if (step !== 2) return;
      step = 3;
      show("body");
      figures.forEach(function (f) {
        f.zone.disabled = false;
      });
    };

    var send = function () {
      if (step !== 1) return;
      step = 2;
      var left = figures.length;
      figures.forEach(function (f) {
        var h = f.hormone;
        var to = getComputedStyle(f.el).getPropertyValue("--gonad").trim();
        h.disabled = true;
        h.style.top = to;
        play(h, [{ top: "5%" }, { top: to }], 3000, function () {
          h.style.opacity = "0";
          play(h, [{ opacity: 1 }, { opacity: 0 }], 1000, function () {
            h.remove();
            if (--left === 0) arrive();
          });
        });
      });
    };

    var makeHormones = function () {
      if (step !== 0) return;
      step = 1;
      figures.forEach(function (f, i) {
        f.brain.disabled = true;
        var h = document.createElement("button");
        h.type = "button";
        h.className = "pb-hormone";
        h.setAttribute("aria-label", "Hormone: tap to send it to the body");
        h.addEventListener("click", send);
        f.el.appendChild(h);
        f.hormone = h;
        play(h, [{ opacity: 0 }, { opacity: 1 }], 1000);
        if (i === 0) h.focus({ preventScroll: true });
      });
      show("hormone");
      key.hidden = false;
    };

    // A new messenger leaves the ovaries/testicles for the spot that was tapped.
    var message = function (f, e) {
      if (step < 3) return;
      var r = f.el.getBoundingClientRect();
      var gonad = parseFloat(getComputedStyle(f.el).getPropertyValue("--gonad")) / 100;
      var keyboard = !e.clientX && !e.clientY;
      var x = keyboard ? r.width * (0.2 + Math.random() * 0.6) : e.clientX - r.left;
      var y = keyboard ? r.height * (0.05 + Math.random() * 0.9) : e.clientY - r.top;
      var move = "translate(" + (x - r.width / 2) + "px," + (y - r.height * gonad) + "px)";
      var m = document.createElement("span");
      m.className = "pb-messenger";
      m.style.transform = move;
      m.style.opacity = "0";
      f.el.appendChild(m);
      play(
        m,
        [
          { transform: "translate(0,0)", opacity: 1 },
          { transform: move, opacity: 1 },
        ],
        1500,
        function () {
          play(m, [{ opacity: 1 }, { opacity: 0 }], 1000, function () {
            m.remove();
            if (step === 3) {
              step = 4;
              show("end");
            }
          });
        },
        "ease-out"
      );
    };

    figures.forEach(function (f) {
      f.brain.addEventListener("click", makeHormones);
      f.zone.addEventListener("click", function (e) {
        message(f, e);
      });
    });
    root.querySelector("[data-reset]").addEventListener("click", start);
    start();
  }

  /* ---------- What is a hormone? ---------- */

  function newHormone(type) {
    var h = document.createElement("button");
    h.type = "button";
    h.className = "hormone hormone-" + type;
    h.dataset.type = type;
    h.setAttribute("aria-pressed", "false");
    h.setAttribute("aria-label", type === "estrogen" ? "Round hormone" : "Diamond hormone");
    var img = document.createElement("img");
    img.src = "../images/interactives/" + type + ".png";
    img.alt = "";
    img.draggable = false;
    h.appendChild(img);
    return h;
  }

  function setupHormoneLab(root) {
    var panel = root.querySelector("[data-panel]");
    var types = ["estrogen", "testosterone"];
    var state = {};
    var selected = null;

    var part = function (sel, type) {
      return root.querySelector(sel.replace("%", type));
    };
    var show = function (id) {
      panel.innerHTML = textOf(root, id);
    };
    var select = function (h) {
      selected = h;
      types.forEach(function (t) {
        var x = state[t].hormone;
        if (x) x.setAttribute("aria-pressed", String(x === h));
      });
    };

    var finish = function (type) {
      var s = state[type];
      clearTimeout(s.timer);
      if (s.hormone) s.hormone.remove();
      if (selected === s.hormone) selected = null;
      s.hormone = null;
      part('.rx[data-type="%"]', type).classList.remove("is-bound");
      part('[data-receiver="%"]', type).classList.remove("is-lit");
      part('[data-make="%"]', type).classList.remove("is-busy");
    };

    // The hormone only binds when its shape fits the receptor.
    var attempt = function (type, rx) {
      var s = state[type];
      var h = s.hormone;
      if (!h || rx.classList.contains("is-bound")) return false;
      if (rx.dataset.type !== type) {
        show("wrong");
        shake(part('[data-receiver="%"]', rx.dataset.type));
        return false;
      }
      rx.classList.add("is-bound");
      h.dataset.locked = "1";
      h.tabIndex = -1;
      select(null);
      moveInto(h, rx.querySelector(".rx-seat"), 300);
      part('[data-receiver="%"]', type).classList.add("is-lit");
      show("match");
      // After a while the hormone breaks down and the cell goes quiet.
      s.timer = setTimeout(function () {
        h.style.opacity = "0";
        play(h, [{ opacity: 1 }, { opacity: 0 }], 4000, function () {
          if (state[type].hormone !== h) return;
          finish(type);
          show("done");
        });
      }, 6000);
      return true;
    };

    var make = function (type) {
      var s = state[type];
      if (s.hormone) return;
      var signal = part('[data-make="%"]', type);
      var h = newHormone(type);
      part('[data-slot="%"]', type).appendChild(h);
      s.hormone = h;
      signal.classList.add("is-busy");
      var a = center(signal);
      var b = center(h);
      play(
        h,
        [
          { transform: "translate(" + (a.x - b.x) + "px," + (a.y - b.y) + "px) scale(0.3)", opacity: 0 },
          { transform: "none", opacity: 1 },
        ],
        900,
        null,
        "ease-out"
      );
      show("made");
      makeDraggable(h, function (el, point) {
        var rx = nearestReceptor(root, point, el);
        return rx ? attempt(type, rx) : false;
      });
      h.addEventListener("click", function () {
        if (justDragged(h) || h.dataset.locked) return;
        select(selected === h ? null : h);
      });
    };

    types.forEach(function (type) {
      state[type] = { hormone: null, timer: 0 };
      part('[data-make="%"]', type).addEventListener("click", function () {
        make(type);
      });
      part('[data-receiver="%"]', type).addEventListener("click", function () {
        if (selected) attempt(selected.dataset.type, part('.rx[data-type="%"]', type));
      });
    });
    root.querySelector("[data-reset]").addEventListener("click", function () {
      types.forEach(finish);
      show("intro");
    });
  }

  /* ---------- The changes of puberty ---------- */

  function setupChanges(root) {
    var panel = root.querySelector("[data-panel]");
    var count = root.querySelector("[data-count]");
    var hormones = slice(root.querySelectorAll(".hormone"));
    var receptors = slice(root.querySelectorAll(".rx"));
    var selected = null;

    var show = function (id) {
      panel.innerHTML = textOf(root, id);
    };
    var select = function (h) {
      selected = h;
      hormones.forEach(function (x) {
        x.setAttribute("aria-pressed", String(x === h));
      });
    };
    var bound = function () {
      return receptors.filter(function (rx) {
        return rx.classList.contains("is-bound");
      }).length;
    };

    var attempt = function (h, rx) {
      if (rx.classList.contains("is-bound")) {
        show(rx.dataset.part);
        return false;
      }
      if (rx.dataset.type !== h.dataset.type) {
        show(h.dataset.type === "estrogen" ? "wrongEstrogen" : "wrongTestosterone");
        shake(rx);
        return false;
      }
      rx.classList.add("is-bound");
      h.dataset.locked = "1";
      h.tabIndex = -1;
      select(null);
      moveInto(h, rx.querySelector(".rx-seat"), 300);
      show(rx.dataset.part);
      var title = panel.querySelector("h2");
      rx.querySelector(".rx-btn").setAttribute("aria-label", (title ? title.textContent : "Change") + ": read again");
      count.textContent = bound();
      if (bound() === receptors.length) panel.insertAdjacentHTML("beforeend", textOf(root, "done"));
      return true;
    };

    hormones.forEach(function (h) {
      h._home = h.parentNode;
      makeDraggable(h, function (el, point) {
        var rx = nearestReceptor(root, point, el);
        return rx ? attempt(el, rx) : false;
      });
      h.addEventListener("click", function () {
        if (justDragged(h) || h.dataset.locked) return;
        select(selected === h ? null : h);
      });
    });

    receptors.forEach(function (rx) {
      rx.querySelector(".rx-btn").addEventListener("click", function () {
        if (selected) attempt(selected, rx);
        else show(rx.classList.contains("is-bound") ? rx.dataset.part : "empty");
      });
    });

    root.querySelector("[data-reset]").addEventListener("click", function () {
      select(null);
      receptors.forEach(function (rx) {
        rx.classList.remove("is-bound");
        rx.querySelector(".rx-btn").setAttribute("aria-label", "Empty " + rx.dataset.type + " receptor");
      });
      hormones.forEach(function (h) {
        delete h.dataset.locked;
        h.tabIndex = 0;
        if (h.parentNode !== h._home) moveInto(h, h._home, 300);
      });
      count.textContent = "0";
      show("intro");
    });
  }

  /* ---------- The menstrual cycle, day by day ---------- */

  function setupCycle28(root) {
    var DAYS = 28;
    var stage = root.querySelector(".pc-stage");
    var sprites = slice(root.querySelectorAll("[data-lining]"));
    var days = slice(root.querySelectorAll("[data-day]"));
    var panel = root.querySelector("[data-panel]");
    var phaseLabel = root.querySelector("[data-phase-label]");
    var dayLabel = root.querySelector("[data-day-label]");
    var playBtn = root.querySelector("[data-play]");
    var day = 1;
    var frame = 0;
    var phase = "0";
    var egg = "ovary";
    var frameTimer = 0;
    var playTimer = 0;

    // One sprite frame per day, 5 across and 6 down.
    var setFrame = function (f) {
      frame = f;
      var pos = (f % 5) * 25 + "% " + Math.floor(f / 5) * 20 + "%";
      sprites.forEach(function (s) {
        s.style.backgroundPosition = pos;
      });
    };

    // Run the lining forward through the days in between, like the cycle does.
    var animateTo = function (target) {
      clearInterval(frameTimer);
      if (reduce || frame === target) return setFrame(target);
      frameTimer = setInterval(function () {
        setFrame((frame + 1) % DAYS);
        if (frame === target) clearInterval(frameTimer);
      }, 110);
    };

    // The egg waits in the ovary, leaves on day 15 and dissolves on day 16.
    var setEgg = function (d) {
      var next = d <= 14 ? "ovary" : d === 15 ? "tube" : "gone";
      if (next === egg) return;
      if (next === "ovary") {
        // A new egg: it appears in the ovary rather than travelling back.
        stage.classList.add("no-anim");
        stage.dataset.egg = next;
        void stage.offsetWidth;
        stage.classList.remove("no-anim");
      } else {
        stage.dataset.egg = next;
      }
      egg = next;
    };

    var go = function (d) {
      day = ((d - 1 + DAYS) % DAYS) + 1;
      var btn = days[day - 1];
      days.forEach(function (b) {
        b.setAttribute("aria-pressed", String(b === btn));
      });
      if (btn.dataset.phase !== phase) {
        phase = btn.dataset.phase;
        panel.innerHTML = textOf(root, phase);
      }
      phaseLabel.textContent = panel.querySelector("h2").textContent;
      dayLabel.textContent = "Day " + day;
      animateTo(day - 1);
      setEgg(day);
    };

    var stop = function () {
      clearInterval(playTimer);
      playTimer = 0;
      playBtn.setAttribute("aria-pressed", "false");
      playBtn.textContent = "Play the cycle";
    };

    days.forEach(function (b) {
      b.addEventListener("click", function () {
        stop();
        go(Number(b.dataset.day));
      });
    });
    root.querySelector("[data-prev]").addEventListener("click", function () {
      stop();
      go(day - 1);
    });
    root.querySelector("[data-next]").addEventListener("click", function () {
      stop();
      go(day + 1);
    });
    playBtn.addEventListener("click", function () {
      if (playTimer) return stop();
      playBtn.setAttribute("aria-pressed", "true");
      playBtn.textContent = "Pause";
      go(day + 1);
      playTimer = setInterval(function () {
        go(day + 1);
      }, 900);
    });

    setFrame(0);
    go(1);
  }

  /* ---------- Why all these new feelings? ---------- */

  function setupFeelings(root) {
    var list = JSON.parse(root.dataset.emotions);
    var panel = root.querySelector("[data-panel]");
    var count = root.querySelector("[data-count]");
    var pool = root.querySelector("[data-pool]");
    var brain = root.querySelector("[data-brain]");
    var boxes = slice(root.querySelectorAll("[data-box]"));
    var puts = slice(root.querySelectorAll("[data-put]"));
    var selected = null;
    var made = 0;
    var finished = false;

    var select = function (chip) {
      selected = chip;
      slice(root.querySelectorAll(".em-chip")).forEach(function (c) {
        c.setAttribute("aria-pressed", String(c === chip));
      });
      root.classList.toggle("has-selection", !!chip);
      puts.forEach(function (p) {
        p.hidden = !chip;
      });
    };

    var place = function (chip, box) {
      var wasSelected = chip === selected;
      moveInto(chip, box.querySelector("[data-list]"), 260);
      select(null);
      if (wasSelected) chip.focus({ preventScroll: true });
      if (!finished && made === list.length && !pool.children.length) {
        finished = true;
        panel.innerHTML = textOf(root, "done");
      }
    };

    var boxAt = function (point) {
      for (var i = 0; i < boxes.length; i++) {
        var r = boxes[i].getBoundingClientRect();
        if (point.x >= r.left && point.x <= r.right && point.y >= r.top && point.y <= r.bottom) return boxes[i];
      }
      return null;
    };

    var make = function () {
      if (made >= list.length) return;
      var chip = document.createElement("button");
      chip.type = "button";
      chip.className = "em-chip";
      chip.textContent = list[made];
      chip.setAttribute("aria-pressed", "false");
      pool.appendChild(chip);
      made++;
      count.textContent = made;
      brain.disabled = made >= list.length;

      var a = center(brain);
      var b = center(chip);
      play(
        chip,
        [
          { transform: "translate(" + (a.x - b.x) + "px," + (a.y - b.y) + "px) scale(0.3)", opacity: 0 },
          { transform: "none", opacity: 1 },
        ],
        420,
        null,
        "ease-out"
      );

      makeDraggable(chip, function (el, point) {
        var box = boxAt(point);
        if (!box || box === el.closest("[data-box]")) return false;
        place(el, box);
        return true;
      });
      chip.addEventListener("click", function (e) {
        e.stopPropagation();
        if (justDragged(chip)) return;
        select(selected === chip ? null : chip);
      });
    };

    brain.addEventListener("click", make);
    boxes.forEach(function (box) {
      box.addEventListener("click", function () {
        if (selected && selected.closest("[data-box]") !== box) place(selected, box);
      });
    });
    root.querySelector("[data-reset]").addEventListener("click", function () {
      slice(root.querySelectorAll(".em-chip")).forEach(function (c) {
        c.remove();
      });
      select(null);
      made = 0;
      finished = false;
      count.textContent = "0";
      brain.disabled = false;
      panel.innerHTML = textOf(root, "intro");
    });
  }
})();
