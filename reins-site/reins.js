// Reins — inquiry form handler. Posts to MC /api/reins/inquiry.
(function () {
  "use strict";

  function showStatus(message, isError) {
    var el = document.getElementById("inq-status");
    if (!el) return;
    el.textContent = message;
    el.classList.toggle("is-error", Boolean(isError));
    el.hidden = false;
  }

  var form = document.getElementById("inquiry-form");
  if (!form) return;

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var emailInput = document.getElementById("inq-email");
    var nameInput = document.getElementById("inq-name");
    var workInput = document.getElementById("inq-work");
    var noteInput = document.getElementById("inq-note");
    var submit = document.getElementById("inq-submit");
    var hp = form.querySelector('input[name="website"]');

    var email = emailInput ? emailInput.value.trim() : "";
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      showStatus("Please enter a valid email address.", true);
      if (emailInput) emailInput.focus();
      return;
    }

    var stage = "displaced";
    var checked = form.querySelector('input[name="stage"]:checked');
    if (checked) stage = checked.value;

    if (submit) {
      submit.disabled = true;
      submit.textContent = "Sending…";
    }

    fetch("/api/reins/inquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: email,
        name: nameInput ? nameInput.value.trim() : "",
        stage: stage,
        line_of_work: workInput ? workInput.value.trim() : "",
        note: noteInput ? noteInput.value.trim() : "",
        website: hp ? hp.value : "",
        source: "reins-site",
      }),
    })
      .then(function (res) {
        return res.json().then(function (data) { return { ok: res.ok, data: data || {} }; });
      })
      .then(function (result) {
        var data = result.data;
        if (!result.ok || !data.ok) {
          var errors = {
            invalid_email: "Please enter a valid email address.",
            rate_limited: "Too many attempts — please try again shortly.",
          };
          showStatus(errors[data.error] || "Something went wrong — please try again.", true);
          return;
        }
        showStatus("Thank you — we'll write back within a day.", false);
        form.reset();
      })
      .catch(function () {
        showStatus("Network error — please try again.", true);
      })
      .finally(function () {
        if (submit) {
          submit.disabled = false;
          submit.textContent = "Send";
        }
      });
  });
})();
