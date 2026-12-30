// Responsive layer for the VitaShield site (landing page and sub pages). Loaded in <head>.
// Wide screens (1200px and up) keep the 1440px design, scaled to fill the window up to 1920px.
// Narrower screens (tablets and phones) switch to a flowing layout from rsp.css, with a menu button.
// The portfolio embeds the landing page with ?mode=cover / ?mode=embed; those frames keep the plain scaled design.
(function () {
  var root = document.documentElement;
  var on = !/[?&]mode=/.test(location.search);
  if (on) root.classList.add('rsp');
  var mq = matchMedia('(max-width: 1199px)');

  // Sizes for the fixed-size artwork (circuit, keypad, shields, footer mark) on narrow screens.
  function vars(w) {
    function set(k, v) { root.style.setProperty(k, +v.toFixed(4)); }
    set('--k', w / 1440);
    set('--ck', Math.min(1, Math.max(.42, w / 900)));
    set('--vk', Math.min(1, w / 520));
    set('--mk', Math.min(w - 56, 1000) / 1016);
    set('--sk', Math.min(.9, (w - 40) / 643));
    set('--ok', Math.min(1, (w - 40) / 491));
  }
  vars(root.clientWidth);

  var R = window.RSP = {
    on: on,
    flow: function () { return on && mq.matches; },
    // Lays the page out for the current width and returns the scale used (1 in the flowing layout).
    fit: function (page) {
      var w = root.clientWidth, s;
      vars(w);
      if (R.flow()) { page.style.transform = ''; page.style.left = ''; document.body.style.height = ''; return 1; }
      s = on ? Math.min(w / 1440, 4 / 3) : Math.min(1, w / 1440);
      page.style.transform = 'scale(' + s + ')';
      page.style.left = Math.max(0, (w - 1440 * s) / 2) + 'px';
      document.body.style.height = Math.ceil(page.offsetHeight * s) + 'px';
      return s;
    },
    navOffset: function () { return R.flow() ? 72 : 0; },
  };
  if (!on) return;

  // Menu button, and a solid bar once the page scrolls (flowing layout only).
  document.addEventListener('DOMContentLoaded', function () {
    var nav = document.querySelector('.nav'), burger = nav && nav.querySelector('.burger');
    if (!burger) return;
    function set(open) {
      nav.classList.toggle('nav-open', open);
      burger.setAttribute('aria-expanded', open);
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      if (!open) nav.querySelectorAll('.dd.open').forEach(function (d) { d.classList.remove('open'); d.querySelector('button').setAttribute('aria-expanded', false); });
    }
    burger.addEventListener('click', function () { set(!nav.classList.contains('nav-open')); });
    nav.querySelectorAll('.menu a').forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    mq.addEventListener('change', function () { set(false); });
    function solid() { nav.classList.toggle('solid', scrollY > 8); }
    addEventListener('scroll', solid, { passive: true }); solid();
  });
})();
