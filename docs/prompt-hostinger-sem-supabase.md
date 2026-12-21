# Prompt: trocar o Supabase por PHP + MySQL na Hostinger

Copie tudo abaixo da linha e cole no assistente de IA da Hostinger (ou em qualquer
desenvolvedor PHP).

---

Preciso de um backend em **PHP 8 + MySQL** na minha hospedagem Hostinger para substituir o
Supabase no meu site estático **penaestrada.online** (pasta `public_html`). O front-end já
está pronto e **não deve ser reescrito**: crie uma API em `public_html/api/` e um arquivo
JavaScript `public_html/api/sb-compat.js` que imite a parte do cliente `supabase-js` v2 usada
pelo site, para que o código atual funcione trocando só a criação do cliente.

## 1. Banco MySQL (utf8mb4)

Crie as tabelas (ids `CHAR(36)` UUID, datas `DATETIME(3)` em UTC, JSON em colunas `JSON`):

- **usuarios**: id, email (único, minúsculo), senha_hash (bcrypt; aceitar hashes `$2a$`
  vindos do Supabase com `password_verify`), confirmado_em, criado_em, metadados JSON.
- **perfis** (1 por usuário, id = usuarios.id): nome, tipo (PF/PJ), documento, razao_social,
  whatsapp, cep, rua, numero, complemento, bairro, cidade, uf, artista, funcao, email,
  aceite_em, aceita_novidades, teste_ate, plano_ate, criado_em.
  Ao cadastrar, criar o perfil com os campos de `options.data` do cadastro e
  `teste_ate = agora + 48 horas`.
- **admins**: email. Inserir `bettingzobot@gmail.com`.
- **avisos**: id, titulo, texto, tipo, ativo (bool, padrão 1), ate, criado_em.
- **fichas**: id, owner (usuarios.id), titulo, data, cidade, contratante, whatsapp, token,
  token_hash, pin_hash, expira, prazo, resp JSON, pend JSON, fin JSON, atualizado, criado_em
  e demais campos enviados pelo app (aceitar colunas extras como JSON `extra`).
- **ficha_hist**: id, ficha (fichas.id), quando, dados JSON.
- **sessoes**: token (aleatório 32 bytes, guardar só o hash SHA-256), usuario, expira.
- **recuperacoes**: token_hash, usuario, expira (1 hora), usado.

## 2. Autenticação (`/api/auth.php`)

Ações via `POST` JSON com campo `acao`:
- `signup` {email, password, data} → cria usuário e perfil; já confirma (sem e-mail) e
  devolve sessão.
- `login` {email, password} → `{access_token, expires_at, user:{id,email}}`. Erro em
  português: "E-mail ou senha incorretos".
- `logout`, `sessao` (valida o token do cabeçalho `Authorization: Bearer`).
- `recuperar` {email, redirect} → envia e-mail pelo SMTP `smtp.hostinger.com:465` (SSL)
  com o usuário `contato@penaestrada.online`, com link
  `https://penaestrada.online/entrar.html#recovery=TOKEN`. Responder sempre "ok".
- `nova_senha` {token, password} → troca a senha (bcrypt, custo 10).
- `atualizar` {password} logado → troca a senha.
Use PHPMailer. Limite: 5 tentativas de login por e-mail/IP a cada 15 minutos.
Senhas e segredos SMTP ficam em `api/config.php`, fora do alcance público
(`.htaccess` com `Deny from all` para `config.php`).

## 3. Dados (`/api/dados.php`) com as mesmas regras de acesso do Supabase

Recebe `{tabela, op, filtros, valores, ordem, limite, colunas, unico}` e aplica:
- **perfis**: o usuário lê o próprio; admin lê todos e pode alterar `plano_ate`/`teste_ate`.
- **avisos**: qualquer usuário logado lê os ativos e não vencidos; só admin cria/edita.
- **fichas** e **ficha_hist**: só o dono (`owner`) lê, cria, altera e apaga.
- Nunca montar SQL com texto do usuário: nomes de tabela/coluna por lista permitida e
  valores com prepared statements (PDO).

## 4. Funções (`/api/rpc.php`)
- `eh_admin` → `true` se o e-mail logado estiver em `admins`.
- `ficha_ler` {token, pin} e `ficha_salvar` {token, pin, dados} → acesso público à ficha
  pelo link: conferir `token_hash` (SHA-256 do token) e `pin_hash`, respeitar `expira`,
  gravar e registrar em `ficha_hist`.

## 5. `sb-compat.js` (cliente no navegador)

Expor `window.supabase.createClient(url, key)` devolvendo um objeto com:
- `auth`: `signUp`, `signInWithPassword`, `signOut`, `getSession`, `onAuthStateChange`,
  `updateUser({password})`, `resetPasswordForEmail(email,{redirectTo})`, `resend`.
  Guardar a sessão em `localStorage` (`pne-auth`). Tratar `#recovery=TOKEN` na URL
  disparando o evento `PASSWORD_RECOVERY`.
- `from(tabela)` com encadeamento `select`, `insert`, `update`, `delete`, `eq`, `order`,
  `limit`, `single`, `maybeSingle`, retornando Promise `{data, error}` com
  `error.message`.
- `rpc(nome, args)` → `{data, error}`.

## 6. Migração do Supabase
Fornecer `api/importar.php` (protegido por senha, apagar depois do uso) que importe CSVs
exportados do Supabase: `auth.users` (id, email, encrypted_password, email_confirmed_at,
created_at, raw_user_meta_data), `perfis`, `avisos`, `fichas`, `ficha_hist`,
mantendo os mesmos ids para os usuários continuarem entrando com a senha atual.

## 7. Entrega
Arquivos prontos para enviar ao `public_html/api/`, o SQL de criação das tabelas, e um
passo a passo de: criar o banco no hPanel, preencher `config.php`, importar dados e testar
(cadastro, login, esqueci a senha, painel admin em `/admin.html`).
