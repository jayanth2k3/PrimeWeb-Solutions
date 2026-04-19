/* ── Splash Screen — 1.5s 3D flip ───────────────────── */
    (function initSplash() {
      document.body.classList.add('splash-active');
      var splash = document.getElementById('splash');
      // Total: ~0.8s animation + 0.3s hold + 0.4s fade = 1.5s
      setTimeout(function() {
        splash.classList.add('exit');
        setTimeout(function() {
          splash.style.display = 'none';
          document.body.classList.remove('splash-active');
        }, 400);
      }, 1100);
    })();



    /* ── Custom Cursor ──────────────────────────────────── */
    const dot  = document.getElementById('cursor-dot');
    const ring = document.getElementById('cursor-ring');
    let mx = 0, my = 0, rx = 0, ry = 0;
    document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; dot.style.left = mx+'px'; dot.style.top = my+'px'; });
    (function lerp() {
      rx += (mx - rx) * 0.12; ry += (my - ry) * 0.12;
      ring.style.left = rx+'px'; ring.style.top = ry+'px';
      requestAnimationFrame(lerp);
    })();
    document.querySelectorAll('a,button,.service-card,.portfolio-card,.testi-card').forEach(el => {
      el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
      el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
    });
    document.addEventListener('mouseleave', () => { dot.style.opacity='0'; ring.style.opacity='0'; });
    document.addEventListener('mouseenter', () => { dot.style.opacity='1'; ring.style.opacity='1'; });

    /* ── Nav scroll ─────────────────────────────────────── */
    const nav = document.getElementById('nav');
    const backTop = document.getElementById('back-top');
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      nav.classList.toggle('scrolled', y > 40);
      backTop.classList.toggle('visible', y > 400);
    });

    /* ── Mobile menu ────────────────────────────────────── */
    const hamburger = document.getElementById('hamburger');
    const mobileMenu = document.getElementById('mobile-menu');
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('open');
      mobileMenu.classList.toggle('open');
    });
    function closeMenu() {
      hamburger.classList.remove('open');
      mobileMenu.classList.remove('open');
    }

    /* ── Hero Canvas ─────────────────────────────────────── */
    (function initCanvas() {
      const canvas = document.getElementById('hero-canvas');
      const ctx    = canvas.getContext('2d');
      let W, H, particles = [];
      const MAX = 70, LINK = 140;
      const C1 = '#9aafc4', C2 = '#7a90a8';

      function resize() {
        W = canvas.width  = canvas.offsetWidth;
        H = canvas.height = canvas.offsetHeight;
      }
      window.addEventListener('resize', () => { resize(); init(); });
      resize();

      function Particle() {
        this.x  = Math.random() * W;
        this.y  = Math.random() * H;
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = (Math.random() - 0.5) * 0.5;
        this.r  = Math.random() * 2 + 1;
      }
      Particle.prototype.update = function() {
        this.x += this.vx; this.y += this.vy;
        if (this.x < 0 || this.x > W) this.vx *= -1;
        if (this.y < 0 || this.y > H) this.vy *= -1;
      };

      function init() {
        const count = Math.floor(W < 600 ? MAX/2 : MAX);
        particles = Array.from({length: count}, () => new Particle());
      }
      init();

      function draw() {
        ctx.clearRect(0, 0, W, H);
        particles.forEach(p => { p.update(); ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI*2); ctx.fillStyle = 'rgba(154,175,196,0.5)'; ctx.fill(); });
        for (let i = 0; i < particles.length; i++) {
          for (let j = i+1; j < particles.length; j++) {
            const a = particles[i], b = particles[j];
            const dx = a.x - b.x, dy = a.y - b.y;
            const d  = Math.sqrt(dx*dx + dy*dy);
            if (d < LINK) {
              const alpha = 1 - d/LINK;
              const grad  = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
              grad.addColorStop(0, `rgba(154,175,196,${alpha*0.25})`);
              grad.addColorStop(1, `rgba(122,144,168,${alpha*0.25})`);
              ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
              ctx.strokeStyle = grad; ctx.lineWidth = 0.8; ctx.stroke();
            }
          }
        }
        requestAnimationFrame(draw);
      }
      draw();
    })();

    /* ── Intersection Observer – fade-up ─────────────────── */
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target); } });
    }, { threshold: 0.12 });
    document.querySelectorAll('.fade-up').forEach(el => observer.observe(el));

    /* ── Counter animation ───────────────────────────────── */
    const counters = document.querySelectorAll('.count');
    const countObs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const el  = e.target;
        const end = +el.dataset.target;
        const dur = 1600;
        const step = 16;
        let start = 0;
        const inc = end / (dur / step);
        const timer = setInterval(() => {
          start += inc;
          el.textContent = Math.min(Math.floor(start), end);
          if (start >= end) clearInterval(timer);
        }, step);
        countObs.unobserve(el);
      });
    }, { threshold: 0.5 });
    counters.forEach(c => countObs.observe(c));

    /* ── Star Rating + Review Form ───────────────────────── */
    (function() {
      const reviewForm = document.getElementById('review-form');
      if (!reviewForm) return;

      const stars    = document.querySelectorAll('#starRating span');
      const label    = document.getElementById('starLabel');
      if (!label || !stars.length) return;
      const labels   = ['','Terrible','Poor','Average','Good','Excellent'];
      const colors   = ['','#ef4444','#f97316','#fbbf24','#84cc16','#22c55e'];
      let selected   = 0;

      /* — hover & click on stars — */
      stars.forEach(s => {
        s.addEventListener('mouseenter', () => {
          const v = +s.dataset.val;
          stars.forEach(x => x.classList.toggle('active', +x.dataset.val <= v));
          label.textContent = labels[v];
        });
        s.addEventListener('mouseleave', () => {
          stars.forEach(x => x.classList.toggle('active', +x.dataset.val <= selected));
          label.textContent = selected ? labels[selected] : 'Tap to rate';
        });
        s.addEventListener('click', () => {
          selected = +s.dataset.val;
          stars.forEach(x => x.classList.toggle('active', +x.dataset.val <= selected));
          label.textContent = labels[selected];
        });
      });

      /* — review grid (rendered above the form) — */
      let reviewGrid = document.getElementById('review-cards-grid');

      function getInitial(name) {
        return (name || '?').trim().charAt(0).toUpperCase();
      }

      function randomGradient(name) {
        const palettes = [
          'linear-gradient(135deg,#9aafc4,#7a90a8)',
          'linear-gradient(135deg,#7a8fa8,#5a6f88)',
          'linear-gradient(135deg,#8a9db0,#6a7d90)',
          'linear-gradient(135deg,#6b8099,#526070)',
          'linear-gradient(135deg,#a0b0c0,#809ab0)',
        ];
        const idx = name.charCodeAt(0) % palettes.length;
        return palettes[idx];
      }

      function buildCard(name, role, rating, text) {
        const starsHtml = Array.from({length: 5}, (_,i) =>
          `<span style="color:${i < rating ? '#fbbf24' : 'var(--dim)'}">★</span>`
        ).join('');
        const now   = new Date();
        const date  = now.toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' });

        const card = document.createElement('div');
        card.className = 'testi-card review-card-new';
        card.innerHTML = `
          <div class="testi-stars" style="margin-bottom:12px">${starsHtml}</div>
          <div class="testi-quote">"</div>
          <p class="testi-text">${text}</p>
          <div class="testi-author">
            <div class="testi-avatar" style="background:${randomGradient(name)}">${getInitial(name)}</div>
            <div>
              <div class="testi-name">${name}</div>
              ${role ? `<div class="testi-role">${role}</div>` : ''}
              <div class="testi-role" style="margin-top:2px;color:var(--dim);font-size:0.72rem">${date}</div>
            </div>
          </div>`;
        return card;
      }

      /* — submit — */
      reviewForm.addEventListener('submit', function(e) {
        e.preventDefault();

        const name   = document.getElementById('rv-name').value.trim();
        const role   = document.getElementById('rv-role').value.trim();
        const text   = document.getElementById('rv-msg').value.trim();
        const rating = selected;

        if (!name || !text) return;

        const btn = this.querySelector('button[type=submit]');
        btn.disabled = true;
        btn.querySelector('span').textContent = 'Submitting…';

        setTimeout(() => {
          /* hide empty state */
          const empty = document.querySelector('.review-empty');
          if (empty) empty.style.display = 'none';

          /* create grid if not existing */
          if (!reviewGrid) {
            reviewGrid = document.createElement('div');
            reviewGrid.id = 'review-cards-grid';
            reviewGrid.className = 'review-live-grid';
            document.querySelector('.review-form-wrap').insertAdjacentElement('beforebegin', reviewGrid);
          }

          /* build and animate card in */
          const card = buildCard(name, role, rating, text);
          card.style.opacity = '0';
          card.style.transform = 'translateY(20px)';
          reviewGrid.appendChild(card);
          requestAnimationFrame(() => {
            card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
            card.style.opacity    = '1';
            card.style.transform  = 'translateY(0)';
          });

          /* show success + reset */
          document.getElementById('review-success').style.display = 'block';
          setTimeout(() => { document.getElementById('review-success').style.display = 'none'; }, 3500);
          this.reset();
          selected = 0;
          stars.forEach(s => s.classList.remove('active'));
          label.textContent = 'Tap to rate';
          btn.disabled = false;
          btn.querySelector('span').textContent = 'Submit Review';

          /* scroll to the new card */
          card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 800);
      });
    })();

    /* ── Contact form ────────────────────────────────────── */
    document.getElementById('contact-form').addEventListener('submit', function(e) {
      e.preventDefault();
      const btn = this.querySelector('button[type=submit]');
      btn.disabled = true;
      btn.querySelector('span').textContent = 'Sending…';
      setTimeout(() => {
        document.getElementById('form-success').style.display = 'block';
        btn.querySelector('span').textContent = 'Message Sent!';
        this.reset();
      }, 1200);
    });
