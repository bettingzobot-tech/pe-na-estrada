/*
 * Ponte nativa (Android / iOS via Capacitor).
 *
 * Entra só no build "native" (npm run build:native). Carrega antes de todos os
 * outros scripts da página e adapta o que funciona diferente dentro de um app:
 *  - downloads (imagem, PDF, backup)  -> salva no aparelho e abre "Compartilhar"
 *  - links externos e window.open      -> navegador do sistema / WhatsApp
 *  - botão voltar do Android           -> volta para a aba anterior
 *  - barra de status, splash e teclado
 *  - marca <html class="nativo"> para esconder o que não pode existir nas lojas
 *    (venda de planos dentro do app).
 */
import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { Browser } from '@capacitor/browser';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';
import { Keyboard } from '@capacitor/keyboard';

const SITE = 'https://penaestrada.online/';

if (Capacitor.isNativePlatform()) {
  const plataforma = Capacitor.getPlatform();
  document.documentElement.classList.add('nativo', 'nativo-' + plataforma);

  window.PNE_NATIVE = {
    platform: plataforma,
    site: SITE,
    downloads: { save: salvarECompartilhar },
  };

  /* ---------- arquivos: salvar e compartilhar ---------- */
  function blobParaBase64(blob) {
    return new Promise((ok, erro) => {
      const r = new FileReader();
      r.onload = () => ok(String(r.result).split(',')[1] || '');
      r.onerror = () => erro(r.error);
      r.readAsDataURL(blob);
    });
  }

  function nomeSeguro(nome) {
    return (
      String(nome || 'arquivo')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^\w.\- ]+/g, '-')
        .trim() || 'arquivo'
    );
  }

  async function salvarECompartilhar({ filename, data }) {
    const blob = data instanceof Blob ? data : new Blob([data]);
    const path = 'exportados/' + nomeSeguro(filename);
    const res = await Filesystem.writeFile({
      path,
      data: await blobParaBase64(blob),
      directory: Directory.Cache,
      recursive: true,
    });
    await Share.share({ title: filename, files: [res.uri], dialogTitle: 'Enviar ou salvar' }).catch(
      (e) => {
        // o usuário fechar a folha de compartilhamento não é erro
        if (!/cancel/i.test(String(e && e.message))) throw e;
      }
    );
  }

  // Qualquer <a download href="blob:..."> clicado por código vira salvar/compartilhar.
  const clickOriginal = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    if (this.hasAttribute('download') && /^(blob|data):/.test(this.href)) {
      const nome = this.getAttribute('download') || 'arquivo';
      fetch(this.href)
        .then((r) => r.blob())
        .then((b) => salvarECompartilhar({ filename: nome, data: b }))
        .catch(() => window.say && window.say('Não foi possível salvar o arquivo.'));
      return;
    }
    return clickOriginal.call(this);
  };

  /* ---------- links externos ---------- */
  const externo = (url) => {
    try {
      const u = new URL(url, location.href);
      return /^https?:$/.test(u.protocol) && u.host !== location.host;
    } catch (e) {
      return false;
    }
  };
  const abrirFora = (url) => {
    const u = new URL(url, location.href);
    // WhatsApp, telefone e e-mail vão direto para o app do sistema
    if (/^(wa\.me|api\.whatsapp\.com)$/.test(u.host)) {
      location.href = u.href;
      return;
    }
    Browser.open({ url: u.href, presentationStyle: 'popover' });
  };

  const openOriginal = window.open;
  window.open = function (url, alvo, ...resto) {
    if (url && externo(url)) {
      abrirFora(url);
      return null;
    }
    return openOriginal.call(window, url, alvo, ...resto);
  };

  document.addEventListener(
    'click',
    (e) => {
      const a = e.target.closest && e.target.closest('a[href]');
      if (!a || e.defaultPrevented || a.hasAttribute('download')) return;
      if (externo(a.href)) {
        e.preventDefault();
        abrirFora(a.href);
      }
    },
    false
  );

  /* ---------- botão voltar (Android) ---------- */
  App.addListener('backButton', ({ canGoBack }) => {
    const aba = document.querySelector('nav [data-tab][aria-current="true"]');
    if (aba && aba.dataset.tab !== 'criar' && typeof window.tab === 'function') {
      window.tab('criar');
      return;
    }
    const pagina = location.pathname.split('/').pop();
    if (canGoBack && pagina !== 'app.html' && pagina !== 'entrar.html') history.back();
    else App.exitApp();
  });

  /* ---------- aparência nativa ---------- */
  const corFundo = () => getComputedStyle(document.body).backgroundColor || '#0b0d12';
  const claro = () => document.documentElement.dataset.theme === 'light';
  async function pintaBarra() {
    try {
      await StatusBar.setStyle({ style: claro() ? Style.Light : Style.Dark });
      if (plataforma === 'android') await StatusBar.setBackgroundColor({ color: corFundo() });
    } catch (e) {}
  }
  new MutationObserver(pintaBarra).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });

  if (plataforma === 'ios') Keyboard.setAccessoryBarVisible({ isVisible: true }).catch(() => {});

  addEventListener('load', () => {
    pintaBarra();
    setTimeout(() => SplashScreen.hide({ fadeOutDuration: 250 }).catch(() => {}), 150);
  });
}
