# Pererê Criativa — site

Site institucional da [Pererê Criativa](https://pererecriativa.com.br), publicado pelo GitHub Pages (domínio em `CNAME`).

É um site estático de uma página: sem build, basta abrir `index.html` ou rodar um servidor local:

```bash
python3 -m http.server 8080
```

## Estrutura

- `index.html` — todas as seções (Início, Sobre, Serviços, Fotografia, Audiovisual, Outros Projetos, Contato)
- `perere-style-home.css` — layout desktop, texturas e componentes
- `perere-style-mobile.css` — ajustes para telas de até 768px e 480px
- `apresentacao.html`, `apresentacao.css`, `apresentacao.js` — apresentação de pitch em slides (link no rodapé). Setas, espaço, clique ou deslizar avançam; F = tela cheia; `#3` no endereço abre o terceiro slide. Os trechos de vídeo e o print ficam em `midia/apresentacao/`
- `perere-script.js` — rotação de texturas/fontes, galerias, filtros, paginação e vídeos
- `midia/` — logo, ícones, imagem de compartilhamento, `fotos/` e `videos/`

## Adicionar conteúdo

**Foto:** exporte em JPG com 1600px no lado maior e uma cópia com 800px (sufixo `-800`), coloque em `midia/fotos/` e copie um bloco `.foto-card` na seção Fotografia. Troque `src` (versão 800), `data-grande` (versão 1600), `alt`, a legenda e `data-categorias` (`estudio`, `externo`, `fotojornalismo`, `eventos`). Os filtros sem nenhuma foto somem sozinhos.

**Vídeo:** os vídeos não ficam no repositório; são embeds do YouTube, Google Drive (arquivo compartilhado como "qualquer pessoa com o link") ou Instagram, carregados só quando a pessoa clica. Para adicionar, copie um `.video-card` na seção Audiovisual e troque:

- `data-embed`: `https://www.youtube-nocookie.com/embed/ID?autoplay=1&rel=0`, `https://drive.google.com/file/d/ID/preview` ou `https://www.instagram.com/reel/ID/embed/`
- a capa: `https://i.ytimg.com/vi/ID/maxresdefault.jpg` para YouTube; para Drive, salve uma imagem em `midia/videos/`
- `data-categorias`: `verticais`, `tv`, `documentarios`, `animacoes`, `aftermovies` (separe por espaço se tiver mais de uma)

Vídeos verticais vão no bloco `.videos-verticais`; os demais em `.videos-horizontais`.

## Limites de layout

- Os títulos (h1) trocam de fonte a cada segundo. O script fixa as quebras de linha e ajusta o tamanho de cada fonte para que todas ocupem a mesma largura, então o título não muda de forma ao trocar.
- Nenhuma seção passa de 2x a altura da tela: Fotografia e Audiovisual são divididas em páginas automaticamente, conforme o tamanho da tela (`ALTURA_MAXIMA_SECAO` em `perere-script.js`).
