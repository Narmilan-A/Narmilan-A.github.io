// Small progressive enhancements. Every page is fully readable without JavaScript.
(function () {
  'use strict';

  // Mobile navigation toggle.
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      nav.classList.toggle('is-open', !open);
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        toggle.setAttribute('aria-expanded', 'false');
        nav.classList.remove('is-open');
        toggle.focus();
      }
    });
  }

  // Publication search and category filter (works on the static list).
  var list = document.getElementById('publication-list');
  var search = document.getElementById('pub-search');
  if (!list || !search) return;
  var groups = Array.prototype.slice.call(list.querySelectorAll('.pub-group'));
  var buttons = Array.prototype.slice.call(document.querySelectorAll('.filter[data-filter]'));
  var status = document.getElementById('pub-status');
  var active = 'all';
  var total = list.querySelectorAll('.pub').length;

  function apply() {
    var query = search.value.trim().toLowerCase();
    var shown = 0;
    groups.forEach(function (group) {
      var inCategory = active === 'all' || group.getAttribute('data-category') === active;
      var visible = 0;
      Array.prototype.forEach.call(group.querySelectorAll('.pub'), function (item) {
        var match = inCategory && (!query || item.textContent.toLowerCase().indexOf(query) !== -1);
        item.hidden = !match;
        if (match) visible++;
      });
      group.hidden = visible === 0;
      shown += visible;
    });
    if (status) {
      status.textContent = shown === total && !query
        ? 'Showing all ' + total + ' research outputs.'
        : shown === 0 ? 'No publications match your search.' : 'Showing ' + shown + ' of ' + total + ' research outputs.';
    }
  }

  buttons.forEach(function (button) {
    button.addEventListener('click', function () {
      active = button.getAttribute('data-filter');
      buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b === button)); });
      apply();
    });
  });
  search.addEventListener('input', apply);
  apply();
})();
