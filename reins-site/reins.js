// Reins — content hydration (Directus CMS via /api/reins/content), themes,
// waitlist + inquiry forms.
(function () {
  "use strict";

  var THEMES = ["bold", "editorial", "terminal"];
  var params = new URLSearchParams(window.location.search);
  var previewTheme = params.get("theme");
  if (previewTheme && THEMES.indexOf(previewTheme) !== -1) {
    document.documentElement.setAttribute("data-theme", previewTheme);
  }

  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  // ── Status banner (confirm / unsubscribe redirects) ─────────────────────
  (function banner() {
    var el = document.getElementById("banner");
    if (!el) return;
    var confirmed = params.get("confirmed");
    var unsub = params.get("unsubscribed");
    var msg = null;
    if (confirmed === "1") msg = "You're on the list. Welcome — your first job is your own.";
    else if (confirmed === "already") msg = "You're already confirmed. Welcome back.";
    else if (confirmed === "invalid") msg = "That confirmation link didn't work.";
    else if (confirmed === "error") msg = "Something went wrong confirming. Try again.";
    if (unsub === "1") msg = "You're off the list. No hard feelings.";
    else if (unsub === "invalid") msg = "That unsubscribe link didn't work.";
    if (msg) { el.textContent = msg; el.hidden = false; }
  })();

  function twoCol(cards) {
    if (!Array.isArray(cards) || !cards.length) return "";
    return '<div class="two-col">' + cards.map(function (c) {
      return '<div class="card"><h3>' + esc(c.title) + '</h3><p>' + esc(c.body) + '</p></div>';
    }).join("") + "</div>";
  }

  function steps(items) {
    if (!Array.isArray(items) || !items.length) return "";
    return '<div class="steps">' + items.map(function (s) {
      return '<div class="step"><span class="num">' + esc(s.num) + '</span><h3>' + esc(s.title) + '</h3><p>' + esc(s.body) + '</p></div>';
    }).join("") + "</div>";
  }

  function cells(items) {
    if (!Array.isArray(items) || !items.length) return "";
    return '<div class="grid">' + items.map(function (c) {
      return '<div class="cell"><h3>' + esc(c.title) + '</h3><p>' + esc(c.body) + '</p></div>';
    }).join("") + "</div>";
  }

  function journey(items) {
    if (!Array.isArray(items) || !items.length) return "";
    return '<ol class="journey">' + items.map(function (it) {
      return '<li><h3>' + esc(it.title) + '</h3><p>' + esc(it.body) + '</p></li>';
    }).join("") + "</ol>";
  }

  function faq(items) {
    if (!Array.isArray(items) || !items.length) return "";
    return '<dl class="faq">' + items.map(function (it) {
      return "<dt>" + esc(it.q) + "</dt><dd>" + esc(it.a) + "</dd>";
    }).join("") + "</dl>";
  }

  function closer(text) {
    return text ? '<p class="closer">' + esc(text) + "</p>" : "";
  }

  function render(c) {
    var out = "";

    if (c.hero) {
      var h = c.hero;
      out += '<section class="hero" id="top"><div class="wrap">' +
        (h.eyebrow ? '<p class="eyebrow">' + esc(h.eyebrow) + "</p>" : "") +
        '<h1 class="hero-title">' + esc(h.title) + "</h1>" +
        (h.sub ? '<p class="hero-sub">' + esc(h.sub) + "</p>" : "") +
        '<div class="hero-cta">' +
          '<a href="' + esc(h.ctaHref || "#waitlist") + '" class="btn">' + esc(h.cta || "Get on the list") + "</a>" +
          '<a href="' + esc(h.secondaryHref || "#what") + '" class="textlink">' + esc(h.secondary || "See what it is") + " &rarr;</a>" +
        "</div></div></section>";
    }

    if (c.moment) {
      out += '<section id="moment" class="section"><div class="wrap narrow">' +
        "<h2>" + esc(c.moment.title) + "</h2>" +
        (c.moment.lede ? '<p class="lede">' + esc(c.moment.lede) + "</p>" : "") +
        twoCol(c.moment.cards) + closer(c.moment.closer) +
        "</div></section>";
    }

    if (c.bet) {
      out += '<section class="section alt"><div class="wrap narrow">' +
        "<h2>" + esc(c.bet.title) + "</h2>" +
        (c.bet.lede ? '<p class="lede">' + esc(c.bet.lede) + "</p>" : "") +
        steps(c.bet.steps) + closer(c.bet.closer) +
        "</div></section>";
    }

    if (c.what) {
      out += '<section id="what" class="section"><div class="wrap narrow">' +
        "<h2>" + esc(c.what.title) + "</h2>" + cells(c.what.cells) +
        "</div></section>";
    }

    if (c.journey) {
      out += '<section id="journey" class="section alt"><div class="wrap narrow">' +
        "<h2>" + esc(c.journey.title) + "</h2>" +
        (c.journey.lede ? '<p class="lede">' + esc(c.journey.lede) + "</p>" : "") +
        journey(c.journey.items) + closer(c.journey.closer) +
        "</div></section>";
    }

    if (c.pricing) {
      var p = c.pricing;
      out += '<section id="pricing" class="section"><div class="wrap narrow">' +
        "<h2>" + esc(p.title) + "</h2>" +
        (p.lede ? '<p class="lede">' + esc(p.lede) + "</p>" : "") +
        (p.highlight ? '<div class="card highlight"><h3>' + esc(p.highlight.title) + "</h3><p>" + esc(p.highlight.body) + "</p></div>" : "") +
        closer(p.closer) +
        "</div></section>";
    }

    if (c.proof) {
      out += '<section id="proof" class="section alt"><div class="wrap narrow">' +
        "<h2>" + esc(c.proof.title) + "</h2>" +
        (c.proof.lede ? '<p class="lede">' + esc(c.proof.lede) + "</p>" : "") +
        "</div></section>";
    }

    if (c.faq) {
      out += '<section id="faq" class="section"><div class="wrap narrow">' +
        "<h2>" + esc(c.faq.title) + "</h2>" + faq(c.faq.items) +
        "</div></section>";
    }

    if (c.waitlist) {
      var w = c.waitlist;
      out += '<section id="waitlist" class="section alt"><div class="wrap narrow">' +
        "<h2>" + esc(w.title) + "</h2>" +
        (w.lede ? '<p class="lede">' + esc(w.lede) + "</p>" : "") +
        '<form id="waitlist-form" class="form" novalidate>' +
          '<div class="row">' +
            '<input id="wl-name" type="text" name="name" placeholder="Your name" autocomplete="name" aria-label="Your name">' +
            '<input id="wl-email" type="email" name="email" placeholder="you@example.com" autocomplete="email" required aria-label="Email address">' +
          "</div>" +
          '<input type="text" name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
          '<button type="submit" class="btn" id="wl-submit">' + esc(w.cta || "Join the waitlist") + "</button>" +
        "</form>" +
        '<p class="fine">' + esc(w.note || "") + "</p>" +
        '<div id="wl-status" class="status" role="status" aria-live="polite" hidden></div>' +
        "</div></section>";
    }

    if (c.inquiry) {
      var q = c.inquiry;
      out += '<section id="inquiry" class="section"><div class="wrap narrow">' +
        "<h2>" + esc(q.title) + "</h2>" +
        (q.lede ? '<p class="lede">' + esc(q.lede) + "</p>" : "") +
        '<form id="inquiry-form" class="form" novalidate>' +
          '<div class="row">' +
            '<input type="text" id="inq-name" name="name" placeholder="Your name" autocomplete="name" aria-label="Your name">' +
            '<input type="email" id="inq-email" name="email" placeholder="you@example.com" autocomplete="email" required aria-label="Email address">' +
          "</div>" +
          '<input type="text" id="inq-work" name="line_of_work" placeholder="What do you want to build? (optional)" aria-label="Line of work">' +
          '<textarea id="inq-note" name="note" rows="3" placeholder="Anything you want us to know (optional)"></textarea>' +
          '<input type="text" name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
          '<button type="submit" class="btn" id="inq-submit">' + esc(q.cta || "Send") + "</button>" +
        "</form>" +
        '<p class="fine">' + esc(q.note || "") + "</p>" +
        '<div id="inq-status" class="status" role="status" aria-live="polite" hidden></div>' +
        "</div></section>";
    }

    return out;
  }

  // ── Forms ───────────────────────────────────────────────────────────────
  function showStatus(id, message, isError) {
    var el = document.getElementById(id);
    if (!el) return;
    el.textContent = message;
    el.classList.toggle("is-error", Boolean(isError));
    el.hidden = false;
  }

  function bindForms() {
    var wlForm = document.getElementById("waitlist-form");
    if (wlForm && !wlForm.dataset.bound) {
      wlForm.dataset.bound = "1";
      wlForm.addEventListener("submit", function (event) {
        event.preventDefault();
        var emailInput = document.getElementById("wl-email");
        var nameInput = document.getElementById("wl-name");
        var submit = document.getElementById("wl-submit");
        var hp = wlForm.querySelector('input[name="website"]');
        var email = emailInput ? emailInput.value.trim() : "";
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
          showStatus("wl-status", "Please enter a valid email address.", true);
          if (emailInput) emailInput.focus();
          return;
        }
        if (submit) { submit.disabled = true; submit.textContent = "Sending…"; }
        fetch("/api/reins/waitlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: email,
            name: nameInput ? nameInput.value.trim() : "",
            website: hp ? hp.value : "",
            source: "reins-site",
          }),
        })
          .then(function (res) { return res.json().then(function (d) { return { ok: res.ok, data: d || {} }; }); })
          .then(function (result) {
            var data = result.data;
            if (!result.ok || !data.ok) {
              var errors = { invalid_email: "Please enter a valid email address.", rate_limited: "Too many attempts — try again shortly." };
              showStatus("wl-status", errors[data.error] || "Something went wrong — try again.", true);
              return;
            }
            if (data.status === "already_confirmed") {
              showStatus("wl-status", "You're already on the list — welcome.", false);
              wlForm.reset();
              return;
            }
            if (data.emailSent === false) {
              showStatus("wl-status", "We saved your spot, but the confirmation email didn't send. Please try again shortly.", true);
              return;
            }
            showStatus("wl-status", "Check your inbox — one click confirms your spot.", false);
            wlForm.reset();
          })
          .catch(function () { showStatus("wl-status", "Network error — please try again.", true); })
          .finally(function () { if (submit) { submit.disabled = false; submit.textContent = "Join the waitlist"; } });
      });
    }

    var inqForm = document.getElementById("inquiry-form");
    if (inqForm && !inqForm.dataset.bound) {
      inqForm.dataset.bound = "1";
      inqForm.addEventListener("submit", function (event) {
        event.preventDefault();
        var emailInput = document.getElementById("inq-email");
        var nameInput = document.getElementById("inq-name");
        var workInput = document.getElementById("inq-work");
        var noteInput = document.getElementById("inq-note");
        var submit = document.getElementById("inq-submit");
        var hp = inqForm.querySelector('input[name="website"]');
        var email = emailInput ? emailInput.value.trim() : "";
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
          showStatus("inq-status", "Please enter a valid email address.", true);
          if (emailInput) emailInput.focus();
          return;
        }
        if (submit) { submit.disabled = true; submit.textContent = "Sending…"; }
        fetch("/api/reins/inquiry", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: email,
            name: nameInput ? nameInput.value.trim() : "",
            line_of_work: workInput ? workInput.value.trim() : "",
            note: noteInput ? noteInput.value.trim() : "",
            website: hp ? hp.value : "",
            source: "reins-site",
          }),
        })
          .then(function (res) { return res.json().then(function (d) { return { ok: res.ok, data: d || {} }; }); })
          .then(function (result) {
            var data = result.data;
            if (!result.ok || !data.ok) {
              var errors = { invalid_email: "Please enter a valid email address.", rate_limited: "Too many attempts — try again shortly." };
              showStatus("inq-status", errors[data.error] || "Something went wrong — try again.", true);
              return;
            }
            showStatus("inq-status", "Thank you — we'll write back within a day.", false);
            inqForm.reset();
          })
          .catch(function () { showStatus("inq-status", "Network error — please try again.", true); })
          .finally(function () { if (submit) { submit.disabled = false; submit.textContent = "Send"; } });
      });
    }
  }

  // ── Hydrate from the CMS ────────────────────────────────────────────────
  function hydrate() {
    fetch("/api/reins/content", { headers: { Accept: "application/json" } })
      .then(function (res) { return res.ok ? res.json() : null; })
      .then(function (data) {
        if (!data || !data.ok) return;
        var theme = data.theme;
        if (!previewTheme && theme && THEMES.indexOf(theme) !== -1) {
          document.documentElement.setAttribute("data-theme", theme);
        }
        var c = data.content || {};
        if (c.meta) {
          if (c.meta.title) document.title = c.meta.title;
          var md = document.querySelector('meta[name="description"]');
          if (md && c.meta.description) md.setAttribute("content", c.meta.description);
        }
        var app = document.getElementById("app");
        if (app && c.hero) {
          app.innerHTML = render(c);
          bindForms();
        }
      })
      .catch(function () { /* keep the baked fallback */ });
  }

  bindForms();
  hydrate();
})();
