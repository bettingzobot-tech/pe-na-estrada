// Teste de fumaça do app: abre o build no Chromium (Playwright), simula uma conta
// logada com plano ativo, cola uma agenda, monta o cronograma e passa por todas as abas.
// Falha se houver erro de JavaScript ou se a arte sair vazia.
//
//   npm test                         (testa dist/, gera o build antes se precisar)
//   node tools/smoke-test.mjs URL    (testa outro endereço, ex.: o site publicado)
//
// Com PNE_SHOTS=pasta salva capturas de tela de cada aba.
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import crypto from 'node:crypto';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

let base = process.argv[2];
let servidor;
if (!base) {
  if (!fs.existsSync('dist/app.html')) {
    console.error('Rode npm run build antes.');
    process.exit(1);
  }
  servidor = spawn(process.execPath, ['tools/serve.mjs', 'dist', '5199'], { stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 600));
  base = 'http://localhost:5199/';
}

const AGENDA = `SEXTA 12/12/2026 - RECIFE - PE
Voo GOL G3 1234 saída 06:10 Guarulhos chegada 09:00 Recife localizador ABC123
Hotel: Mar Hotel
Show 23:00 no Clube Atlântico
Endereço: Av. Boa Viagem, 1000, Recife - PE
SÁBADO 13/12/2026 - CAMPINAS - SP
Saída da van 14:00 100 km
Hotel: Ibis Campinas
Show 22:00 no Espaço Arena`;

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
// tudo que sai para a internet (Supabase, mapas, clima) é bloqueado: o teste é do app em si
await ctx.route(/^https?:\/\/(?!localhost)/, (r) => r.abort());
await ctx.addInitScript(() => {
  if (sessionStorage.getItem('pne_teste')) return;
  sessionStorage.setItem('pne_teste', '1');
  localStorage.clear();
  localStorage.setItem('sb-teste-auth-token', JSON.stringify({ user: { id: 'u1', email: 'teste@exemplo.com' } }));
  localStorage.setItem('pne_lic', JSON.stringify({ h: 'teste', ate: Date.now() + 20 * 864e5, d: 30 }));
});

const page = await ctx.newPage();
const erros = [];
page.on('pageerror', (e) => erros.push(e.message));
await page.goto(base + 'app.html', { waitUntil: 'load' });
await page.waitForTimeout(800);

await page.fill('#txt', AGENDA);
await page.click('[data-a="montar"]');
await page.waitForTimeout(2500);
const arte = await page.evaluate(() => {
  const c = document.querySelector('#cv');
  if (!c || !c.width) return null;
  const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
  let cores = new Set();
  for (let i = 0; i < d.length; i += 4 * 97) cores.add((d[i] << 16) | (d[i + 1] << 8) | d[i + 2]);
  return { w: c.width, h: c.height, cores: cores.size, url: c.toDataURL() };
});
const shows = await page.evaluate(() => (typeof D !== 'undefined' ? D.shows.length : -1));

const abas = await page.$$eval('nav [data-tab]', (a) => a.map((x) => x.dataset.tab));
for (const t of abas) {
  await page.click(`nav [data-tab="${t}"]`);
  await page.waitForTimeout(400);
  if (process.env.PNE_SHOTS) await page.screenshot({ path: `${process.env.PNE_SHOTS}/aba-${t}.png` });
}

await browser.close();
servidor?.kill();

const falhas = [];
if (erros.length) falhas.push('Erros de JavaScript:\n  ' + erros.join('\n  '));
if (shows !== 2) falhas.push(`Esperava 2 shows lidos, li ${shows}.`);
if (!arte || arte.cores < 20) falhas.push('A arte do cronograma saiu vazia.');
if (abas.length < 5) falhas.push('Menu de abas incompleto: ' + abas.join(', '));

const assinatura = arte ? crypto.createHash('sha1').update(arte.url).digest('hex').slice(0, 12) : '-';
console.log(`abas: ${abas.join(', ')}`);
console.log(`shows lidos: ${shows} · arte ${arte?.w}x${arte?.h}, ${arte?.cores} cores · assinatura ${assinatura}`);
if (falhas.length) {
  console.error('✘ ' + falhas.join('\n✘ '));
  process.exit(1);
}
console.log('✔ app OK');
