/* Scripted replay with invented data. No network calls. */
(function () {
  // Text comes from demo-en.js or demo-he.js, loaded before this file.
  var D = window.DEMO, TEAM = D.team, FLOWS = D.flows, NAMES = D.names;
  TEAM.forEach(function (d) { d[1].forEach(function (a) { NAMES[a[0]] = a[1]; }); });

  var $ = function (id) { return document.getElementById(id); };
  var feed = $("feed"), team = document.querySelector(".team"), flowsBox = document.querySelector(".flows");
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var timer = null, current = 0, started = false;
  var PACE = Number(new URLSearchParams(location.search).get("pace")) || 1500;

  TEAM.forEach(function (d) {
    var box = document.createElement("div");
    box.innerHTML = "<p class='dept'>" + d[0] + "</p><ul>" + d[1].map(function (a) {
      return "<li data-a='" + a[0] + "' title='" + a[1] + "'><span class='dot'></span>" + a[1] + "</li>";
    }).join("") + "</ul>";
    team.appendChild(box);
  });
  FLOWS.forEach(function (f, i) {
    var b = document.createElement("button");
    b.type = "button"; b.textContent = f.name;
    b.addEventListener("click", function () { run(i); });
    flowsBox.appendChild(b);
  });

  // Which stage each scripted step belongs to (same order as in demo-en.js / demo-he.js).
  var AT = [
    { steps: [0, 0, 0, 1, 1, 1, 2], yes: [2, 3, 3, 4, 4], no: [2, 2, 2] },
    { steps: [0, 0, 1, 1, 1, 1, 1, 2, 2] },
    { steps: [0, 0, 1, 1, 1, 2, 3, 3] }
  ];
  function stage(n) {
    $("stages").querySelectorAll("li").forEach(function (li, i) {
      li.className = i < n ? "done" : i === n ? "now" : "";
      if (i === n) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
    });
  }

  function light(ids) {
    team.querySelectorAll("li").forEach(function (li) {
      if (li.classList.contains("on")) { li.classList.remove("on"); li.classList.add("was"); }
      if (ids.indexOf(li.dataset.a) > -1) { li.classList.remove("was"); li.classList.add("on"); }
    });
  }

  function show(s) {
    var li = document.createElement("li");
    li.className = "ev" + (calm ? "" : " anim");
    var body = typeof s[2] === "string" ? "<span>" + s[2] + "</span>"
      : "<div class='card " + s[2].cls + "'>" + s[2].html + (s[2].ask ? "<div class='row'><button type='button' class='btn yes'>" + D.approve + "</button><button type='button' class='btn no'>" + D.reject + "</button></div>" : "") + "</div>";
    li.innerHTML = "<time>" + s[0] + "</time><div><b class='who'>" + NAMES[s[1]] + "</b>" + body + "</div>";
    feed.appendChild(li);
    light(s[3] || []);
    feed.scrollTo({ top: feed.scrollHeight, behavior: calm ? "auto" : "smooth" });
    return li;
  }

  function play(steps, i) {
    if (i >= steps.length) { timer = setTimeout(function () { light([]); }, calm ? 0 : 1200); return; }
    var li = show(steps[i]), f0 = FLOWS[current];
    stage(AT[current][steps === f0.yes ? "yes" : steps === f0.no ? "no" : "steps"][i]);
    if (steps[i][2].ask) {
      var f = FLOWS[current], btns = li.querySelectorAll("button");
      var decide = function (next) {
        btns.forEach(function (b) { b.disabled = true; });
        feed.focus({ preventScroll: true });
        play(next, 0);
      };
      btns[0].addEventListener("click", function () { decide(f.yes); });
      btns[1].addEventListener("click", function () { decide(f.no); });
      return;
    }
    if (calm) play(steps, i + 1);
    else timer = setTimeout(function () { play(steps, i + 1); }, PACE);
  }

  function run(i) {
    clearTimeout(timer); current = i; started = true;
    var f = FLOWS[i];
    flowsBox.querySelectorAll("button").forEach(function (b, n) { b.setAttribute("aria-pressed", String(n === i)); });
    $("flow-title").textContent = f.title; $("flow-desc").textContent = f.desc;
    feed.innerHTML = "";
    $("stages").innerHTML = f.stages.map(function (n) { return "<li>" + n + "</li>"; }).join("");
    team.querySelectorAll("li").forEach(function (li) { li.className = ""; });
    play(f.steps, 0);
  }

  $("replay").addEventListener("click", function () { run(current); });
  // Label the first flow before the visitor scrolls to it, then start on view.
  $("flow-title").textContent = FLOWS[current].title; $("flow-desc").textContent = FLOWS[current].desc;
  flowsBox.querySelectorAll("button").forEach(function (b, n) { b.setAttribute("aria-pressed", String(n === current)); });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es, o) {
      if (es.some(function (e) { return e.isIntersecting; })) { o.disconnect(); if (!started) run(current); }
    }, { threshold: 0.25 }).observe($("console"));
  } else run(current);

  // The video opens large on the page; without this script the link opens the file.
  var player = $("player"), video = player.querySelector("video");
  $("watch").addEventListener("click", function (e) {
    if (!player.showModal) return;
    e.preventDefault(); player.showModal(); video.play().catch(function () {});
  });
  // Captions in either language: switch the file and keep the place in the video.
  player.querySelectorAll("[data-src]").forEach(function (b) {
    b.addEventListener("click", function () {
      if (b.getAttribute("aria-pressed") === "true") return;
      var at = video.duration ? video.currentTime / video.duration : 0;
      player.querySelectorAll("[data-src]").forEach(function (o) { o.setAttribute("aria-pressed", String(o === b)); });
      video.src = b.dataset.src;
      video.addEventListener("loadedmetadata", function () { video.currentTime = at * video.duration; }, { once: true });
      video.play().catch(function () {});
    });
  });
  player.addEventListener("close", function () { video.pause(); });
  player.addEventListener("click", function (e) { if (e.target === player) player.close(); });

  // Language switch: remember the choice and stay in the same section.
  document.querySelectorAll(".lang a").forEach(function (a) {
    a.addEventListener("click", function (e) {
      try { localStorage.setItem("lang", a.dataset.lang); } catch (err) { /* private mode: the link still works */ }
      if (a.hasAttribute("aria-current")) { e.preventDefault(); return; }
      var here = "";
      document.querySelectorAll("main > section[id]").forEach(function (sec) {
        if (sec.getBoundingClientRect().top < innerHeight * 0.4) here = "#" + sec.id;
      });
      a.hash = here;
    });
  });

  // Some phones miss the jump to a section on first load (language switch, shared links).
  window.addEventListener("load", function () {
    setTimeout(function () {
      var to = location.hash && document.getElementById(location.hash.slice(1));
      if (to && window.scrollY < 2) to.scrollIntoView();
    }, 120);
  });
})();
