// Portfólio
import "./styles/main.css"
import "./styles/main_responsive.css"

import { projetos } from "./dados/projetos"
import { perfil, stack, trajetoria } from "./dados/perfil"
import { renderizarFaixa, renderizarProjetos, renderizarTrajetoria } from "./render/projetos"
import { iniciarCampo } from "./campo/campo"
import { iniciarAnimacoes } from "./animacoes.js"

function elemento<T extends HTMLElement>(seletor: string): T {
    const encontrado = document.querySelector<T>(seletor)
    if (!encontrado) throw new Error(`Elemento não encontrado: ${seletor}`)
    return encontrado
}

function renderizarContato(alvo: HTMLElement): void {
    const links = [
        { rotulo: "E-mail", href: perfil.email ? `mailto:${perfil.email}` : "", texto: perfil.email },
        { rotulo: "LinkedIn", href: perfil.linkedin, texto: "LinkedIn" },
        { rotulo: "GitHub", href: perfil.github, texto: "GitHub" },
    ].filter((link) => link.href)

    alvo.innerHTML = links.map((link) => `
        <a class="contact-link" href="${link.href}" ${link.href.startsWith("http") ? `target="_blank" rel="noopener"` : ""}>
            <small>${link.rotulo}</small>
            <span>${link.texto}</span>
            <span class="contact-arrow" aria-hidden="true">↗</span>
        </a>
    `).join("")
}

renderizarProjetos(elemento(".projects-track"), projetos)
renderizarTrajetoria(elemento(".milestones"), trajetoria)
renderizarFaixa(elemento(".marquee-main"), stack.principais)
renderizarFaixa(elemento(".marquee-secondary"), stack.outras)
renderizarContato(elemento(".contact-links"))
elemento(".current-year").textContent = String(new Date().getFullYear())

const poucoMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches

// As fontes mudam a medida dos textos, e o SplitText precisa delas prontas
document.fonts.ready.then(() => {
    iniciarAnimacoes()
})

if (!poucoMovimento) {
    iniciarCampo(elemento<HTMLCanvasElement>(".hero-field"), { cor: "#c8b6ff" })
        .then((carregou) => {
            if (!carregou) console.info("Campo de partículas desligado: rode `npm run wasm` para compilar o Rust.")
        })
        .catch((erro) => console.error("Não foi possível iniciar o campo de partículas", erro))
}
