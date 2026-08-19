# Forge — landing page

Site estático, arquivo único. Sem build, sem dependências de servidor.

## Publicar no Cloudflare Pages

1. **Suba esta pasta para um repositório Git** (ou use upload direto no painel).
2. No Cloudflare: **Workers & Pages → Create → Pages → Connect to Git**.
3. Configuração de build:
   - Framework preset: **None**
   - Build command: *(deixe vazio)*
   - Build output directory: **/**
4. Depois do primeiro deploy: **Custom domains → Set up a custom domain →**
   `forge.anyti.tec.br`. O Cloudflare cria o registro CNAME sozinho se o domínio
   `anyti.tec.br` já estiver na mesma conta.
5. Aguarde o certificado (alguns minutos) e confirme que abre em HTTPS.

## Arquivos

| Arquivo | Função |
|---|---|
| `index.html` | A página inteira (HTML, CSS e JS) |
| `favicon.ico` / `favicon.svg` / `favicon-16.png` / `favicon-32.png` | Ícone na aba |
| `apple-touch-icon.png` | Ícone ao salvar na tela do iPhone |
| `icon-192.png` / `icon-512.png` | Ícones do app / PWA |
| `og.png` | Imagem que aparece ao compartilhar o link |
| `site.webmanifest` | Metadados do app |
| `robots.txt` / `sitemap.xml` | Indexação no Google |
| `_headers` | Cache e cabeçalhos de segurança |
| `_redirects` | Redirecionamentos |

## Fundo interativo (grade cinética)

A seção **Como funciona** tem um fundo em `<canvas>` que deforma sob o cursor
e ondula ao clique. Está no `index.html`, no bloco `grade cinética`.

- Fica em `position:absolute` dentro da seção — não vaza para o resto da página.
- Só anima quando a seção está visível e a aba está em primeiro plano.
- Em celular e com `prefers-reduced-motion` ativo, desenha um quadro estático,
  sem loop de animação.
- Para mudar a cor, edite as constantes `ACTIVE`, `NODE` e `GLOW`.
- Para usar em outra seção, adicione `<canvas class="kgrid">` como primeiro
  filho dela e dê `position:relative` à seção.

## Segurança

A página é servida com uma política de segurança restrita, definida no `_headers`:

- **CSP `default-src 'none'`** — o navegador só carrega o que vem do próprio
  domínio. Nada de scripts, estilos, fontes ou imagens de terceiros.
  Não há `unsafe-inline`: todo CSS e JS está em arquivo separado.
- **HSTS com `preload`** — o navegador nunca tenta HTTP, nem na primeira visita.
- **`frame-ancestors 'none'`** — a página não pode ser embutida em iframe
  (proteção contra clickjacking).
- **`Permissions-Policy`** — câmera, microfone, localização e demais APIs
  bloqueadas por padrão.
- **`nosniff`, `Referrer-Policy`, COOP e CORP** ativos.

### Sobre o `'self'` da CSP

`'self'` **já é** `https://forge.anyti.tec.br`. O navegador resolve essa palavra
como a origem de onde a página foi servida — não é preciso escrever o domínio
em lugar nenhum do `_headers`. A vantagem: o mesmo arquivo funciona no domínio
final e nos previews `*.pages.dev` do Cloudflare, sem ajuste.

O domínio aparece escrito por extenso apenas onde precisa ser absoluto:

| Arquivo | Onde |
|---|---|
| `index.html` | `canonical`, `og:url`, `og:image`, dados estruturados |
| `sitemap.xml` | `<loc>` |
| `robots.txt` | linha `Sitemap:` |

Se um dia for necessário adicionar um recurso **externo** (pixel, chat, fonte
de terceiro), aí sim o domínio dele precisa entrar na diretiva correspondente
da CSP, senão o navegador bloqueia. Isso é intencional: nada entra na página
sem passar por uma decisão consciente.

### Fontes locais

A Inter é servida do próprio domínio (`/fonts/`), não do Google Fonts.
Dois motivos: nenhum IP de visitante vai para um terceiro (relevante para a
LGPD) e some uma conexão externa do carregamento. Os arquivos são subconjuntos
com apenas os caracteres do português — cerca de 14 KB cada.

### Proteção do formulário

Campo isca invisível e tempo mínimo de preenchimento (1,5 s). Bots que
preenchem tudo instantaneamente são descartados sem aviso. Os campos livres
têm limite de tamanho antes de virarem link.

## Mobile

- Menu próprio abaixo de 880px, com botão hambúrguer, fechamento por Esc,
  toque fora ou ao escolher um item.
- Alvos de toque com no mínimo 50px de altura.
- Campos do formulário com `font-size: 16px` — abaixo disso o iOS dá zoom
  automático ao focar.
- `env(safe-area-inset-*)` respeitado (notch e barra inferior do iPhone).
- Efeitos de `hover` desativados em telas de toque, onde ficariam "presos".
- A grade cinética roda em modo econômico no celular: menos pontos e 30fps.

## Formulário

Não há backend. O botão monta a mensagem e abre a conversa no WhatsApp
**+55 35 99940-8946**. Para trocar o número, edite a constante `WA`
no `index.html` (formato: código do país + DDD + número, só dígitos).

## Rastrear origem das mensagens

Adicione `?utm_source=` no fim do link ao divulgar. Exemplo:

```
https://forge.anyti.tec.br/?utm_source=instagram
```

A origem aparece automaticamente no fim da mensagem que chega no WhatsApp.

## Depois de publicar

- Cadastre `https://forge.anyti.tec.br/` no Google Search Console e envie o sitemap.
- Teste o compartilhamento em https://developers.facebook.com/tools/debug/
- Se for medir visitas, o Cloudflare Web Analytics é gratuito e não usa cookie
  (Pages → seu projeto → Analytics → Enable).
