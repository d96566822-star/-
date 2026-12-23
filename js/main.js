/* Общий JS: шапка, меню, анимации появления, формы, тосты */
document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Шапка ---------- */
  const header = document.querySelector('.header');
  const onScroll = () => header && header.classList.toggle('header--scrolled', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const burger = document.querySelector('.burger');
  const mobileNav = document.querySelector('.mobile-nav');
  burger && burger.addEventListener('click', () => {
    burger.classList.toggle('open');
    mobileNav && mobileNav.classList.toggle('open');
    document.body.style.overflow = mobileNav && mobileNav.classList.contains('open') ? 'hidden' : '';
  });
  mobileNav && mobileNav.querySelectorAll('a').forEach(a =>
    a.addEventListener('click', () => {
      burger.classList.remove('open'); mobileNav.classList.remove('open');
      document.body.style.overflow = '';
    }));

  /* ---------- Появление блоков ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in-view'); io.unobserve(e.target); }
    });
  }, { threshold: .12 });
  document.querySelectorAll('.reveal, .step-card').forEach(el => io.observe(el));

  /* ---------- Маска телефона ---------- */
  document.querySelectorAll('input[type="tel"], input[name="phone"]').forEach(inp => {
    inp.addEventListener('input', () => {
      let d = inp.value.replace(/\D/g, '');
      if (d.startsWith('8')) d = '7' + d.slice(1);
      if (!d.startsWith('7')) d = '7' + d;
      d = d.slice(0, 11);
      let out = '+7';
      if (d.length > 1) out += ' (' + d.slice(1, 4);
      if (d.length >= 4) out += ') ' + d.slice(4, 7);
      if (d.length >= 7) out += '-' + d.slice(7, 9);
      if (d.length >= 9) out += '-' + d.slice(9, 11);
      inp.value = d.length > 1 ? out : '';
    });
  });

  /* ---------- Формы заявок ---------- */
  document.querySelectorAll('form[data-lead]').forEach(form => {
    form.addEventListener('submit', async e => {
      e.preventDefault();
      let valid = true;
      form.querySelectorAll('[required]').forEach(f => {
        const wrap = f.closest('.field');
        const ok = f.type === 'checkbox' ? f.checked : f.value.trim().length > 1;
        wrap && wrap.classList.toggle('invalid', !ok);
        if (!ok) valid = false;
      });
      if (!valid) { toast('Пожалуйста, заполните обязательные поля', false); return; }

      const btn = form.querySelector('button[type="submit"]');
      const fd = new FormData(form);
      const payload = {
        page: location.pathname,
        name: fd.get('name') || '',
        phone: fd.get('phone') || '',
        area: fd.get('area') || '',
        kit: fd.get('kit') || '',
        comment: fd.get('comment') || '',
        data: Object.fromEntries(fd.entries()),
        ts: new Date().toISOString()
      };
      btn && (btn.disabled = true, btn.dataset.label = btn.textContent, btn.textContent = 'Отправка…');

      const cfg = window.SITE?.form || {};
      try {
        if (cfg.endpoint) {
          await fetch(cfg.endpoint, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
        } else {
          // Без бэкенда: сохраняем заявку локально и в localStorage
          const leads = JSON.parse(localStorage.getItem('site_leads') || '[]');
          leads.push(payload); localStorage.setItem('site_leads', JSON.stringify(leads));
        }
        form.reset();
        form.style.display = 'none';
        const ok = document.getElementById('form-success');
        if (ok) ok.classList.add('show'); else toast(cfg.successText || 'Заявка отправлена!', true);
      } catch (err) {
        toast('Не удалось отправить. Позвоните нам: ' + (window.SITE?.contacts?.phone || ''), false);
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = btn.dataset.label; }
      }
    });
  });
});

/* ---------- Тост ---------- */
window.toast = function (msg, ok = true) {
  let t = document.querySelector('.toast');
  if (!t) {
    t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t);
  }
  t.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6 9 17l-5-5"/></svg>${msg}`;
  t.style.borderLeft = ok ? '4px solid #4caf7d' : '4px solid #e05252';
  requestAnimationFrame(() => t.classList.add('show'));
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove('show'), 4200);
};

/* ---------- Форматирование цены ---------- */
window.fmtPrice = n => new Intl.NumberFormat('ru-RU').format(Math.round(n)) + ' ₽';
