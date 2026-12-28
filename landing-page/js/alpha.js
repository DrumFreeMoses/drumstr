// DFE Sovereign Cloud Alpha — invitation form + orientation banner.
// Posts to the MC alpha-invite API (double opt-in -> FluentCRM "alpha" list).
(function () {
  "use strict";

  function showStatus(message, isError) {
    var el = document.getElementById("alpha-status");
    if (!el) return;
    el.textContent = message;
    el.classList.toggle("is-error", Boolean(isError));
    el.hidden = false;
  }

  // ── alpha.html: invitation form ────────────────────────────────────────────
  var form = document.getElementById("alpha-form");
  if (form) {
    var params = new URLSearchParams(window.location.search);
    if (params.get("unsubscribed") === "1") {
      showStatus("You're out of the Alpha. No hard feelings.", false);
    } else if (params.get("unsubscribed") === "invalid") {
      showStatus("That unsubscribe link didn't work.", true);
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var emailInput = document.getElementById("alpha-email");
      var nameInput = document.getElementById("alpha-name");
      var submit = document.getElementById("alpha-submit");
      var hp = form.querySelector('input[name="website"]');
      var email = emailInput ? emailInput.value.trim() : "";
      var name = nameInput ? nameInput.value.trim() : "";

      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        showStatus("Please enter a valid email address.", true);
        if (emailInput) emailInput.focus();
        return;
      }

      var interests = [];
      form.querySelectorAll('input[name="interest"]:checked').forEach(function (box) {
        interests.push(box.value);
      });

      if (submit) {
        submit.disabled = true;
        submit.textContent = "Sending…";
      }

      fetch("/api/drumstr/alpha-invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email,
          name: name,
          interests: interests,
          website: hp ? hp.value : "",
          source: "alpha-landing",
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
            };
            showStatus(errors[data.error] || "Something went wrong — please try again.", true);
            return;
          }
          if (data.status === "already_confirmed") {
            showStatus("You're already in the Alpha — see you at the next block.", false);
            form.reset();
            return;
          }
          if (data.emailSent === false) {
            showStatus("We saved your request, but the confirmation email didn't send. Please try again shortly.", true);
            return;
          }
          showStatus("Check your inbox — one click and your Alpha seat is confirmed.", false);
          form.reset();
        })
        .catch(function () {
          showStatus("Network error — please try again.", true);
        })
        .finally(function () {
          if (submit) {
            submit.disabled = false;
            submit.textContent = "Request my seat";
          }
        });
    });
  }

  // ── orientation.html: confirmation banner ─────────────────────────────────
  var banner = document.getElementById("orient-banner");
  if (banner) {
    var p = new URLSearchParams(window.location.search);
    var confirmed = p.get("confirmed");
    var messages = {
      "1": "Alpha seat confirmed. Welcome aboard — kick every tire.",
      already: "You're already confirmed. Welcome back.",
      invalid: "That confirmation link didn't work. Request a fresh one on the Alpha page.",
      error: "Something went wrong while confirming. Please try the link again, or request a fresh one.",
    };
    if (confirmed && messages[confirmed]) {
      banner.textContent = messages[confirmed];
      banner.classList.toggle("is-error", confirmed === "invalid" || confirmed === "error");
      banner.hidden = false;
    }
  }
})();
