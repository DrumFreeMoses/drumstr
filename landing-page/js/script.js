// Drumstr — Coming Soon waitlist (native, Directus + DFE SMTP double opt-in).
// No room link is shown until the studio goes live.
(function () {
  "use strict";

  function showStatus(message, isError) {
    var el = document.getElementById("waitlist-status");
    if (!el) return;
    el.textContent = message;
    el.classList.toggle("is-error", Boolean(isError));
    el.hidden = false;
  }


  // Live mode (fleet flag): set <meta name="drumstr-live" content="true"> when
  // the studio is ready to broadcast daily blocks. Default = Coming Soon.
  function nextBlockInfo() {
    var parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Denver",
      year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", weekday: "short", hour12: false,
    }).formatToParts(new Date());
    var map = {};
    parts.forEach(function (p) { map[p.type] = p.value; });
    var y = Number(map.year), m = Number(map.month), d = Number(map.day);
    var hour = Number(map.hour) % 24, minute = Number(map.minute);
    var wd = map.weekday;
    var weekend = wd === "Sat" || wd === "Sun";
    var afterBlock = hour > 17 || (hour === 17 && minute > 10);
    var today = !weekend && !afterBlock;
    var base = new Date(Date.UTC(y, m - 1, d));
    if (weekend || afterBlock) {
      do { base.setUTCDate(base.getUTCDate() + 1); } while (base.getUTCDay() === 0 || base.getUTCDay() === 6);
    }
    var slug = base.toISOString().slice(0, 10);
    return {
      slug: "drumstr-block-" + slug,
      label: today ? "Join Today's Block" : "Join the Next Block",
    };
  }

  function applyLiveMode() {
    var meta = document.querySelector('meta[name="drumstr-live"]');
    var live = meta && String(meta.getAttribute("content")).toLowerCase() === "true";
    if (!live) return;
    var info = nextBlockInfo();
    var cta = document.getElementById("live-cta");
    var link = document.getElementById("room-link");
    var waitlistCta = document.getElementById("waitlist-cta");
    var pill = document.getElementById("hero-pill");
    if (link) {
      link.href = "https://av.drumfreeexperience.org/join/" + info.slug + "?drumMode=1";
      link.textContent = info.label;
    }
    if (cta) cta.hidden = false;
    if (waitlistCta) waitlistCta.hidden = true;
    if (pill) pill.textContent = "Live · Weekdays 5 PM MT";
  }

  function loadLightningLinks() {
    var section = document.getElementById("support-circle");
    var wrap = document.getElementById("support-links");
    if (!section || !wrap) return;
    fetch("/api/drumstr/links", { headers: { Accept: "application/json" } })
      .then(function (res) { return res.ok ? res.json() : null; })
      .then(function (data) {
        if (!data || !data.ok) return;
        var targets = data.targets || {};
        var hrefs = data.hrefs || {};
        var items = [];
        if (targets.dfe) items.push({ label: "Support DFE", hint: targets.dfe, href: hrefs.dfe || ("lightning:" + targets.dfe) });
        if (targets.giftPool) items.push({ label: "Gift pool — pass it on", hint: targets.giftPool, href: hrefs.giftPool || ("lightning:" + targets.giftPool) });
        if (targets.facilitator) items.push({ label: "Tip a facilitator", hint: targets.facilitator, href: hrefs.facilitator || ("lightning:" + targets.facilitator) });
        if (!items.length) return;
        wrap.innerHTML = "";
        items.forEach(function (item) {
          var a = document.createElement("a");
          a.className = "support-link";
          a.href = item.href;
          a.rel = "noopener";
          var strong = document.createElement("strong");
          strong.textContent = item.label;
          var span = document.createElement("span");
          span.textContent = item.hint;
          a.appendChild(strong);
          a.appendChild(span);
          wrap.appendChild(a);
        });
        section.hidden = false;
      })
      .catch(function () {});
  }

  document.addEventListener("DOMContentLoaded", function () {
    applyLiveMode();
    loadLightningLinks();
    var params = new URLSearchParams(window.location.search);
    var confirmed = params.get("confirmed");
    var unsubscribed = params.get("unsubscribed");

    if (confirmed === "1") {
      showStatus("You're on the list. We'll email you when the first block goes live.", false);
    } else if (confirmed === "already") {
      showStatus("You're already confirmed — see you at the first block.", false);
    } else if (confirmed === "invalid" || confirmed === "error") {
      showStatus("That confirmation link didn't work. Try signing up again.", true);
    } else if (unsubscribed === "1") {
      showStatus("You're unsubscribed. No hard feelings.", false);
    } else if (unsubscribed === "invalid" || unsubscribed === "error") {
      showStatus("That unsubscribe link didn't work.", true);
    }

    var form = document.getElementById("waitlist-form");
    if (!form) return;

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var emailInput = document.getElementById("waitlist-email");
      var submit = document.getElementById("waitlist-submit");
      var hp = form.querySelector('input[name="website"]');
      var email = emailInput ? emailInput.value.trim() : "";

      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        showStatus("Please enter a valid email address.", true);
        if (emailInput) emailInput.focus();
        return;
      }

      if (submit) {
        submit.disabled = true;
        submit.textContent = "Sending…";
      }

      var source = params.get("src") || "landing";
      var turnstile = document.querySelector('input[name="cf-turnstile-response"]');

      fetch("/api/drumstr/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email,
          website: hp ? hp.value : "",
          source: source,
          turnstile_token: turnstile ? turnstile.value : undefined,
        }),
      })
        .then(function (res) {
          return res.json().then(function (data) {
            return { ok: res.ok, data: data || {} };
          });
        })
        .then(function (result) {
          var data = result.data;
          if (!result.ok || !data.ok) {
            var errors = {
              invalid_email: "Please enter a valid email address.",
              rate_limited: "Too many attempts — please try again in a few minutes.",
              turnstile_failed: "Please complete the verification and try again.",
            };
            showStatus(errors[data.error] || "Something went wrong — please try again.", true);
            return;
          }
          if (data.status === "already_confirmed") {
            showStatus("You're already on the list — see you at the first block.", false);
            form.reset();
            return;
          }
          if (data.emailSent === false) {
            showStatus("We saved your address, but the confirmation email didn't send. Please try again shortly.", true);
            return;
          }
          showStatus("Check your inbox to confirm — one click and you're in.", false);
          form.reset();
        })
        .catch(function () {
          showStatus("Network error — please try again.", true);
        })
        .finally(function () {
          if (submit) {
            submit.disabled = false;
            submit.textContent = "Notify me";
          }
        });
    });
  });
})();
