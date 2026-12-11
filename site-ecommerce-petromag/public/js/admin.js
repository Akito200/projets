(function () {
  'use strict';
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  $$('form[data-confirm]').forEach(f => f.addEventListener('submit', e => { if (!confirm(f.dataset.confirm)) e.preventDefault(); }));
  $$('[data-print]').forEach(b => b.addEventListener('click', () => window.print()));
  $$('[data-autosubmit]').forEach(el => el.addEventListener('change', () => el.form.submit()));

  // Variantes produit : ajouter / retirer une ligne
  const rows = document.getElementById('variantRows');
  const tpl = document.getElementById('variantTpl');
  document.getElementById('addVariant')?.addEventListener('click', () => rows.appendChild(tpl.content.cloneNode(true)));
  rows?.addEventListener('click', e => {
    const btn = e.target.closest('[data-remove-row]');
    if (btn && rows.children.length > 1) rows.removeChild(btn.closest('tr'));
  });

  // Menu mobile admin
  document.getElementById('admMenu')?.addEventListener('click', () => document.body.classList.toggle('adm-nav-open'));

  // Graphique des ventes (barres)
  const chart = document.getElementById('salesChart');
  if (chart) {
    const data = JSON.parse(chart.dataset.points);
    const max = Math.max(1, ...data.map(d => d.s));
    chart.innerHTML = data.map(d => {
      const h = Math.round((d.s / max) * 100);
      const day = new Date(d.d + 'T00:00:00').toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
      return `<div class="bar" title="${day} : ${d.n} commande(s), ${Math.round(d.s).toLocaleString('fr-FR')} DH"><i style="height:${Math.max(h, d.s ? 3 : 0)}%"></i><span>${day}</span></div>`;
    }).join('');
  }
})();
