# Histórico de versões — site Forge

Formato: `site-forge-vMAIOR.MENOR.CORREÇÃO`

- **MAIOR** — reestruturação da página, troca de posicionamento ou de identidade
- **MENOR** — nova seção, novo recurso, mudança visual relevante
- **CORREÇÃO** — ajuste de texto, cor, espaçamento ou correção de bug

---

## v1.0.0 — 19/08/2026

Primeira versão pronta para publicação em `forge.anyti.tec.br`.

**Conteúdo**
- Hero com montagem animada de um site de cliente
- Três pilares, tipos de página, quatro passos, o que vem junto, dúvidas, CTA
- Linguagem sem jargão técnico em toda a página

**Marca**
- Logotipo Forge em SVG vetorizado (curvas), versões clara, negativa e endossada
- Favicon completo, ícones PWA e imagem de compartilhamento

**Interação**
- Menu flutuante com menu próprio no celular
- Formulário que monta a mensagem e abre o WhatsApp 35 99940-8946
- Grade cinética com movimento próprio na seção "Como funciona"

**Segurança**
- CSP `default-src 'none'`, sem `unsafe-inline`
- HSTS com preload, anti-clickjacking, Permissions-Policy restritiva
- Fontes Inter locais, sem Google Fonts (LGPD)
- Formulário com campo isca e tempo mínimo de preenchimento

**Mobile**
- Alvos de toque de 50px, campos em 16px, safe-area do iPhone
- Grade cinética em modo econômico, hover desativado em touch
