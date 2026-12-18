# Site do Estúdio Olea

Site estático (sem servidor, sem banco de dados), pronto para o GitHub Pages.

- `index.html`: as três páginas, trocadas pelo endereço com #:
  `#inicio`, `#biblia-para-maes` (com a política em `#privacidade`) e `#lenda-dos-desafios`.
- `estilo.css` e `site.js`: aparência e navegação.
- `logo-anim.js`: a abertura animada da logo. É gerado; não edite à mão.
- `img/`: logo (branca com transparência, recebe a cor pelo CSS), ícone e imagens do app.
- `CNAME`: o domínio estudioolea.com.br, para o GitHub Pages.
- `fonte/`: a logo original e os scripts que geram a animação de novo.

Endereço da política de privacidade para as lojas: https://estudioolea.com.br/#privacidade

## Como a abertura é feita

`fonte/gera-mapa.py` lê a logo original e cria um mapa em que cada ponto da tinta tem o
momento em que aparece: "Estúdio" letra por letra, o infinito como um traço contínuo
(laço da esquerda, depois o da direita) e "lea". As azeitonas são desenhadas à parte:
aparecem, o brilho vai para o centro (olham para quem visita), a da direita dá uma
piscadinha e o brilho volta ao lugar da logo. Quem pediu ao celular menos animações vê
a logo pronta. Para gerar de novo:

    python3 fonte/gera-mapa.py fonte/logo-original.png <pasta>/out
    python3 fonte/monta-logo.py <pasta> logo-anim.js

## Publicar no GitHub Pages

1. Deixar este repositório público (Settings > General > Danger Zone > Change visibility),
   porque o GitHub Pages gratuito só publica repositórios públicos.
2. Settings > Pages: publicar a partir do branch `main`, pasta raiz.
   Recomendado antes: verificar o domínio em Settings (perfil) > Pages > Add a domain.
3. Settings > Pages > Custom domain: estudioolea.com.br. Depois marcar "Enforce HTTPS".
4. No registro.br, zona DNS de estudioolea.com.br (modo avançado), acrescentar
   sem apagar os registros do Zoho (TXT, MX, SPF, DKIM):
   - A, nome em branco: 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153
   - AAAA, nome em branco (opcional): 2606:50c0:8000::153, 2606:50c0:8001::153,
     2606:50c0:8002::153, 2606:50c0:8003::153
   - CNAME, nome `www`: `alinegamer2013-arch.github.io`
   Fonte: docs.github.com, "Managing a custom domain for your GitHub Pages site".
