/**
 * Apresentação em slides da Pererê Criativa
 *
 * - Cada .slide é uma parada; [data-passo] dentro dele são cliques extras no mesmo slide
 * - Elementos com data-entrada entram em sequência (subir, voar, escala, linha)
 * - Títulos .embaralhar trocam de fonte letra a letra, sem mexer no layout
 * Navegação: setas, espaço, Page Up/Down, Home/End, clique, deslizar o dedo; F = tela cheia
 */

const slides = [...document.querySelectorAll(".slide")];
const contador = document.querySelector(".contador");
const progresso = document.querySelector(".progresso");
const botaoVoltar = document.querySelector('[data-acao="voltar"]');
const botaoAvancar = document.querySelector('[data-acao="avancar"]');

const reduzirMovimento = window.matchMedia("(prefers-reduced-motion: reduce)");
const SUAVE = "cubic-bezier(0.76, 0, 0.24, 1)";
const MOLA = "cubic-bezier(0.2, 1.3, 0.4, 1)";

let atual = 0;
let passo = 0;

// ========== Fontes do efeito "embaralhar" (as mesmas do site) ==========

const FONTES = [
    { family: '"Anonymous Pro", monospace', style: "normal", weight: "700" },
    { family: "Barriecito, system-ui", style: "normal", weight: "400" },
    { family: "Bangers, system-ui", style: "normal", weight: "400" },
    { family: '"Share Tech", sans-serif', style: "normal", weight: "400" },
    { family: "Geo, sans-serif", style: "italic", weight: "400" },
];

const FONTES_CSS = ['700 20px "Anonymous Pro"', "20px Barriecito", "20px Bangers", '20px "Share Tech"', "italic 20px Geo"];

// cada .letra tem duas camadas na mesma célula: a letra na fonte final (que define o espaço)
// e a "troca", que mostra a outra fonte alinhada pela mesma linha de base, sem ocupar altura;
// assim a letra muda de fonte sem mexer na horizontal nem na vertical
function usarFonte(letra, fonte) {
    const troca = letra.lastElementChild;
    letra.classList.toggle("trocando", Boolean(fonte));
    troca.style.fontFamily = fonte ? fonte.family : "";
    troca.style.fontStyle = fonte ? fonte.style : "";
    troca.style.fontWeight = fonte ? fonte.weight : "";
}

/**
 * Quebra o texto em letras com largura fixa (medida na fonte final).
 * Assim cada letra pode trocar de fonte sem empurrar as vizinhas.
 */
function prepararEmbaralhar(el) {
    const texto = el.textContent.trim().replace(/\s+/g, " ");
    el.setAttribute("aria-label", texto);
    el.innerHTML = texto
        .split(" ")
        .map(palavra => `<span class="palavra" aria-hidden="true">${[...palavra]
            .map(c => `<span class="letra"><span class="letra-base">${c}</span><span class="letra-troca">${c}</span></span>`)
            .join("")}</span>`)
        .join(" ");
}

// só dá para medir letras de slides visíveis; os outros são medidos quando aparecem
const slidesMedidos = new Set();

function medirLetras(slide) {
    if (slidesMedidos.has(slide)) return;
    const letras = slide.querySelectorAll(".letra");
    letras.forEach(letra => {
        letra.style.width = "";
        usarFonte(letra, null);
    });
    letras.forEach(letra => {
        letra.style.width = `${letra.getBoundingClientRect().width}px`;
    });
    slidesMedidos.add(slide);
}

function embaralhar(el, atraso = 0) {
    if (reduzirMovimento.matches) return;
    const letras = [...el.querySelectorAll(".letra")];
    let quadro = 0;

    setTimeout(() => {
        const timer = setInterval(() => {
            quadro++;
            letras.forEach((letra, i) => {
                // cada letra assenta um pouco depois da anterior
                const assenta = 5 + Math.floor(i * 0.6);
                usarFonte(letra, quadro >= assenta ? null : FONTES[Math.floor(Math.random() * FONTES.length)]);
            });
            if (quadro > 5 + letras.length * 0.6) clearInterval(timer);
        }, 55);
    }, atraso);
}

// as letras do slide atual ficam trocando de fonte por instantes, como no site:
// a cada 180 ms, uma ou duas letras assumem outra fonte por 250 a 650 ms
setInterval(() => {
    if (reduzirMovimento.matches) return;
    const letras = slides[atual].querySelectorAll(".embaralhar:not(.passo-oculto) .letra");
    if (!letras.length) return;
    const quantas = Math.random() < 0.4 ? 2 : 1;
    for (let i = 0; i < quantas; i++) {
        const letra = letras[Math.floor(Math.random() * letras.length)];
        usarFonte(letra, FONTES[1 + Math.floor(Math.random() * (FONTES.length - 1))]);
        setTimeout(() => usarFonte(letra, null), 250 + Math.random() * 400);
    }
}, 180);

// ========== Entradas dos elementos ==========

function animarEntrada(el, atraso) {
    if (reduzirMovimento.matches) {
        el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250, delay: atraso, fill: "backwards" });
        return;
    }

    const giro = getComputedStyle(el).getPropertyValue("--giro").trim() || "0deg";
    const graus = parseFloat(giro) || 0;
    const tipos = {
        subir: [
            { opacity: 0, transform: "translateY(6vh)" },
            { opacity: 1, transform: "translateY(0)" },
        ],
        voar: [
            { opacity: 0, transform: `translateY(90vh) rotate(${graus * 6 + 20}deg)` },
            { opacity: 1, transform: `translateY(0) rotate(${giro})` },
        ],
        escala: [
            { opacity: 0, transform: "scale(0.6)" },
            { opacity: 1, transform: "scale(1)" },
        ],
        linha: [
            { opacity: 0, clipPath: "inset(0 100% 0 0)", transform: "translateX(-3vw)" },
            { opacity: 1, clipPath: "inset(0 0% 0 0)", transform: "translateX(0)" },
        ],
    };
    const tipo = el.dataset.entrada;
    el.animate(tipos[tipo] || tipos.subir, {
        duration: tipo === "voar" ? 900 : 650,
        delay: atraso,
        easing: tipo === "voar" || tipo === "escala" ? MOLA : SUAVE,
        fill: "backwards",
    });
    if (el.classList.contains("embaralhar")) embaralhar(el, atraso);
}

/** Anima em sequência os elementos visíveis do slide que pertencem ao passo indicado */
function entrarPasso(slide, numero, atrasoInicial) {
    const elementos = [...slide.querySelectorAll("[data-entrada]")].filter(el => {
        const dono = el.closest("[data-passo]");
        return (dono ? Number(dono.dataset.passo) : 0) === numero;
    });
    elementos.forEach((el, i) => animarEntrada(el, atrasoInicial + i * 90));
}

function totalPassos(slide) {
    return Math.max(0, ...[...slide.querySelectorAll("[data-passo]")].map(el => Number(el.dataset.passo)));
}

function aplicarPassos(slide, ate) {
    slide.querySelectorAll("[data-passo]").forEach(el => {
        el.classList.toggle("passo-oculto", Number(el.dataset.passo) > ate);
    });
}

// ========== Navegação ==========

function mostrarSlide(n) {
    slides.forEach((slide, i) => {
        const ativo = i === n;
        slide.classList.toggle("ativo", ativo);
        slide.inert = !ativo;
        slide.querySelectorAll("video").forEach(video => {
            if (ativo) video.play().catch(() => {});
            else video.pause();
        });
    });
    medirLetras(slides[n]);
}

function atualizarControles() {
    const total = String(slides.length).padStart(2, "0");
    contador.textContent = `${String(atual + 1).padStart(2, "0")} / ${total}`;
    [...progresso.children].forEach((barra, i) => barra.classList.toggle("feito", i <= atual));
    botaoVoltar.disabled = atual === 0 && passo === 0;
    botaoAvancar.disabled = atual === slides.length - 1 && passo === totalPassos(slides[atual]);
    history.replaceState(null, "", `#${atual + 1}`);
}

function irPara(n, { todosOsPassos = false } = {}) {
    if (n < 0 || n >= slides.length || n === atual) return;

    const destino = slides[n];
    atual = n;
    passo = todosOsPassos ? totalPassos(destino) : 0;
    aplicarPassos(destino, passo);
    mostrarSlide(n);
    atualizarControles();

    for (let p = 0; p <= passo; p++) entrarPasso(destino, p, 0);
}

function avancar() {
    const slide = slides[atual];
    if (passo < totalPassos(slide)) {
        passo++;
        aplicarPassos(slide, passo);
        entrarPasso(slide, passo, 0);
        atualizarControles();
    } else {
        irPara(atual + 1);
    }
}

function voltar() {
    if (passo > 0) {
        passo--;
        aplicarPassos(slides[atual], passo);
        atualizarControles();
    } else {
        irPara(atual - 1, { todosOsPassos: true });
    }
}

function alternarTelaCheia() {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.().catch(() => {});
}

document.addEventListener("keydown", evento => {
    if (evento.altKey || evento.ctrlKey || evento.metaKey) return;
    const teclas = {
        ArrowRight: avancar, ArrowDown: avancar, PageDown: avancar, " ": avancar, Enter: avancar,
        ArrowLeft: voltar, ArrowUp: voltar, PageUp: voltar,
        Home: () => irPara(0), End: () => irPara(slides.length - 1, { todosOsPassos: true }),
        f: alternarTelaCheia, F: alternarTelaCheia,
    };
    // Enter e espaço em links/botões mantêm o comportamento normal
    if ((evento.key === "Enter" || evento.key === " ") && evento.target.closest("a, button")) return;
    if (teclas[evento.key]) {
        evento.preventDefault();
        teclas[evento.key]();
    }
});

// clique na metade direita avança, na esquerda volta (fora de links, botões e vídeos)
document.querySelector(".slides").addEventListener("click", evento => {
    if (evento.target.closest("a, button, video")) return;
    if (evento.clientX > window.innerWidth / 3) avancar();
    else voltar();
});

// deslizar o dedo
let toqueInicio = null;
document.addEventListener("touchstart", evento => {
    toqueInicio = { x: evento.touches[0].clientX, y: evento.touches[0].clientY };
}, { passive: true });
document.addEventListener("touchend", evento => {
    if (!toqueInicio) return;
    const dx = evento.changedTouches[0].clientX - toqueInicio.x;
    const dy = evento.changedTouches[0].clientY - toqueInicio.y;
    toqueInicio = null;
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy)) return;
    if (dx < 0) avancar();
    else voltar();
});

botaoAvancar.addEventListener("click", avancar);
botaoVoltar.addEventListener("click", voltar);
document.querySelector('[data-acao="tela-cheia"]').addEventListener("click", alternarTelaCheia);

// ========== Início ==========

slides.forEach(() => progresso.append(document.createElement("span")));
document.querySelectorAll(".embaralhar").forEach(prepararEmbaralhar);

let timerMedida = null;
window.addEventListener("resize", () => {
    clearTimeout(timerMedida);
    timerMedida = setTimeout(() => {
        slidesMedidos.clear();
        medirLetras(slides[atual]);
    }, 150);
});

// abre no slide do endereço (#3 abre o terceiro)
const inicial = Math.min(Math.max(parseInt(location.hash.slice(1), 10) - 1 || 0, 0), slides.length - 1);
atual = inicial;
aplicarPassos(slides[atual], 0);
mostrarSlide(atual);
atualizarControles();

Promise.all(FONTES_CSS.map(f => document.fonts.load(f))).catch(() => {}).then(() => {
    slidesMedidos.clear();
    medirLetras(slides[atual]);
    entrarPasso(slides[atual], 0, 100);
});
