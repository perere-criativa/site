/**
 * Sistema de Rotação de Texturas e Fontes
 * Alterna entre 5 texturas e estilos de fonte a cada 1 segundo
 * As texturas são aplicadas ao elemento #textura-fixa (background fixo)
 * Os estilos de fonte são aplicados aos elementos h1
 * Quem ativou "reduzir movimento" no sistema vê só a primeira textura, sem rotação
 */

document.addEventListener('DOMContentLoaded', function() {

    // Lista de classes de textura disponíveis
    const TEXTURAS = ['textura1', 'textura2', 'textura3', 'textura4', 'textura5'];

    // Lista de classes de fonte correspondentes para h1
    const FONTES = ['fonte1', 'fonte2', 'fonte3', 'fonte4', 'fonte5'];

    // Intervalo de mudança de textura em milissegundos
    const INTERVALO_ROTACAO = 1000;

    // Preferência do sistema por menos animação
    const reduzirMovimento = window.matchMedia('(prefers-reduced-motion: reduce)');

    // Elemento que contém o background fixo
    const texturaFixa = document.getElementById('textura-fixa');

    // Todos os elementos h1 da página
    const todosH1 = document.querySelectorAll('h1');

    // Índice da textura atual
    let indiceTexturaAtual = 0;

    // Timer da rotação (null quando parada)
    let timerRotacao = null;

    /**
     * Inicializa com a primeira textura e fonte
     */
    function inicializarTextura() {
        texturaFixa.classList.add(TEXTURAS[indiceTexturaAtual]);
        aplicarFonte(0, indiceTexturaAtual);
    }

    /**
     * Aplica a classe de fonte aos h1 (otimizado)
     * @param {number} indiceAnterior - Índice da fonte anterior
     * @param {number} indiceNovo - Índice da nova fonte
     */
    function aplicarFonte(indiceAnterior, indiceNovo) {
        const fontAnterior = FONTES[indiceAnterior];
        const fontNova = FONTES[indiceNovo];

        // Remove a fonte anterior e adiciona a nova
        todosH1.forEach(h1 => {
            h1.classList.remove(fontAnterior);
            h1.classList.add(fontNova);
        });
    }

    /**
     * Rotaciona para a próxima textura e fonte
     */
    function rotacionarTextura() {
        const indiceAnterior = indiceTexturaAtual;

        // Remove textura atual
        texturaFixa.classList.remove(TEXTURAS[indiceTexturaAtual]);

        // Avança para próxima textura (volta ao início se necessário)
        indiceTexturaAtual = (indiceTexturaAtual + 1) % TEXTURAS.length;

        // Adiciona nova textura
        texturaFixa.classList.add(TEXTURAS[indiceTexturaAtual]);

        // Aplica nova fonte
        aplicarFonte(indiceAnterior, indiceTexturaAtual);
    }

    /**
     * Liga ou desliga a rotação conforme a preferência de movimento
     * e pausa enquanto a aba está em segundo plano
     */
    function atualizarRotacao() {
        const deveRodar = !reduzirMovimento.matches && !document.hidden;

        if (deveRodar && timerRotacao === null) {
            timerRotacao = setInterval(rotacionarTextura, INTERVALO_ROTACAO);
        } else if (!deveRodar && timerRotacao !== null) {
            clearInterval(timerRotacao);
            timerRotacao = null;
        }
    }

    /**
     * Estabiliza os h1 entre as fontes
     * As 5 fontes têm larguras diferentes, então cada uma quebraria as linhas num ponto.
     * Aqui as quebras são fixadas uma vez (pela fonte1, a mais larga) e cada fonte
     * recebe uma escala (--escala-fonteN) para que a linha mais longa tenha a mesma largura
     * em todas. Assim o título não muda de número de linhas nem "pula" ao trocar de fonte.
     */
    const textosOriginais = new Map();

    function estabilizarTitulos() {
        todosH1.forEach(h1 => {
            if (!textosOriginais.has(h1)) textosOriginais.set(h1, h1.textContent.trim());
            const texto = textosOriginais.get(h1);
            const fonteAtual = FONTES.find(f => h1.classList.contains(f));

            // 1) Quebra natural das linhas na fonte de referência
            h1.classList.remove(...FONTES);
            h1.classList.add(FONTES[0]);
            h1.innerHTML = texto.split(' ').map(p => `<span>${p}</span>`).join(' ');

            const linhas = [];
            let topoAnterior = null;
            h1.querySelectorAll('span').forEach(span => {
                if (span.offsetTop !== topoAnterior) {
                    linhas.push([]);
                    topoAnterior = span.offsetTop;
                }
                linhas[linhas.length - 1].push(span.textContent);
            });

            // 2) Fixa essas linhas
            h1.innerHTML = linhas
                .map(l => `<span class="linha"><span>${l.join(' ')}</span></span>`)
                .join('');

            // 3) Mede a linha mais longa de cada fonte e calcula a escala
            const larguraDisponivel = h1.parentElement.clientWidth;
            const larguraMaxima = fonte => {
                h1.classList.remove(...FONTES);
                h1.classList.add(fonte);
                h1.style.setProperty(`--escala-${fonte}`, 1);
                return Math.max(...[...h1.querySelectorAll('.linha > span')].map(s => s.getBoundingClientRect().width));
            };

            const referencia = Math.min(larguraMaxima(FONTES[0]), larguraDisponivel);
            FONTES.forEach(fonte => {
                h1.style.setProperty(`--escala-${fonte}`, (referencia / larguraMaxima(fonte)).toFixed(3));
            });

            h1.classList.remove(...FONTES);
            h1.classList.add(fonteAtual || FONTES[0]);
        });
    }

    // Inicializa com primeira textura e fonte
    inicializarTextura();

    // Fixa as linhas dos títulos quando as fontes carregarem e quando a tela mudar de tamanho
    let timerTitulos = null;
    // (as fontes só baixam quando usadas; carrega todas antes de medir)
    const FONTES_CSS = ['700 20px "Anonymous Pro"', '20px Barriecito', '20px Bangers', '20px "Share Tech"', 'italic 20px Geo'];
    Promise.all(FONTES_CSS.map(f => document.fonts.load(f))).then(estabilizarTitulos, estabilizarTitulos);
    window.addEventListener('resize', () => {
        clearTimeout(timerTitulos);
        timerTitulos = setTimeout(estabilizarTitulos, 150);
    });

    // Configura rotação automática a cada INTERVALO_ROTACAO
    atualizarRotacao();
    reduzirMovimento.addEventListener('change', atualizarRotacao);
    document.addEventListener('visibilitychange', atualizarRotacao);
});

/**
 * Foto ampliada (lightbox)
 * Clicar numa foto abre a versão grande; setas e teclado navegam entre as fotos visíveis
 */
const lightbox = document.querySelector(".lightbox");
const lightboxImg = lightbox.querySelector("img");
const lightboxLegenda = lightbox.querySelector("figcaption");
let fotoAtual = null;

function fotosVisiveis() {
    return [...document.querySelectorAll(".foto-card:not([hidden])")];
}

function mostrarFoto(card) {
    const img = card.querySelector("img");
    fotoAtual = card;
    lightboxImg.src = img.dataset.grande || img.src;
    lightboxImg.alt = img.alt;
    lightboxLegenda.textContent = [...card.querySelectorAll("figcaption span")].map(s => s.textContent.trim()).join(" · ");
    lightbox.classList.toggle("sozinha", fotosVisiveis().length < 2);
}

function andarFoto(passo) {
    const fotos = fotosVisiveis();
    const i = fotos.indexOf(fotoAtual);
    mostrarFoto(fotos[(i + passo + fotos.length) % fotos.length]);
}

document.querySelectorAll(".foto-abrir").forEach(botao => {
    botao.addEventListener("click", () => {
        mostrarFoto(botao.closest(".foto-card"));
        lightbox.showModal();
    });
});

lightbox.querySelector(".lightbox-fechar").addEventListener("click", () => lightbox.close());
lightbox.querySelector(".lightbox-anterior").addEventListener("click", () => andarFoto(-1));
lightbox.querySelector(".lightbox-proxima").addEventListener("click", () => andarFoto(1));

lightbox.addEventListener("keydown", evento => {
    if (evento.key === "ArrowLeft") andarFoto(-1);
    if (evento.key === "ArrowRight") andarFoto(1);
});

// clicar no fundo escuro fecha
lightbox.addEventListener("click", evento => {
    if (evento.target === lightbox) lightbox.close();
});

/**
 * Vídeos (YouTube, Google Drive, Instagram)
 * Cada vídeo começa como uma capa; o iframe só carrega ao clicar, o que deixa a página leve.
 * Ao abrir um vídeo, o que estava aberto volta a ser capa (e para de tocar).
 */
document.querySelectorAll(".video-player").forEach(player => {

    const capa = player.querySelector(".video-capa");
    if (!capa) return;

    capa.addEventListener("click", () => {
        document.querySelectorAll(".video-player.aberto").forEach(fecharVideo);

        const iframe = document.createElement("iframe");
        iframe.src = player.dataset.embed;
        iframe.title = capa.getAttribute("aria-label");
        iframe.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
        iframe.allowFullscreen = true;

        if (player.dataset.embed.includes("instagram.com")) {
            player.classList.add("video-player-instagram");
        }

        player.classList.add("aberto");
        capa.replaceWith(iframe);
        player.capa = capa;
    });

});

function fecharVideo(player) {
    player.querySelector("iframe").replaceWith(player.capa);
    player.classList.remove("aberto", "video-player-instagram");
}

/**
 * Filtros por categoria e paginação (Fotografia e Audiovisual)
 * Cada grupo de .filtros controla os itens com data-categorias da mesma seção.
 * Botões sem nenhum item correspondente são escondidos.
 * Para a seção não passar de 2x a altura da tela, os itens filtrados são divididos em
 * páginas: cada página recebe tantos itens quantos couberem nesse limite.
 */
const ALTURA_MAXIMA_SECAO = 2; // em alturas de tela
const galerias = [];

function paginar(galeria) {
    const { secao, itens } = galeria;
    const candidatos = itens.filter(item => !item.hidden);
    const limite = ALTURA_MAXIMA_SECAO * window.innerHeight;

    // mede com a navegação visível, já que ela também ocupa espaço
    galeria.nav.hidden = false;
    itens.forEach(item => item.classList.add("fora-da-pagina"));

    const paginas = [];
    let inicio = 0;
    while (inicio < candidatos.length) {
        let fim = inicio;
        while (fim < candidatos.length) {
            candidatos[fim].classList.remove("fora-da-pagina");
            if (fim > inicio && secao.offsetHeight > limite) {
                candidatos[fim].classList.add("fora-da-pagina");
                break;
            }
            fim++;
        }
        paginas.push(candidatos.slice(inicio, fim));
        paginas[paginas.length - 1].forEach(item => item.classList.add("fora-da-pagina"));
        inicio = fim;
    }

    galeria.paginas = paginas;
    galeria.pagina = Math.min(galeria.pagina, Math.max(paginas.length - 1, 0));
    mostrarPagina(galeria);
}

function mostrarPagina(galeria) {
    const { itens, paginas, pagina, nav } = galeria;
    itens.forEach(item => item.classList.add("fora-da-pagina"));
    (paginas[pagina] || []).forEach(item => item.classList.remove("fora-da-pagina"));

    nav.hidden = paginas.length <= 1;
    nav.querySelector(".pag-status").textContent = `${pagina + 1} / ${paginas.length}`;
    nav.querySelector(".pag-anterior").disabled = pagina === 0;
    nav.querySelector(".pag-proxima").disabled = pagina >= paginas.length - 1;
}

function irParaPagina(galeria, pagina) {
    galeria.secao.querySelectorAll(".video-player.aberto").forEach(fecharVideo);
    galeria.pagina = pagina;
    mostrarPagina(galeria);
    galeria.grupo.scrollIntoView({ block: "start" });
}

document.querySelectorAll(".filtros").forEach(grupo => {

    const secao = grupo.closest("section");
    const itens = [...secao.querySelectorAll("[data-categorias]")];
    const botoes = grupo.querySelectorAll(".filtro");

    // navegação entre páginas, logo depois da última grade
    const nav = document.createElement("nav");
    nav.className = "paginacao";
    nav.setAttribute("aria-label", "Páginas");
    nav.innerHTML = `
        <button class="filtro pag-anterior">← Anterior</button>
        <span class="pag-status" aria-live="polite"></span>
        <button class="filtro pag-proxima">Próxima →</button>`;
    itens[itens.length - 1].parentElement.after(nav);

    const galeria = { secao, grupo, itens, nav, paginas: [], pagina: 0 };
    galerias.push(galeria);

    nav.querySelector(".pag-anterior").addEventListener("click", () => irParaPagina(galeria, galeria.pagina - 1));
    nav.querySelector(".pag-proxima").addEventListener("click", () => irParaPagina(galeria, galeria.pagina + 1));

    botoes.forEach(botao => {
        const filtro = botao.dataset.filtro;
        const temItens = itens.some(item => item.dataset.categorias.split(" ").includes(filtro));
        if (filtro !== "todos" && !temItens) botao.hidden = true;

        botao.addEventListener("click", () => {
            botoes.forEach(b => b.setAttribute("aria-pressed", b === botao ? "true" : "false"));
            secao.querySelectorAll(".video-player.aberto").forEach(fecharVideo);

            itens.forEach(item => {
                const categorias = item.dataset.categorias.split(" ");
                item.hidden = filtro !== "todos" && !categorias.includes(filtro);
            });

            galeria.pagina = 0;
            paginar(galeria);
        });
    });

    // com uma categoria só, os filtros não ajudam em nada
    if ([...botoes].filter(b => !b.hidden).length <= 2) grupo.hidden = true;

    paginar(galeria);
});

// refaz as páginas quando a tela muda de tamanho ou as fontes terminam de carregar
let timerPaginas = null;
window.addEventListener("resize", () => {
    clearTimeout(timerPaginas);
    timerPaginas = setTimeout(() => galerias.forEach(paginar), 200);
});
document.fonts.ready.then(() => galerias.forEach(paginar));

/**
 * Menu do celular: abre e fecha a lista de seções; fecha ao escolher uma
 */
const botaoMenu = document.querySelector(".topo-botao");
const menuMobile = document.getElementById("menu-mobile");

function abrirMenu(abrir) {
    menuMobile.hidden = !abrir;
    botaoMenu.setAttribute("aria-expanded", String(abrir));
    botaoMenu.textContent = abrir ? "Fechar" : "Menu";
}

botaoMenu.addEventListener("click", () => abrirMenu(menuMobile.hidden));
menuMobile.querySelectorAll("a").forEach(link => link.addEventListener("click", () => abrirMenu(false)));
document.addEventListener("keydown", evento => {
    if (evento.key === "Escape" && !menuMobile.hidden) abrirMenu(false);
});
