// Baixa as fontes do Google Fonts para public/fonts (uso offline e no app nativo).
// Uso: node tools/fetch-fonts.mjs   (só precisa rodar de novo se mudar a lista de fontes)
import fs from 'node:fs/promises';
import path from 'node:path';

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
const CONJUNTOS = {
  app: 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&family=Anton&family=Bebas+Neue&family=Oswald:wght@600&family=Playfair+Display:wght@800&family=Righteous&family=Permanent+Marker&family=Orbitron:wght@800&family=Pacifico&display=swap',
  site: 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap',
};
const MANTER = /\/\* (latin|latin-ext) \*\//;
const out = path.resolve('public/fonts');
await fs.mkdir(out, { recursive: true });

for (const [nome, url] of Object.entries(CONJUNTOS)) {
  const css = await (await fetch(url, { headers: { 'user-agent': UA } })).text();
  const blocos = css.split(/(?=\/\* [a-z-]+ \*\/)/).filter((b) => MANTER.test(b));
  let final = '';
  for (const b of blocos) {
    const m = /url\((https:[^)]+\.woff2)\)/.exec(b);
    if (!m) continue;
    const arq = path.basename(new URL(m[1]).pathname);
    try {
      await fs.access(path.join(out, arq));
    } catch {
      await fs.writeFile(path.join(out, arq), Buffer.from(await (await fetch(m[1])).arrayBuffer()));
    }
    final += b.replace(m[1], arq);
  }
  await fs.writeFile(path.join(out, nome + '.css'), final);
  console.log(nome, blocos.length, 'faces');
}
