/* Scripted replay with invented data. No network calls. */
(function () {
  var TEAM = [
    ["Core", [["coord", "Coordinator"], ["econ", "Business economics"]]],
    ["Paid ads", [["ads", "Google Ads lead"], ["terms", "Search terms"], ["strat", "Ad strategy"], ["quality", "Lead quality"], ["audit", "Independent auditor"], ["social", "Social media"]]],
    ["Organic growth", [["seo", "SEO lead"], ["tech", "Technical SEO"], ["content", "Content"], ["local", "Local strategy"], ["pub", "Publishing"]]],
    ["Operations", [["auto", "Automations"], ["leads", "CRM leads"], ["calls", "Calls"], ["inbox", "Inbox"], ["site", "Website checks"]]]
  ];
  var NAMES = { owner: "Owner", system: "Scheduler", gate: "Approval gate", watch: "Watchdog" };
  TEAM.forEach(function (d) { d[1].forEach(function (a) { NAMES[a[0]] = a[1]; }); });

  var FLOWS = [
    {
      name: "Website change with approval", title: "Website change with approval",
      desc: "An agent prepares a fix, others check it, and nothing goes live until you decide.",
      steps: [
        ["13:02", "tech", "The \"Repair service\" page takes 5.8 seconds to load on a phone. The main image is too large.", ["tech"]],
        ["13:09", "seo", "Worth fixing: this page gets search traffic. Change the image only and leave the text as it is.", ["seo", "tech"]],
        ["13:26", "tech", "Package ready: 1 file, with a backup of the current version. On the test copy the page loads in 2.1 seconds.", ["tech"]],
        ["13:31", "coord", "Sent back. The package also changes a heading that nobody asked for.", ["coord"]],
        ["13:38", "tech", "Corrected. Now only the image is different.", ["tech"]],
        ["13:41", "coord", "Checked against the request. Passing it to the owner.", ["coord"]],
        ["13:41", "gate", { ask: true, cls: "ask", html: "<h5>Approve this website change?</h5><p>Replace one image on the \"Repair service\" page. Expected load time on a phone: 5.8 to 2.1 seconds.</p><p>Risk: low. The previous version is saved and can be restored.</p>" }, []]
      ],
      yes: [
        ["13:42", "owner", "Approved this exact version."],
        ["13:42", "gate", "The approval matches the package. Upload released for one use.", []],
        ["13:43", "tech", "Uploaded. Comparing the live page with the approved file.", ["tech"]],
        ["13:44", "site", "Independent check: the page opens, the image is correct and it loads in 2.2 seconds.", ["site"]],
        ["13:44", "coord", { cls: "good", html: "<h5>Done and verified on the live page</h5><p>Only the approved file changed. The backup is saved, and speed will be checked again in 7 days.</p>" }, ["coord"]]
      ],
      no: [
        ["13:42", "owner", "Rejected."],
        ["13:42", "gate", "Upload blocked. This package can no longer be used.", []],
        ["13:43", "coord", { cls: "stop", html: "<h5>Nothing was changed</h5><p>The live page is as it was. Your decision is saved, so the team won't propose the same change again without new evidence.</p>" }, ["coord"]]
      ]
    },
    {
      name: "Morning report", title: "Morning report",
      desc: "Agents collect yesterday's numbers, cross-check them and send the owners one short report.",
      steps: [
        ["06:15", "system", "Starts the operations round. Reports that depend on ad data wait until the export is complete."],
        ["06:21", "calls", "9 calls yesterday: 8 answered, 1 missed.", ["calls"]],
        ["06:24", "leads", "13 new leads in the CRM. That does not match 9 calls and 5 web forms.", ["leads"]],
        ["06:31", "calls", "Found it. The 4:40 pm call has no CRM record. I sent its call ID to CRM leads.", ["calls", "leads"]],
        ["08:05", "ads", "Ad data is ready: $420 spent and 7 leads, so $60 per lead.", ["ads"]],
        ["08:19", "audit", "I checked the ad numbers against the source. They match.", ["audit"]],
        ["08:40", "tech", "One service page became slow on phones. I'm preparing a fix.", ["tech", "seo"]],
        ["11:20", "coord", "All departments have answered. Writing the report with the conclusion first.", ["coord", "econ"]],
        ["11:30", "coord", { cls: "good", html: "<h5>Yesterday was steady. One caller still needs a call back.</h5><div class='mini'><div><strong>14</strong><span>leads</span></div><div><strong>$60</strong><span>per ad lead</span></div><div><strong>8 of 9</strong><span>calls answered</span></div><div><strong>5</strong><span>jobs booked</span></div></div><p><b>Data note:</b> the CRM showed 13 leads. One missed call had no record and is now counted.</p><p><b>Needs you:</b> nothing to approve today. The office has the call-back task.</p>" }, ["coord"]]
      ]
    },
    {
      name: "Missing lead alert", title: "Missing lead alert",
      desc: "A check with no AI model compares calls with the CRM. Agents step in only when something is wrong.",
      steps: [
        ["15:00", "watch", "Routine check: every recent call has a CRM record. No message sent."],
        ["15:15", "watch", "A call at 3:02 pm has no CRM record after the waiting time. Opening an incident."],
        ["15:16", "coord", "Asking Calls and Automations to check the two sides.", ["coord"]],
        ["15:17", "calls", "The call is real: 2 minutes 10 seconds, answered.", ["calls"]],
        ["15:18", "auto", "The automation that creates the CRM record stopped with an error at 3:03 pm.", ["auto"]],
        ["15:19", "coord", { cls: "ask", html: "<h5>Alert to the owners</h5><p>One answered call did not reach the CRM. The office should add it by hand now. The automation needs a restart, which the agents may not do themselves.</p>" }, ["coord"]],
        ["15:34", "leads", "The office added the lead, and the call ID matches.", ["leads"]],
        ["15:45", "watch", { cls: "good", html: "<h5>Incident closed with evidence</h5><p>The missing lead is in the CRM, and the next call arrived there automatically.</p>" }, []]
      ]
    }
  ];

  var $ = function (id) { return document.getElementById(id); };
  var feed = $("feed"), team = document.querySelector(".team"), flowsBox = document.querySelector(".flows");
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var timer = null, current = 0, started = false;
  var PACE = Number(new URLSearchParams(location.search).get("pace")) || 1500;

  TEAM.forEach(function (d) {
    var box = document.createElement("div");
    box.innerHTML = "<h4>" + d[0] + "</h4><ul>" + d[1].map(function (a) {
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
      : "<div class='card " + s[2].cls + "'>" + s[2].html + (s[2].ask ? "<div class='row'><button type='button' class='btn yes'>Approve</button><button type='button' class='btn no'>Reject</button></div>" : "") + "</div>";
    li.innerHTML = "<time>" + s[0] + "</time><div><b class='who'>" + NAMES[s[1]] + "</b>" + body + "</div>";
    feed.appendChild(li);
    light(s[3] || []);
    feed.scrollTo({ top: feed.scrollHeight, behavior: calm ? "auto" : "smooth" });
    return li;
  }

  function play(steps, i) {
    if (i >= steps.length) { timer = setTimeout(function () { light([]); }, calm ? 0 : 1200); return; }
    var li = show(steps[i]);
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
  player.addEventListener("close", function () { video.pause(); });
  player.addEventListener("click", function (e) { if (e.target === player) player.close(); });
})();
