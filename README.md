# Pé na Estrada

Cronograma de turnê pronto para a equipe: site de vendas, app web (PWA) e app nativo
para **Android** e **iOS**, tudo a partir do mesmo código.

## Estrutura

```
src/                      código-fonte (é aqui que se edita)
  app.html, index.html…   páginas (o HTML só lista os scripts; o build junta tudo)
  styles/                 CSS de cada página (app.css tem a "camada de acabamento" no fim)
  scripts/
    app/main/01…21-*.js   o aplicativo, separado por assunto (agenda, mapa de palco, desenho…)
    app/licenca-e-conta.js licença, Pix e sincronização com o Supabase
    app/alinhamento-painel.js aba Alinhamento
    shared/ficha-core.js  regras da Ficha do Show (usadas pelo app e por ficha.html)
    data/                 dados grandes: aeroportos e 5.571 municípios
    pages/                scripts das outras páginas (login, cadastro, admin, ficha, vendas)
    native/bridge.js      ponte nativa (só entra no app de loja)
  sw.template.js          service worker (o build preenche versão e arquivos)
public/                   arquivos copiados como estão: bibliotecas, ícones, fontes, modelos
assets/                   imagens-fonte do ícone e da splash (npm run icons)
android/  ios/            projetos nativos (Capacitor)
tools/                    build, servidor local, teste e geradores
```

Os scripts de cada bloco `<!-- bundle: … -->` são concatenados **na ordem** em um único
arquivo minificado, como era no HTML original. O teste confirma que a arte gerada é
idêntica pixel a pixel à da versão 117.

## Comandos

Requer **Node 24** (`nvm use`).

| Comando | O que faz |
| --- | --- |
| `npm install` | instala as dependências |
| `npm run dev` | gera `dist/` e abre em http://localhost:5173 |
| `npm run build` | gera o site em `dist/` (é isto que se publica) |
| `npm test` | abre o app no Chromium, monta um cronograma e passa por todas as abas |
| `npm run build:native` | gera `dist-native/` para o app de loja |
| `npm run android` / `npm run ios` | sincroniza e abre no Android Studio / Xcode |
| `npm run icons` | refaz ícone e splash de Android e iOS a partir do logo |
| `npm run format` | formata o código |

Para lançar uma versão nova, mude `version` no `package.json`: ela vira a versão do site
(cache do service worker), do Android (`versionName`/`versionCode`) e deve ser copiada no
Xcode (Marketing Version).

## Publicar o site

`npm run build` e envie a pasta **`dist/`** (Netlify Drop, Cloudflare Pages ou GitHub
Pages). O domínio `penaestrada.online` está no arquivo `public/CNAME`.

## App Android (Google Play)

**Pelo GitHub (sem instalar nada):** envie o projeto para um repositório e rode
*Actions › Android › Run workflow*. Sai um **APK de teste** para instalar no celular.
Para gerar o **AAB assinado** da Play Store, crie a chave uma vez:

```bash
keytool -genkey -v -keystore pe-na-estrada.jks -keyalg RSA -keysize 2048 -validity 10000 -alias penaestrada
base64 -w0 pe-na-estrada.jks   # copie o resultado
```

e cadastre em *Settings › Secrets › Actions*: `ANDROID_KEYSTORE_BASE64`,
`ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` (`penaestrada`), `ANDROID_KEY_PASSWORD`.
**Guarde o `.jks` e as senhas fora do Git:** sem eles não dá para atualizar o app.

**No computador:** `npm run android`, depois *Build › Generate Signed Bundle* no Android
Studio (ou copie `android/keystore.properties.example` para `keystore.properties`).

## App iOS (App Store)

Precisa de um Mac com Xcode e conta Apple Developer. `npm run ios`, escolha o *Team* em
*Signing & Capabilities* e use *Product › Archive*. O workflow *iOS* do GitHub só confere
que o projeto compila.

## O que muda dentro do app de loja

A ponte `src/scripts/native/bridge.js` adapta:

- **Baixar imagem / PDF / backup** → salva no aparelho e abre "Compartilhar" (WhatsApp, Arquivos, Fotos…);
- **links externos e WhatsApp** → abrem no navegador/app do sistema;
- **botão voltar do Android** → volta para a aba Criar e depois fecha o app;
- barra de status, splash e teclado nativos; abre direto no login/app (sem a página de vendas);
- **compra de planos (preços, Pix, "Pedir este plano") fica escondida.** Google e Apple
  proíbem vender assinatura digital fora do sistema de pagamento deles. No app o cliente
  entra com a conta ou ativa a licença; a compra continua no site.
- links de confirmação e de "esqueci a senha" apontam para `https://penaestrada.online`.

## Antes de enviar às lojas

- [ ] **Exclusão de conta dentro do app** (exigência da Apple e da Google para apps com
      cadastro). Precisa de uma função no Supabase (Edge Function com a chave de serviço)
      e de um botão na aba Conta. Não incluído ainda.
- [ ] Página de **política de privacidade** publicada (URL pedida nas duas lojas).
- [ ] Capturas de tela, descrição e classificação etária nas lojas.
- [ ] Testar no aparelho: login, montar, baixar/compartilhar, foto do artista, voltar.
- [ ] "Falar": dentro do app nativo o ditado do navegador não existe; o botão foca o texto e
      orienta a usar o microfone do teclado do celular (funciona bem). Um plugin de voz
      nativo pode ser adicionado depois.
