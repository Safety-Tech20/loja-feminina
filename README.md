
# Boutique Bella — Loja Feminina (Front-end)

Projeto pronto para você substituir os produtos, imagens e integrar pagamentos.

## Estrutura
- `index.html` — Página única com banner, catálogos, carrinho e checkout simulado.
- `styles.css` — Estilos modernos e conservadores com variáveis de tema.
- `app.js` — Catálogo dinâmico, busca, carrinho com `localStorage`, menu mobile e checkout simulado.

## Como trocar os produtos
No final do `index.html` existe:
```html
<script>
  window.__SEED_PRODUCTS__ = [...];
</script>
```
Substitua o array por seus produtos:
```js
{{ id: "SKU123", name: "Vestido X", price: 199.90, category: "vestidos", tag: "Novidade", image: "caminho/da/imagem.jpg" }}
```
Categorias disponíveis (exemplo): `vestidos, blusas, saias, calcas, calcados, acessorios`.

## Próximos upgrades (sugestões)
1. **Pagamento**: integrar Mercado Pago / Stripe / PagSeguro / Pix.
2. **Frete**: cálculo de CEP e prazos (ex: APIs dos Correios/transportadoras).
3. **Login / Pedidos**: backend com usuários, histórico e cupons.
4. **CMS / Painel**: gerenciar produtos via painel admin (Strapi, Directus, Sanity).
5. **Imagens reais**: substituir os placeholders por fotos da loja.
6. **SEO**: meta tags, Open Graph, sitemap e Analytics.
7. **Multi-páginas**: criar página de produto, lista por categoria e institucional.

## Publicação rápida
- **GitHub Pages / Netlify / Vercel**: arraste a pasta do projeto.
