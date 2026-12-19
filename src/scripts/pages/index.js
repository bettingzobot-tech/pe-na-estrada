/* Preencha estes dois campos e publique de novo. */
const APP_URL = 'app.html';
const WHATSAPP = '5575981122376'; /* ex.: 5511999999999 (só números, com 55 e DDD) */
document.querySelectorAll('[data-app]').forEach((a) => {
  const t = /Solicitar|Abrir o app/.test(a.textContent);
  if (t) a.textContent = 'Solicitar teste grátis';
  if (t) {
    a.href = 'cadastro.html';
  } else {
    a.href =
      'https://wa.me/' +
      WHATSAPP +
      '?text=' +
      encodeURIComponent('Olá! Quero assinar o Pé na Estrada.');
    a.target = '_blank';
    a.rel = 'noopener';
  }
});
document.querySelectorAll('[data-open]').forEach((a) => {
  a.href = APP_URL;
});
if (WHATSAPP) {
  const c = document.getElementById('ct');
  c.textContent =
    ' Contato: WhatsApp ' + WHATSAPP.replace(/^55(\d\d)(\d{4,5})(\d{4})$/, '($1) $2-$3');
}
