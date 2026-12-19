// Gera as imagens-fonte de ícone e splash (assets/*.png) a partir do logo vetorial.
// Depois rode: npm run assets   (gera todos os tamanhos para Android e iOS)
const { chromium } = require('playwright');
const path = require('path');
const OUT = path.join(__dirname, '..', 'assets');
const GRAD = '<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2b7bff"/><stop offset="1" stop-color="#0a2f8f"/></linearGradient>';
const MARCA = '<path d="M41 12h14l31 74H10z" fill="#fff"/><path d="M46.2 16h3.6l1.1 9h-5.8zM45 31h6l1.6 12h-9.2z" fill="#1463ff" opacity=".35"/><g fill="#ff9f1c" transform="rotate(-10 48 62)"><ellipse cx="48" cy="58" rx="10.5" ry="13.5"/><path d="M41.5 72.5c0-2.5 3-3.8 6.5-3.8s6.5 1.3 6.5 3.8c0 5-2.5 8.5-6.5 8.5s-6.5-3.5-6.5-8.5z"/><circle cx="39.5" cy="40.5" r="3.4"/><circle cx="46" cy="37.5" r="3.2"/><circle cx="52.5" cy="38" r="2.9"/><circle cx="58" cy="41.5" r="2.5"/></g>';
const svg = (s, corpo, fundo = 'transparent') =>
  `<html><body style="margin:0;background:${fundo}"><svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 96 96"><defs>${GRAD}</defs>${corpo}</svg></body></html>`;
const pecas = {
  // ícone completo (iOS e Android antigo): fundo em gradiente até a borda
  'icon-only.png': [1024, `<rect width="96" height="96" fill="url(#g)"/>${MARCA}`],
  // Android adaptativo: frente (logo dentro da área segura de 66%) e fundo
  'icon-foreground.png': [1024, `<g transform="translate(16.3 16.3) scale(.66)">${MARCA}</g>`],
  'icon-background.png': [1024, `<rect width="96" height="96" fill="url(#g)"/>`],
};
const splash = (fundo) =>
  `<html><body style="margin:0;width:2732px;height:2732px;display:grid;place-items:center;background:${fundo}"><div style="display:grid;justify-items:center;gap:56px"><svg width="520" height="520" viewBox="0 0 96 96"><defs>${GRAD}</defs><rect width="96" height="96" rx="24" fill="url(#g)"/>${MARCA}</svg><div style="font:800 120px/1 'Plus Jakarta Sans',system-ui,sans-serif;letter-spacing:-3px;color:#eceff6">Pé na Estrada</div></div></body></html>`;
(async () => {
  const b = await chromium.launch();
  for (const [nome, [s, corpo]] of Object.entries(pecas)) {
    const p = await b.newPage({ viewport: { width: s, height: s } });
    await p.setContent(svg(s, corpo));
    await p.screenshot({ path: path.join(OUT, nome), omitBackground: true });
    await p.close();
  }
  for (const nome of ['splash.png', 'splash-dark.png']) {
    const p = await b.newPage({ viewport: { width: 2732, height: 2732 } });
    await p.setContent(splash('#0b0d12'));
    await p.screenshot({ path: path.join(OUT, nome) });
    await p.close();
  }
  await b.close();
  console.log('assets/ prontos');
})();
