/* Общие компоненты: карточки проектов, модальное окно с фото */
window.houseSVG = `<svg class="ph__house" viewBox="0 0 400 260" fill="none" aria-hidden="true">
  <g stroke="rgba(255,255,255,.95)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
    <path d="M40 150 L200 40 L360 150"/>
    <rect x="80" y="150" width="240" height="90"/>
    <rect x="170" y="95" width="60" height="55"/>
    <path d="M200 110 v30 M185 125 h30" opacity=".85"/>
  </g>
  <g fill="#ffb37a">
    <rect x="105" y="175" width="30" height="38" rx="2"/><rect x="175" y="175" width="30" height="38" rx="2"/>
    <rect x="240" y="175" width="30" height="38" rx="2"/><rect x="305" y="175" width="30" height="38" rx="2"/>
    <rect x="190" y="110" width="20" height="25" rx="2"/>
  </g>
</svg>`;

/* Адаптивные изображения: из URL с параметром w= генерируем srcset 800w/1600w.
   Браузер сам выберет размер под экран и DPI — на телефонах грузится ~800px версия. */
window.imgSrcset = src => {
  if (!/[?&]w=\d+/.test(src)) return '';
  const base = src.replace(/([?&]w=)\d+/, '$1');
  return `${base}800 800w, ${base}1600 1600w`;
};
window.imgAttrs = (src, alt = '') => {
  const ss = imgSrcset(src);
  return `src="${src}"${ss ? ` srcset="${ss}" sizes="(max-width: 700px) 100vw, 50vw"` : ''} alt="${alt}" decoding="async"`;
};

/* Медиа-блок: фото или градиент-заглушка */
function mediaHTML(src, cls = '', alt = '') {
  if (src) return `<img ${imgAttrs(src, alt)} loading="lazy" class="ph-img">`;
  return `<div class="ph-fallback"></div>`;
}

const I = {
  area: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 3v18"/></svg>',
  floors: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21h18M5 21V8l7-5 7 5v13"/><path d="M9 21v-6h6v6"/></svg>',
  bed: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 18V8M3 12h18v6M21 12V9a2 2 0 0 0-2-2h-5v5"/></svg>',
  ruler: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 17 17 2l5 5L7 22z"/><path d="m8 11 2 2M5 14l2 2M11 8l2 2"/></svg>'
};

window.projectCard = p => `
  <article class="project-card reveal">
    <div class="project-card__media ${p.ph}">
      ${mediaHTML(p.images && p.images[0], '', p.name)}
      ${!p.images ? houseSVG : ''}
      <span class="project-card__area">${p.area} м² · ${p.floors} эт.</span>
      <span class="project-card__photos">${(p.images || []).length || '—'} фото</span>
      <span class="project-card__price">от ${fmtPrice(p.price)}</span>
      <span class="project-card__region">Цена строительства в Новосибирске</span>
    </div>
    <div class="project-card__body">
      <h3>${p.name}</h3>
      <div class="project-card__meta">
        <span>${I.area}${p.area} м²</span>
        <span>${I.floors}${p.floors} ${plural(p.floors,'этаж','этажа','этажей')}</span>
        <span>${I.bed}${p.bedrooms} ${plural(p.bedrooms,'спальня','спальни','спален')}</span>
        <span>${I.ruler}${p.size}</span>
      </div>
      <div class="project-card__actions">
        <button class="btn btn--ghost btn--sm" data-project-details="${p.id}">Подробнее</button>
        <button class="btn btn--primary btn--sm" data-calc-project="${p.id}">Рассчитать этот дом</button>
      </div>
    </div>
  </article>`;

window.plural = (n, one, few, many) => {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
};

/* ---------- Модальное окно проекта ---------- */
window.openProjectModal = id => {
  const p = window.SITE.projects.find(x => x.id === id);
  if (!p) return;
  let m = document.getElementById('project-modal');
  if (!m) {
    m = document.createElement('div');
    m.id = 'project-modal';
    m.className = 'modal-backdrop';
    m.innerHTML = `<div class="modal" role="dialog" aria-modal="true">
      <button class="modal__close" aria-label="Закрыть">×</button>
      <div class="modal__media"></div>
      <div class="modal__body"></div>
    </div>`;
    document.body.appendChild(m);
    m.addEventListener('click', e => { if (e.target === m || e.target.classList.contains('modal__close')) closeModal(m); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(m); });
  }
  const media = m.querySelector('.modal__media');
  const imgs = p.images || [];
  media.innerHTML = imgs.length
    ? `<img ${imgAttrs(imgs[0], p.name)} id="modal-main-img" style="width:100%;height:100%;object-fit:cover">`
    : houseSVG;

  const thumbs = imgs.length > 1 ? `
    <div class="modal__thumbs">
      ${imgs.map((src, i) => `<img src="${src.replace(/([?&]w=)\d+/, '$1800')}" data-mi="${i}" alt="Фото ${i+1} проекта ${p.name}" loading="lazy" decoding="async" class="${i===0?'active':''}">`).join('')}
    </div>` : '';

  m.querySelector('.modal__body').innerHTML = `
    ${thumbs}
    <h2>${p.name}</h2>
    <div class="modal__price-big">от ${fmtPrice(p.price)} <small style="font-size:.9rem;color:var(--gray);font-weight:600">· ${p.kit}</small></div>
    <div class="modal__grid">
      <div class="modal__stat"><b>${p.area} м²</b><span>общая площадь</span></div>
      <div class="modal__stat"><b>${p.floors}</b><span>${plural(p.floors,'этаж','этажа','этажей')}</span></div>
      <div class="modal__stat"><b>${p.bedrooms}</b><span>${plural(p.bedrooms,'спальня','спальни','спален')}</span></div>
      <div class="modal__stat"><b>${p.size}</b><span>габариты</span></div>
    </div>
    <div class="modal__cols">
      <div>
        <h4>Планировка</h4>
        <ul>${p.plan.map(x => `<li>${x}</li>`).join('')}</ul>
      </div>
      <div>
        <h4>Комплектация</h4>
        <ul>${p.completes.map(x => `<li>${x}</li>`).join('')}</ul>
      </div>
    </div>
    <div class="modal__actions">
      <button class="btn btn--primary" data-modal-calc="${p.id}">Рассчитать этот дом</button>
      <button class="btn btn--ghost" data-modal-close>Закрыть</button>
    </div>
    <p class="modal__note">* Демонстрационные цены для Новосибирска и Новосибирской области. Точная смета и фото реальных объектов — после консультации.</p>`;

  // переключение фото по миниатюрам
  m.querySelectorAll('.modal__thumbs img').forEach(t => t.addEventListener('click', () => {
    document.getElementById('modal-main-img').src = imgs[+t.dataset.mi];
    m.querySelectorAll('.modal__thumbs img').forEach(x => x.classList.remove('active'));
    t.classList.add('active');
  }));

  m.querySelector('[data-modal-close]').addEventListener('click', () => closeModal(m));
  m.querySelector('[data-modal-calc]').addEventListener('click', () => {
    closeModal(m);
    location.href = `calculator.html?area=${p.area}&floors=${p.floors}`;
  });
  m.classList.add('open');
  document.body.style.overflow = 'hidden';
};
function closeModal(m) { m.classList.remove('open'); document.body.style.overflow = ''; }

/* Кнопки «Рассчитать этот дом» / «Подробнее» */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-calc-project]');
  if (b) {
    const p = window.SITE?.projects.find(x => x.id === b.dataset.calcProject);
    if (p) location.href = `calculator.html?area=${p.area}&floors=${p.floors}`;
  }
  const d = e.target.closest('[data-project-details]');
  if (d) openProjectModal(d.dataset.projectDetails);
});
