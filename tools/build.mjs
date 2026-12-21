// Build do Pé na Estrada.
//
//   node tools/build.mjs                -> dist/         (site + PWA, publicar no Netlify/Cloudflare/GitHub Pages)
//   node tools/build.mjs --target=native -> dist-native/ (pasta usada pelo Capacitor para Android/iOS)
//
// O que faz:
//  - copia public/ (bibliotecas, ícones, fontes, modelos) como está;
//  - para cada src/*.html, troca cada bloco <!-- bundle: nome.js --> ... <!-- /bundle -->
//    por UM arquivo minificado com hash no nome (os scripts são concatenados na ordem,
//    exatamente como estavam no HTML original, então o comportamento não muda);
//  - minifica o CSS de cada página com hash no nome;
//  - web: gera o service worker com a lista de arquivos e uma versão nova a cada build;
//  - native: inclui a ponte nativa (src/scripts/native/bridge.js) e deixa de fora
//    o que não vai para as lojas (página de vendas, painel admin, service worker).
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import * as esbuild from 'esbuild';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SRC = path.join(ROOT, 'src');
const PUB = path.join(ROOT, 'public');
const target = (process.argv.find((a) => a.startsWith('--target=')) || '--target=web').split('=')[1];
const NATIVE = target === 'native';
const DEMO = target === 'demo'; // demonstração sem login (para mostrar o app sem conta)
const OUT = path.join(ROOT, NATIVE ? 'dist-native' : DEMO ? 'dist-demo' : 'dist');
const pkg = JSON.parse(await fs.readFile(path.join(ROOT, 'package.json'), 'utf8'));

const hash = (s) => crypto.createHash('sha256').update(s).digest('hex').slice(0, 10);
const emitted = new Map(); // conteúdo -> caminho (reaproveita arquivos iguais entre páginas)
const assets = new Set();

async function emit(base, ext, content) {
  const key = ext + ':' + content;
  if (emitted.has(key)) return emitted.get(key);
  const rel = `assets/${base}.${hash(content)}.${ext}`;
  await fs.writeFile(path.join(OUT, rel), content);
  emitted.set(key, rel);
  assets.add(rel);
  return rel;
}

async function js(name, files) {
  const code = (await Promise.all(files.map((f) => fs.readFile(path.join(SRC, f), 'utf8')))).join('\n');
  let out;
  try {
    out = (
      await esbuild.transform(code, {
        loader: 'js',
        minify: true,
        charset: 'utf8',
        legalComments: 'none',
        target: 'es2020',
      })
    ).code;
  } catch (e) {
    throw new Error(`Falha ao minificar ${name} (${files.join(', ')}):\n${e.message}`);
  }
  return emit(name.replace(/\.js$/, ''), 'js', out);
}

async function css(file) {
  const code = await fs.readFile(path.join(SRC, file), 'utf8');
  const out = (await esbuild.transform(code, { loader: 'css', minify: true, charset: 'utf8' })).code;
  return emit(path.basename(file, '.css'), 'css', out);
}

async function bridge() {
  const r = await esbuild.build({
    entryPoints: [path.join(SRC, 'scripts/native/bridge.js')],
    bundle: true,
    format: 'iife',
    minify: true,
    target: ['safari15', 'chrome90'],
    write: false,
    legalComments: 'none',
  });
  return emit('bridge', 'js', r.outputFiles[0].text);
}

async function page(file) {
  let html = await fs.readFile(path.join(SRC, file), 'utf8');

  for (const m of [...html.matchAll(/<link rel="stylesheet" href="(styles\/[^"]+\.css)">/g)])
    html = html.replace(m[0], `<link rel="stylesheet" href="${await css(m[1])}">`);

  for (const m of [...html.matchAll(/<!-- bundle: ([\w.-]+) -->([\s\S]*?)<!-- \/bundle -->/g)]) {
    const files = [...m[2].matchAll(/<script src="([^"]+)"><\/script>/g)].map((x) => x[1]);
    html = html.replace(m[0], `<script src="${await js(m[1], files)}"></script>`);
  }

  html = html.replace(
    '<!-- native-bridge -->',
    NATIVE
      ? `<script src="${await bridge()}"></script>`
      : DEMO
        ? `<script src="${await js('demo.js', ['scripts/demo/demo.js'])}"></script>`
        : ''
  );
  await fs.writeFile(path.join(OUT, file), html);
}

async function serviceWorker(pages) {
  const shell = [...pages, ...assets, 'supabase.min.js', '591.supabase.js', 'vendor/qrcode.js'];
  const fonts = (await fs.readdir(path.join(PUB, 'fonts'))).map((f) => 'fonts/' + f);
  const icons = ['icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'manifest.webmanifest', 'exemplo.jpg'];
  const lista = [...shell, ...fonts, ...icons].sort();
  const versao = `pne-${pkg.version}-${hash(lista.join('|'))}`;
  const tpl = await fs.readFile(path.join(SRC, 'sw.template.js'), 'utf8');
  await fs.writeFile(
    path.join(OUT, 'sw.js'),
    tpl.replace('__VERSAO__', versao).replace('__ARQUIVOS__', JSON.stringify(lista))
  );
  return versao;
}

// ---------------------------------------------------------------------------
const t0 = Date.now();
await fs.rm(OUT, { recursive: true, force: true });
await fs.cp(PUB, OUT, { recursive: true });
await fs.mkdir(path.join(OUT, 'assets'), { recursive: true });

const todas = (await fs.readdir(SRC)).filter((f) => f.endsWith('.html'));
const paginas =
  NATIVE || DEMO ? todas.filter((f) => !['index.html', 'admin.html'].includes(f)) : todas;
for (const p of paginas) await page(p);

let extra = '';
if (NATIVE) {
  // No app de loja não há página de vendas: abre direto no aplicativo.
  await fs.writeFile(
    path.join(OUT, 'index.html'),
    '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">' +
      '<style>html,body{margin:0;height:100%;background:#0b0d12}</style><script>location.replace("app.html")</script>'
  );
  for (const f of ['CNAME', '.nojekyll', '.htaccess', 'manifest.webmanifest'])
    await fs.rm(path.join(OUT, f), { force: true });
} else if (DEMO) {
  // a demonstração abre direto no app
  const app = await fs.readFile(path.join(OUT, 'app.html'), 'utf8');
  await fs.writeFile(
    path.join(OUT, 'index.html'),
    app.replace(
      '</title>',
      '</title><meta name="claude:search" content="Demonstração do app Pé na Estrada: cole a agenda de shows e o app monta o cronograma de turnê em imagem e PDF para a equipe. Abas para criar, ver o cronograma, alinhar, mapa de palco, editar e conta, em tema escuro com menu inferior.">'
    )
  );
  for (const f of ['CNAME', '.nojekyll', '.htaccess', 'manifest.webmanifest'])
    await fs.rm(path.join(OUT, f), { force: true });
} else {
  extra = ' · service worker ' + (await serviceWorker(paginas));
  // para conferir qual versão está no ar: https://penaestrada.online/versao.txt
  const commit = (process.env.GITHUB_SHA || '').slice(0, 7);
  await fs.writeFile(
    path.join(OUT, 'versao.txt'),
    `Pé na Estrada ${pkg.version}${commit ? ' · ' + commit : ''} · gerado em ${new Date().toISOString()}\n`
  );
}

console.log(
  `✔ ${path.basename(OUT)}: ${paginas.length} páginas, ${assets.size} arquivos gerados${extra} (${Date.now() - t0} ms)`
);
