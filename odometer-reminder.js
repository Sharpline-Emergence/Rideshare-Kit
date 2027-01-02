/* Jan 1 odometer reminder: a small window that drops down from the top of the page.
   - Up to Dec 31, 2026: "coming up" wording. Jan 1 to 31, 2027: "do it now" wording. Feb 1 on: never shows.
   - Before Jan 1 it also offers "Email me a reminder". Sign-ups go to Formspree (emails you) and Supabase
     (rtk_reservations, source starting with 'odo-reminder'). YOU send the actual reminder email on Jan 1.
   - Before Jan 1 it appears on EVERY visit, even if it was closed last time. Closing it only keeps it
     closed while the person clicks around the site; a refresh or a new visit brings it back.
   - From Jan 1 it appears until closed once on that device.
   - Hidden once the driver has entered their 2027 starting odometer in the mileage log.
   - To see it again after closing it, add ?odometer=preview to the page address.
   - To remove it, delete the odometer-reminder.js line near the bottom of index.html and mileage.html. */
(function () {
  // Arriving from the home page reminder: centre the Jan 1 odometer box so its label is visible
  function showBox() {
    var quick = document.getElementById('quick'); // first visit: the one-number box at the top of the log
    var box = document.getElementById(quick && !quick.classList.contains('hidden') ? 'q-odo' : 'o-start');
    if (box) { box.scrollIntoView({ block: 'center' }); box.focus({ preventScroll: true }); }
  }
  if (location.hash === '#o-start') window.addEventListener('load', function () { setTimeout(showBox, 50); });
  // The January 1 Facebook posts link to ?src=fb-jan1: take those visitors to the box too, unless they've already filled it in
  else if (new URLSearchParams(location.search).get('src') === 'fb-jan1') window.addEventListener('load', function () {
    setTimeout(function () { var box = document.getElementById('o-start'); if (box && !box.value) showBox(); }, 50);
  });

  var now = new Date();
  if (now >= new Date(2027, 1, 1)) return;
  var isJan = now >= new Date(2027, 0, 1), isDay = isJan && now.getDate() === 1;
  var KEY = 'rtk_odo_reminder_' + (isJan ? 'jan' : 'before');
  var preview = /[?&]odometer=preview/.test(location.search);
  var signedUp = false;
  try { signedUp = !isJan && !!localStorage.getItem('rtk_odo_signed_up'); } catch (e) {}
  if (!preview) {
    try {
      if (isJan) {
        if (localStorage.getItem(KEY)) return;
        var first = document.getElementById('quick');
        if (first && !first.classList.contains('hidden')) return; // the page is already asking for the reading
        var log = JSON.parse(localStorage.getItem('rtk_mileage_v1') || 'null');
        if (log && log.odo && log.odo['2027'] && log.odo['2027'].start != null) return;
      } else {
        var nav = (performance.getEntriesByType('navigation')[0] || {}).type;
        var fromOwnPage = document.referrer.indexOf(location.origin + '/') === 0;
        if (sessionStorage.getItem(KEY) && fromOwnPage && nav !== 'reload') return;
      }
    } catch (e) {}
  }

  var title = isDay ? 'Photograph your odometer today'
            : isJan ? 'Got your January 1 odometer photo?'
            : 'January 1: photograph your odometer';
  var text = isDay ? 'Snap it before your first drive. That one reading closes off 2026 and starts your 2027 mileage log.'
           : isJan ? 'If you have it, enter the reading in your free log. If you missed it, take a photo now. A few days late beats guessing next year.'
           : 'Snap it before your first drive of the year. That one reading closes off 2026 and starts your 2027 mileage log.';
  var button = isJan ? 'Enter my reading' : 'See the free mileage log';
  var href = 'mileage.html' + (isJan ? '#o-start' : '');
  var onLog = !!document.getElementById('shift-form');

  // Same Formspree form and Supabase list as the rest of the site
  var FORM_URL = 'https://formspree.io/f/xkolnkyg';
  var DB_URL = 'https://pvpmjmalwjzqehqbvinp.supabase.co/rest/v1/rtk_reservations';
  var DB_KEY = 'sb_publishable_y-M5GWJJZCnAdCIOcKCMZw_EkzbqHIg'; // publishable key: safe in a web page
  var CONSENT = 'Yes, email me the January 1 reminder and occasional Rideshare Tax Kit emails. I can unsubscribe at any time.';

  var css = document.createElement('style');
  css.textContent =
    '#odo-drop{position:fixed;top:0;left:0;right:0;z-index:100;display:flex;justify-content:center;padding:0 12px;pointer-events:none;transform:translateY(-110%);visibility:hidden;transition:transform .5s cubic-bezier(.2,.8,.2,1),visibility 0s .5s}' +
    '#odo-drop.in{transform:none;visibility:visible;transition:transform .5s cubic-bezier(.2,.8,.2,1)}' +
    '#odo-drop .box{pointer-events:auto;position:relative;box-sizing:border-box;width:100%;max-width:560px;background:#16191F;color:#F7F6F2;border-top:5px solid #F5C518;border-radius:0 0 18px 18px;padding:18px 20px 20px;box-shadow:0 18px 40px rgba(22,25,31,.35);font:16px/1.5 Inter,system-ui,sans-serif;display:flex;gap:16px;align-items:flex-start}' +
    '#odo-drop svg.cam{flex:0 0 auto;margin-top:2px}' +
    '#odo-drop .t{margin:0 40px 6px 0;font:700 20px/1.25 "Space Grotesk",sans-serif}' +
    '#odo-drop p.d{margin:0 0 14px;color:#C9CCD3}' +
    '#odo-drop a.go:not(.alt){display:inline-flex;align-items:center;min-height:46px;box-sizing:border-box;padding:10px 18px;border-radius:10px;background:#F5C518;color:#16191F;font-weight:700;text-decoration:none}' +
    '#odo-drop button{cursor:pointer;border:0}#odo-drop button.x{position:absolute;top:8px;right:8px;width:44px;height:44px;border:0;background:none;color:#F7F6F2;font-size:26px;line-height:1;cursor:pointer}' +
    '#odo-drop a:focus-visible,#odo-drop button:focus-visible{outline:3px solid #FFF;outline-offset:2px}' +
    '#odo-drop .box{max-height:100vh;max-height:100dvh;overflow-y:auto}' +
    '#odo-drop .body{flex:1 1 auto;min-width:0}' +
    '#odo-drop .acts{display:flex;flex-wrap:wrap;gap:6px 18px;align-items:center}' +
    '#odo-drop .acts button,#odo-drop form button{position:static;width:auto;height:auto;min-height:46px;padding:10px 18px;border-radius:10px;background:#F5C518;color:#16191F;font:700 16px/1.3 Inter,system-ui,sans-serif}' +
    '#odo-drop form button:disabled{opacity:.6}' +
    '#odo-drop a.alt{display:inline-flex;align-items:center;min-height:44px;color:#F7F6F2;font-weight:600}' +
    '#odo-drop form{display:grid;grid-template-columns:1fr 1.5fr;gap:10px 12px;margin:0}' +
    '#odo-drop form label{font-size:14px;font-weight:600;min-width:0}' +
    '#odo-drop form input[type=text],#odo-drop form input[type=email]{display:block;width:100%;box-sizing:border-box;margin-top:4px;min-height:46px;padding:10px 12px;border:1.5px solid #B9B5AA;border-radius:10px;background:#FFF;color:#16191F;font:16px Inter,system-ui,sans-serif}' +
    '#odo-drop form .wide{grid-column:1/-1}' +
    '#odo-drop form .ok{display:flex;gap:10px;align-items:flex-start;font-weight:400;line-height:1.4;cursor:pointer}' +
    '#odo-drop form .ok input{width:20px;height:20px;flex:0 0 auto;margin:0}' +
    '#odo-drop .err{margin:0;color:#FF9C8F;font-size:15px;font-weight:600}#odo-drop .err:empty{display:none}' +
    '#odo-drop .fine{margin:0;font-size:13px;color:#C9CCD3}#odo-drop .fine a{color:#F7F6F2}' +
    '#odo-drop [hidden]{display:none !important}' +
    '#odo-drop input:focus{outline:3px solid #F5C518;outline-offset:1px}' +
    '@media (max-width:480px){#odo-drop form{grid-template-columns:1fr}}' +
    '@media (max-width:480px){#odo-drop svg.cam{display:none}}' +
    '@media (prefers-reduced-motion:reduce){#odo-drop,#odo-drop.in{transition:none}}';
  document.head.appendChild(css);

  var d = document.createElement('div');
  d.id = 'odo-drop'; d.setAttribute('role', 'region'); d.setAttribute('aria-label', 'Odometer reminder');
  d.innerHTML = '<div class="box"><svg class="cam" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#F5C518" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.5"/></svg>' +
    '<div class="body"><p class="t">' + title + '</p><p class="d">' + text + '</p>' +
    (isJan ? '<a class="go" href="' + href + '">' + button + '</a>' :
      '<div class="acts">' + (signedUp ? '<span>You’re on the reminder list ✓</span>' : '<button type="button" class="ask">Email me a reminder</button>') + (onLog ? '' : '<a class="go alt" href="' + href + '">' + button + '</a>') + '</div>' +
      '<form hidden novalidate><input type="text" name="_gotcha" hidden tabindex="-1" autocomplete="off">' +
      '<label>First name<input type="text" name="first_name" required maxlength="80" autocomplete="given-name"></label>' +
      '<label>Email<input type="email" name="email" required maxlength="254" autocomplete="email"></label>' +
      '<label class="wide ok"><input type="checkbox" name="consent_email" value="Yes" required><span>' + CONSENT + '</span></label>' +
      '<p class="err wide" role="alert"></p>' +
      '<button type="submit" class="wide">Remind me on January 1</button>' +
      '<p class="fine wide">Sent by Sharpline Emergence Ltd. · <a href="privacy.html">Privacy Policy</a></p></form>' +
      '<p class="done d" role="status" style="margin:0" hidden></p>') + '</div>' +
    '<button type="button" class="x" aria-label="Close reminder">×</button></div>';
  document.body.appendChild(d);

  function close() {
    d.classList.remove('in');
    try { (isJan ? localStorage : sessionStorage).setItem(KEY, '1'); } catch (e) {}
    document.removeEventListener('keydown', esc);
  }
  function esc(e) { if (e.key === 'Escape') close(); }
  d.querySelector('.x').addEventListener('click', close);
  var go = d.querySelector('.go');
  if (go) go.addEventListener('click', function (e) {
    close();
    if (!onLog) return;
    e.preventDefault();
    if (isJan) showBox(); // already on the log: jump to the Jan 1 odometer box
  });
  var form = d.querySelector('form');
  if (form) {
    var err = form.querySelector('.err'), send = form.querySelector('[type=submit]');
    if (!signedUp) d.querySelector('.ask').addEventListener('click', function () {
      d.querySelector('.acts').hidden = true; form.hidden = false; form.elements.first_name.focus();
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.elements.first_name.value.trim(), email = form.elements.email.value.trim();
      if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { err.textContent = 'Please add your first name and a valid email.'; return; }
      if (!form.elements.consent_email.checked) { err.textContent = 'Please tick the box so we’re allowed to email you.'; return; }
      if (form.elements._gotcha.value) return;
      var ref = (new URLSearchParams(location.search).get('src') || '').replace(/[^a-z0-9_-]/gi, '').slice(0, 40);
      var source = 'odo-reminder' + (ref ? '-' + ref : '');
      var fd = new FormData(form);
      fd.append('source', source);
      fd.append('_subject', 'Jan 1 odometer reminder sign-up (Rideshare Tax Kit)');
      err.textContent = ''; send.disabled = true; send.textContent = 'Sending…';
      var ok = function (r) { return r.ok; }, no = function () { return false; };
      Promise.all([
        fetch(FORM_URL, { method: 'POST', body: fd, headers: { 'Accept': 'application/json' } }).then(ok).catch(no),
        fetch(DB_URL, {
          method: 'POST',
          headers: { 'apikey': DB_KEY, 'Content-Type': 'application/json', 'Prefer': 'return=minimal' },
          body: JSON.stringify({ first_name: name, email: email, consent_email: true, beta_interest: false, consent_text: CONSENT, source: source })
        }).then(ok).catch(no)
      ]).then(function (r) {
        if (!r[0] && !r[1]) {
          err.textContent = 'Sorry, that didn’t go through. Please try again in a minute.';
          send.disabled = false; send.textContent = 'Remind me on January 1'; return;
        }
        form.hidden = true;
        var done = d.querySelector('.done');
        done.textContent = 'You’re on the list, ' + name + '. Watch for our email on January 1.';
        done.hidden = false;
        try { localStorage.setItem('rtk_odo_signed_up', '1'); } catch (e2) {}
      });
    });
  }
  document.addEventListener('keydown', esc);
  setTimeout(function () { d.classList.add('in'); }, 1200);
})();
