// Netlify Forms, sent in place (Jesse, Dec 16 2026): after Send, the form steps aside and the thank-you shows the email
// typed, so a typo gets caught. Without this script the form posts to its plain thank-you page (the form's action).
(function () {
  if (!window.fetch || !window.URLSearchParams) return;
  [].forEach.call(document.querySelectorAll('form[data-netlify]'), function (form) {
    var done = form.querySelector('.form-done');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = form.querySelector('[type=submit]');
      btn.disabled = true;
      fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(new FormData(form)).toString(),
      }).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        var email = (form.elements.email && form.elements.email.value) || '';
        done.textContent = form.getAttribute('data-thanks').replace('{email}', email);
        [].forEach.call(form.children, function (el) { if (el !== done) el.hidden = true; });
        done.hidden = false;
        done.focus();
      }).catch(function () {
        btn.disabled = false;
        done.textContent = 'Sending did not work. Please try again, or email me at jesse@intrinsicchange.com.';
        done.hidden = false;
      });
    });
  });
})();
