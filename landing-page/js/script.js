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

  document.addEventListener("DOMContentLoaded", function () {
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
