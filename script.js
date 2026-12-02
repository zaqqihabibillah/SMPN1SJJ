/* =====================================================================
   ENGINE INTERAKSI & LOGIKA UTAMA (script.js)
   ===================================================================== */
(function(){
  'use strict';

  var $ = function(s, r){ return (r || document).querySelector(s); };
  var $$ = function(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var DATA = window.SCHOOL_DATA;

  /* 1. Header, Tema, dan Top Navigasi */
  function initNavigationAndTheme(){
    $('#yr').textContent = new Date().getFullYear();
    var hd = $('header'), up = $('#up');

    addEventListener('scroll', function(){
      hd.classList.toggle('solid', scrollY > 30);
      up.classList.toggle('show', scrollY > 700);
    }, {passive: true});

    $('#burger').onclick = function(){
      var menu = $('#menu'), opened = menu.classList.toggle('open');
      $('#burger').setAttribute('aria-expanded', String(opened));
      $('#burger').setAttribute('aria-label', opened ? 'Tutup menu' : 'Buka menu');
    };
    $$('#menu a').forEach(function(a){ a.onclick = function(){
      $('#menu').classList.remove('open');
      $('#burger').setAttribute('aria-expanded', 'false');
      $('#burger').setAttribute('aria-label', 'Buka menu');
    }; });
    up.onclick = function(){ scrollTo({top: 0, behavior: 'smooth'}); };

    // Navigasi bawah HP: tutup menu dan tandai bagian aktif.
    var bottomLinks = $$('.bottom-link');
    bottomLinks.forEach(function(link){
      link.addEventListener('click', function(){
        bottomLinks.forEach(function(item){ item.classList.toggle('active', item === link); });
        $('#menu').classList.remove('open');
        $('#burger').setAttribute('aria-expanded', 'false');
        $('#burger').setAttribute('aria-label', 'Buka menu');
      });
    });

    function updateBottomNavigation(){
      var current = 'beranda';
      $$('main section[id]').forEach(function(section){
        if (section.getBoundingClientRect().top <= window.innerHeight * 0.42) current = section.id;
      });
      bottomLinks.forEach(function(link){
        link.classList.toggle('active', link.getAttribute('href') === '#' + current);
      });
    }
    addEventListener('scroll', updateBottomNavigation, {passive:true});
    updateBottomNavigation();

    // Atur default ke Light Mode saat web dimuat
    if (!document.documentElement.dataset.theme) {
      document.documentElement.dataset.theme = 'light';
    }

    $('#theme').onclick = function(){
      var r = document.documentElement;
      r.dataset.theme = r.dataset.theme === 'dark' ? 'light' : 'dark';
    };
  }

  /* 2. Efek Ketik di Beranda */
  function initTypedText(){
    var ph = (DATA && Array.isArray(DATA.typedPhrases)) ? DATA.typedPhrases : [];
    var pi = 0, ci = 0, del = false, tp = $('#typed');
    if (!tp || !ph.length) return;

    function type(){
      var w = ph[pi] || '';
      ci += del ? -1 : 1;
      tp.textContent = w.slice(0, ci);
      var t = del ? 28 : 55;
      if (!del && ci === w.length) { del = true; t = 1800; }
      else if (del && ci === 0) { del = false; pi = (pi + 1) % ph.length; t = 400; }
      setTimeout(type, t);
    }

    if (!matchMedia('(prefers-reduced-motion:reduce)').matches) type();
    else tp.textContent = ph[0];
  }

  /* 3. Universal 3D Coverflow Slider Reusable */
  function setupCoverflow(opts){
    var stage = $(opts.stageSel), dotsWrap = $(opts.dotsSel),
        prevBtn = $(opts.prevSel), nextBtn = $(opts.nextSel), items = opts.items || [], idx = 0;

    if (!stage || !dotsWrap || !prevBtn || !nextBtn || !items.length) return;

    stage.innerHTML = items.map(function(item, i){
      var num = (i + 1 < 10 ? '0' : '') + (i + 1) + ' / ' + (items.length < 10 ? '0' : '') + items.length;
      var fb = item.fallback || 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=900&q=80';
      return '<article class="c-card" data-idx="' + i + '" tabindex="0" role="group" aria-label="' + item.judul + '">' +
        '<img src="' + item.img + '" alt="' + item.judul + '" loading="lazy" onerror="this.src=\'' + fb + '\'">' +
        '<div class="c-info">' +
          '<div class="c-meta"><span class="c-badge">' + item.kategori + '</span><span class="c-num">' + num + '</span></div>' +
          '<h3>' + item.judul + '</h3><p>' + item.ket + '</p>' +
        '</div></article>';
    }).join('');

    dotsWrap.innerHTML = items.map(function(item, i){ return '<button class="c-dot" data-idx="' + i + '" aria-label="Lihat slide"></button>'; }).join('');

    var cards = $$('.c-card', stage), dots = $$('.c-dot', dotsWrap);

    function update(newIdx){
      var total = items.length;
      idx = (newIdx + total) % total;
      cards.forEach(function(card, i){
        var diff = i - idx;
        if (diff > total / 2) diff -= total;
        if (diff < -total / 2) diff += total;
        var pos = (diff >= -2 && diff <= 2) ? String(diff) : 'hidden';
        card.setAttribute('data-pos', pos);
        card.setAttribute('aria-hidden', pos !== '0');
      });
      dots.forEach(function(dot, i){ dot.classList.toggle('active', i === idx); });
    }

    cards.forEach(function(card, i){
      card.addEventListener('click', function(){ if (i !== idx) update(i); });
      card.addEventListener('keydown', function(e){ if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); update(i); } });
    });

    dots.forEach(function(dot, i){ dot.onclick = function(){ update(i); }; });
    prevBtn.onclick = function(){ update(idx - 1); };
    nextBtn.onclick = function(){ update(idx + 1); };

    var startX = 0, isDragging = false;
    stage.addEventListener('pointerdown', function(e){ startX = e.clientX; isDragging = true; });
    addEventListener('pointerup', function(e){
      if (!isDragging) return;
      isDragging = false;
      var dx = e.clientX - startX;
      if (Math.abs(dx) > 42) update(dx < 0 ? idx + 1 : idx - 1);
    });

    update(0);
  }

  /* 4. Struktur Organisasi & Setup Semua Slider */
  function initStaffAndSliders(){
    setupCoverflow({ stageSel: '#cStage', dotsSel: '#cDots', prevSel: '#cPrev', nextSel: '#cNext', items: DATA.galeri });

    var org = DATA.organisasi, portraits = DATA.samplePortraits;

    function renderNodeCard(person, i, extraClass){
      var src = person.foto || portraits[i % portraits.length];
      var fb = portraits[i % portraits.length];
      return '<div class="node-card' + extraClass + '">' +
        '<img src="' + src + '" alt="' + person.nama + '" loading="lazy" onerror="this.src=\'' + fb + '\'">' +
        '<div class="node-info"><b>' + person.nama + '</b><small>' + person.jabatan + '</small></div>' +
      '</div>';
    }

    $('#org').innerHTML = '<div class="tree">' + 
      renderNodeCard(org.kepala, 0, ' k') + '<div class="vline"></div>' + 
      '<div class="row w3">' + org.wakil.map(function(w, i){ return renderNodeCard(w, i + 1, ''); }).join('') + '</div>' + 
    '</div>';

    var formatSliderData = function(arr, roleName, startImgIdx) {
      return arr.map(function(person, i) {
        var defaultImg = portraits[(i + startImgIdx) % portraits.length];
        return {
          judul: person.nama,
          kategori: roleName,
          ket: 'Bidang/Tugas: ' + person.mapel,
          img: person.foto || defaultImg,
          fallback: defaultImg
        };
      });
    };

    setupCoverflow({ stageSel: '#gStage', dotsSel: '#gDots', prevSel: '#gPrev', nextSel: '#gNext', items: formatSliderData(org.guru, 'Dewan Guru', 4) });
    setupCoverflow({ stageSel: '#tuStage', dotsSel: '#tuDots', prevSel: '#tuPrev', nextSel: '#tuNext', items: formatSliderData(org.tu, 'Tenaga Kependidikan', 2) });
  }

  /* 5. Filter Program */
  function initPrograms(){
    var P = DATA.program;
    var cats = ['Semua'].concat(P.map(function(p){ return p[0]; }).filter(function(v, i, a){ return a.indexOf(v) === i; }));

    function showPrograms(category){
      $('#progs').innerHTML = P.filter(function(p){ return category === 'Semua' || p[0] === category; }).map(function(p, i){
        return '<div class="prog glass-card" style="animation:pop .45s ' + (i * 50) + 'ms both">' +
          '<div class="ic">' + p[1] + '</div><h3>' + p[2] + '</h3><p>' + p[3] + '</p></div>';
      }).join('');
    }

    $('#pf').innerHTML = cats.map(function(c, i){ return '<button class="tab" aria-pressed="' + (i === 0) + '" data-c="' + c + '" aria-selected="' + (i === 0) + '">' + c + '</button>'; }).join(' ');
    $$('#pf .tab').forEach(function(btn){
      btn.onclick = function(){
        $$('#pf .tab').forEach(function(x){ x.setAttribute('aria-selected', x === btn); x.setAttribute('aria-pressed', x === btn); });
        showPrograms(btn.dataset.c);
      };
    });
    showPrograms('Semua');
  }

  /* 6. Render Prestasi */
  function initAchievements(){
    $('#tl').innerHTML = DATA.prestasi.map(function(a){
      return '<div class="ev rv"><b>' + a[0] + '</b><span class="tag">' + a[1] + '</span><p><strong>' + a[2] + '</strong></p><p>' + a[3] + '</p></div>';
    }).join('');
  }

  /* 7. Observer Animasi Smooth Motion Frame Scroll Reveal */
  function initScrollReveal(){
    function animateCounter(el){
      var t = +el.dataset.n, s = null;
      function step(ts){
        s = s || ts; var p = Math.min((ts - s) / 1400, 1);
        el.textContent = Math.round(t * (1 - Math.pow(1 - p, 3))) + (t >= 40 ? '+' : '');
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }

    var obs = new IntersectionObserver(function(es){
      es.forEach(function(e){
        if (!e.isIntersecting) return;
        e.target.classList.add('in'); // Menambahkan efek fade-up + zoom-in halus tiap masuk viewport
        $$('[data-n]', e.target).forEach(animateCounter);
        obs.unobserve(e.target);
      });
    }, {threshold: 0.12});
    
    $$('.rv').forEach(function(el){ obs.observe(el); });

    var secObs = new IntersectionObserver(function(es){
      es.forEach(function(e){
        if (e.isIntersecting) { $$('#menu a').forEach(function(a){ a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id); }); }
      });
    }, {rootMargin: '-45% 0px -50% 0px'});
    $$('main section').forEach(function(s){ secObs.observe(s); });
  }

  /* 8. Formulir Kontak */
  function initContactForm(){
    $('#f').onsubmit = function(e){
      e.preventDefault();
      $('#note').textContent = 'Terima kasih, pesan Anda sudah tercatat.';
      e.target.reset();
    };
  }

  initNavigationAndTheme();
  initTypedText();
  initStaffAndSliders();
  initPrograms();
  initAchievements();
  initScrollReveal();
  initContactForm();
})();