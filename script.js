document.addEventListener('DOMContentLoaded', function () {
  // ---- Mobile nav toggle ----
  var toggle = document.getElementById('navToggle');
  var nav = document.getElementById('mainNav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.querySelectorAll(':scope > a').forEach(function (a) {
      a.addEventListener('click', function () {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
    document.querySelectorAll('.nav-dropdown').forEach(function (dd) {
      var btn = dd.querySelector('.nav-dropdown-toggle');
      if (!btn) return;
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        dd.classList.toggle('open');
      });
      dd.querySelectorAll('.nav-dropdown-menu a').forEach(function (a) {
        a.addEventListener('click', function () {
          dd.classList.remove('open');
          nav.classList.remove('open');
          toggle.setAttribute('aria-expanded', 'false');
        });
      });
    });
  }

  // ---- Hero cross-fade slideshow ----
  var hero = document.querySelector('.hero-slider');
  if (hero) {
    var slides = Array.prototype.slice.call(hero.querySelectorAll('.hero-slide'));
    var dots = Array.prototype.slice.call(hero.querySelectorAll('.hero-dot'));
    var captionEl = hero.querySelector('.hero-caption');
    var prevBtn = hero.querySelector('[data-hero-prev]');
    var nextBtn = hero.querySelector('[data-hero-next]');
    var current = 0;
    var timer = null;
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function goTo(idx) {
      if (!slides.length) return;
      current = (idx + slides.length) % slides.length;
      slides.forEach(function (s, i) {
        s.classList.toggle('is-active', i === current);
        s.setAttribute('aria-hidden', i === current ? 'false' : 'true');
      });
      dots.forEach(function (d, i) {
        d.classList.toggle('is-active', i === current);
        d.setAttribute('aria-pressed', i === current ? 'true' : 'false');
      });
      if (captionEl && slides[current].dataset.caption) {
        captionEl.textContent = slides[current].dataset.caption;
      }
    }

    function startAuto() {
      if (reduced || slides.length < 2) return;
      stopAuto();
      timer = window.setInterval(function () { goTo(current + 1); }, 5500);
    }

    function stopAuto() {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }

    if (prevBtn) prevBtn.addEventListener('click', function () { goTo(current - 1); startAuto(); });
    if (nextBtn) nextBtn.addEventListener('click', function () { goTo(current + 1); startAuto(); });
    dots.forEach(function (d, i) {
      d.addEventListener('click', function () { goTo(i); startAuto(); });
    });
    hero.addEventListener('mouseenter', stopAuto);
    hero.addEventListener('mouseleave', startAuto);
    hero.addEventListener('focusin', stopAuto);
    hero.addEventListener('focusout', startAuto);
    goTo(0);
    startAuto();
  }

  // ---- Click-to-play YouTube facade ----
  function mountYouTube(container, videoId, title, autoplay) {
    if (!container || !videoId) return;
    var src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(videoId) + '?rel=0' + (autoplay ? '&autoplay=1' : '');
    var iframe = document.createElement('iframe');
    iframe.src = src;
    iframe.title = title || 'The Traveling Chassidim Video';
    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    iframe.allowFullscreen = true;
    iframe.loading = 'eager';
    container.innerHTML = '';
    container.appendChild(iframe);
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest('.yt-facade');
    if (!btn) return;
    var vid = btn.dataset.ytId;
    var title = btn.dataset.ytTitle || 'The Traveling Chassidim Video';
    var host = btn.parentElement;
    mountYouTube(host, vid, title, true);
  });

  // ---- Homepage Featured Video Showcase Tabs ----
  var stage = document.getElementById('featuredVideoStage');
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.video-tab'));
  if (stage && tabs.length) {
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        tabs.forEach(function (t) {
          t.classList.remove('is-active');
          t.setAttribute('aria-selected', 'false');
        });
        tab.classList.add('is-active');
        tab.setAttribute('aria-selected', 'true');
        var vid = tab.dataset.ytId;
        var title = tab.dataset.ytTitle || 'The Traveling Chassidim Video';
        var thumb = tab.dataset.ytThumb;
        var badge = tab.dataset.ytBadge || 'Play video';
        stage.innerHTML =
          '<button type="button" class="yt-facade" data-yt-id="' + vid + '" data-yt-title="' + title.replace(/"/g, '&quot;') + '" aria-label="Play ' + title.replace(/"/g, '&quot;') + '">' +
            '<img src="' + thumb + '" alt="' + title.replace(/"/g, '&quot;') + '">' +
            '<span class="yt-play-btn" aria-hidden="true"></span>' +
            '<span class="yt-duration-pill">' + badge + '</span>' +
          '</button>';
      });
    });
  }

  // ---- Category Filters (new-collection.html) ----
  var filterBtns = Array.prototype.slice.call(document.querySelectorAll('.filter-pill'));
  var filterTiles = Array.prototype.slice.call(document.querySelectorAll('.visual-gallery-tile'));
  if (filterBtns.length && filterTiles.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var cat = btn.dataset.filter;
        filterBtns.forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        filterTiles.forEach(function (tile) {
          var show = (cat === 'all') || (tile.dataset.category === cat);
          tile.classList.toggle('is-hidden', !show);
        });
      });
    });
  }

  // ---- Accessible Lightbox for Marquee, Galleries, and Event Photos ----
  var triggers = Array.prototype.slice.call(
    document.querySelectorAll('[data-lightbox-src], .photo-card a[href$=".jpg"], .photo-card a[href$=".jpeg"], .photo-card a[href$=".webp"]')
  );
  if (triggers.length) {
    var lb = document.createElement('div');
    lb.className = 'tc-lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', 'Photo viewer');
    lb.innerHTML =
      '<button type="button" class="tc-lightbox-close" aria-label="Close photo">&times;</button>' +
      '<button type="button" class="tc-lightbox-prev" aria-label="Previous photo">&#8249;</button>' +
      '<div class="tc-lightbox-dialog">' +
        '<div class="tc-lightbox-stage"></div>' +
        '<div class="tc-lightbox-meta"><span class="tc-lightbox-caption"></span><span class="tc-lightbox-count"></span></div>' +
      '</div>' +
      '<button type="button" class="tc-lightbox-next" aria-label="Next photo">&#8250;</button>';
    document.body.appendChild(lb);

    var lbStage = lb.querySelector('.tc-lightbox-stage');
    var lbCap = lb.querySelector('.tc-lightbox-caption');
    var lbCnt = lb.querySelector('.tc-lightbox-count');
    var items = [];
    var lbIdx = 0;

    function collectVisibleItems(clickedEl) {
      var group = clickedEl.closest('.marquee-track, .visual-gallery-grid, .cap-grid, .past-events') || document;
      var raw = Array.prototype.slice.call(
        group.querySelectorAll('[data-lightbox-src], .photo-card a[href$=".jpg"], .photo-card a[href$=".jpeg"], .photo-card a[href$=".webp"]')
      ).filter(function (el) {
        return !el.classList.contains('is-hidden') && !el.hasAttribute('data-marquee-clone');
      });
      var seen = {};
      var list = [];
      raw.forEach(function (el) {
        var src = el.dataset.lightboxSrc || el.getAttribute('href');
        if (!src || seen[src]) return;
        seen[src] = true;
        var img = el.querySelector('img');
        var cap = el.dataset.lightboxCaption || (img && img.alt) || '';
        list.push({ src: src, cap: cap });
      });
      return list;
    }

    function renderLb(i) {
      if (!items.length) return;
      lbIdx = (i + items.length) % items.length;
      lbStage.innerHTML = '';
      var img = document.createElement('img');
      img.className = 'tc-lightbox-img';
      img.src = items[lbIdx].src;
      img.alt = items[lbIdx].cap;
      lbStage.appendChild(img);
      lbCap.textContent = items[lbIdx].cap;
      lbCnt.textContent = (lbIdx + 1) + ' / ' + items.length;
    }

    function openLb(el) {
      var targetSrc = el.dataset.lightboxSrc || el.getAttribute('href');
      items = collectVisibleItems(el);
      var idx = 0;
      for (var k = 0; k < items.length; k++) {
        if (items[k].src === targetSrc) { idx = k; break; }
      }
      renderLb(idx);
      lb.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    }

    function closeLb() {
      lb.classList.remove('is-open');
      lbStage.innerHTML = '';
      document.body.style.overflow = '';
    }

    triggers.forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.preventDefault();
        openLb(el);
      });
    });

    lb.querySelector('.tc-lightbox-close').addEventListener('click', closeLb);
    lb.querySelector('.tc-lightbox-prev').addEventListener('click', function () { renderLb(lbIdx - 1); });
    lb.querySelector('.tc-lightbox-next').addEventListener('click', function () { renderLb(lbIdx + 1); });
    lb.addEventListener('click', function (e) {
      if (e.target === lb) closeLb();
    });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLb();
      else if (e.key === 'ArrowLeft') renderLb(lbIdx - 1);
      else if (e.key === 'ArrowRight') renderLb(lbIdx + 1);
    });
  }
  // ---- Miles & Points Pledge form (Netlify Forms + mailto fallback) ----
  function encodeFormData(data) {
    return Object.keys(data)
      .map(function (k) {
        return encodeURIComponent(k) + '=' + encodeURIComponent(data[k]);
      })
      .join('&');
  }

  document.querySelectorAll('form[data-miles-form]').forEach(function (mForm) {
    var mStatus = mForm.querySelector('[data-miles-status]');
    if (!mStatus) return;

    function showMilesStatus(kind, message, mailtoHref, mailtoLabel) {
      mStatus.className = 'miles-form-status show ' + kind;
      mStatus.innerHTML = '';
      var msgEl = document.createElement('div');
      msgEl.textContent = message;
      mStatus.appendChild(msgEl);
      if (mailtoHref) {
        var link = document.createElement('a');
        link.href = mailtoHref;
        link.className = 'btn btn-primary miles-mailto-btn';
        link.textContent = mailtoLabel;
        mStatus.appendChild(link);
      }
    }

    mForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var nameEl = mForm.querySelector('[name="name"]');
      var contactEl = mForm.querySelector('[name="contact"]');
      var programEl = mForm.querySelector('[name="program"]');
      var amountEl = mForm.querySelector('[name="amount"]');
      var notesEl = mForm.querySelector('[name="notes"]');
      var botEl = mForm.querySelector('[name="bot-field"]');

      var name = nameEl ? nameEl.value.trim() : '';
      var contact = contactEl ? contactEl.value.trim() : '';
      var program = programEl ? programEl.value.trim() : '';
      var amount = amountEl ? amountEl.value.trim() : '';
      var notes = notesEl ? notesEl.value.trim() : '';
      var bot = botEl ? botEl.value.trim() : '';

      if (!name || !contact) {
        showMilesStatus('error', 'Please enter your name and an email or phone number so we can follow up.');
        if (!name && nameEl) nameEl.focus();
        else if (!contact && contactEl) contactEl.focus();
        return;
      }

      var subject = encodeURIComponent('[Traveling Chassidim Miles & Points Pledge] ' + name);
      var body = encodeURIComponent(
        'Name: ' + name +
        '\nEmail / Phone: ' + contact +
        '\nAirline / Points Program: ' + (program || 'Not specified') +
        '\nApprox. Miles / Points: ' + (amount || 'Not specified') +
        '\nNotes: ' + (notes || 'None')
      );
      var mailtoHref = 'mailto:travelingchassidim@gmail.com?subject=' + subject + '&body=' + body;

      var submitBtn = mForm.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;

      var payload = {
        '_subject': '[Traveling Chassidim Miles & Points Pledge] ' + name,
        '_template': 'table',
        'name': name,
        'contact': contact,
        'program': program || 'Not specified',
        'amount': amount || 'Not specified',
        'notes': notes || 'None'
      };

      fetch('https://formsubmit.co/ajax/travelingchassidim@gmail.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      })
        .then(function (res) {
          if (submitBtn) submitBtn.disabled = false;
          if (res.ok) {
            mForm.reset();
            showMilesStatus(
              'success',
              'Thank you, ' + name + '! Your miles & points pledge has been sent to our team — we’ll reach out personally to coordinate.'
            );
          } else {
            throw new Error('Form endpoint responded ' + res.status);
          }
        })
        .catch(function () {
          if (submitBtn) submitBtn.disabled = false;
          showMilesStatus(
            'info',
            'Couldn’t reach the online form right now — tap below to send your pledge directly by email:',
            mailtoHref,
            'Email Pledge to travelingchassidim@gmail.com'
          );
        });
    });
  });

});
