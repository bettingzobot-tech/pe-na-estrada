/* Modo demonstração (npm run build:demo): entra sem login, com plano ativo de teste.
   Nada é enviado a servidor; tudo fica só no navegador de quem está testando. */
(function () {
  window.PNE_DEMO = true;
  try {
    if (!localStorage.getItem('pne_demo')) {
      localStorage.setItem('pne_demo', '1');
      localStorage.setItem(
        'sb-demo-auth-token',
        JSON.stringify({ user: { id: 'demo', email: 'demo@penaestrada.online' } })
      );
      localStorage.setItem('pne_lic', JSON.stringify({ h: 'demo', ate: Date.now() + 365 * 864e5, d: 365 }));
    }
  } catch (e) {}
  addEventListener('DOMContentLoaded', () => {
    const b = document.createElement('div');
    b.textContent = 'Demonstração · login, nuvem e downloads desativados aqui';
    b.style.cssText =
      'padding:6px 12px;text-align:center;font:600 12.5px/1.3 "Plus Jakarta Sans",system-ui,sans-serif;background:#f1a94e;color:#1a1200';
    document.body.prepend(b);
  });
})();
