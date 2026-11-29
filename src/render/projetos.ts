// Monta a vitrine de projetos e a trajetória a partir dos dados.

import type { Imagem, Link, Projeto } from "../dados/projetos"
import type { Marco } from "../dados/perfil"

// Os caminhos dos dados começam em /img. No GitHub Pages o site fica em /portfolio/
function caminho(src: string): string {
    return import.meta.env.BASE_URL + src.replace(/^\//, "")
}

function numero(indice: number): string {
    return String(indice + 1).padStart(2, "0")
}

function lista(itens: string[], classe: string): string {
    return itens.map((item) => `<li class="${classe}">${item}</li>`).join("")
}

function visualImagens(imagens: Imagem[], nome: string): string {
    const celulares = imagens.every((imagem) => imagem.formato === "celular")

    if (celulares) {
        return `
            <div class="project-phones">
                ${imagens.map((imagem) => `
                    <figure class="phone">
                        <img src="${caminho(imagem.src)}" alt="${imagem.alt}" loading="lazy" decoding="async">
                    </figure>
                `).join("")}
            </div>
        `
    }

    // Telas de computador ao fundo, e o celular (se houver) flutuando na frente
    const telas = imagens.filter((imagem) => imagem.formato === "tela")
    const aparelhos = imagens.filter((imagem) => imagem.formato !== "tela")

    return `
        <div class="project-screens ${aparelhos.length ? "has-device" : ""}">
            ${telas.map((imagem) => `
                <figure class="screen">
                    <div class="screen-bar" aria-hidden="true"><span></span><span></span><span></span><small>${nome}</small></div>
                    <img src="${caminho(imagem.src)}" alt="${imagem.alt}" loading="lazy" decoding="async">
                </figure>
            `).join("")}
            ${aparelhos.map((imagem) => `
                <figure class="${imagem.formato === "mockup" ? "device-mockup" : "phone device-phone"}">
                    <img src="${caminho(imagem.src)}" alt="${imagem.alt}" loading="lazy" decoding="async">
                </figure>
            `).join("")}
        </div>
    `
}

// Links de fora (https://...) ficam como estão; os do próprio portfólio ganham o /portfolio/
function endereco(href: string): string {
    return href.startsWith("http") ? href : caminho(href)
}

function botoes(links: Link[], nota?: string): string {
    return `
        <div class="project-demo">
            <div class="project-links">
                ${links.map((link) => `
                    <a class="btn" href="${endereco(link.href)}" target="_blank" rel="noopener">
                        ${link.rotulo} <span aria-hidden="true">↗</span>
                    </a>
                `).join("")}
            </div>
            ${nota ? `<small>${nota}</small>` : ""}
        </div>
    `
}

export function renderizarProjetos(alvo: HTMLElement, projetos: Projeto[]): void {
    alvo.innerHTML = projetos.map((projeto, indice) => `
        <article class="project" id="projeto-${projeto.id}" data-cor="${projeto.cor}" style="--project-color: ${projeto.cor}">
            <div class="project-info">
                <div class="project-header">
                    <span class="project-number">${numero(indice)}</span>
                    <span class="project-period">${projeto.periodo}</span>
                </div>
                <h3 class="project-name">${projeto.nome}</h3>
                <p class="project-context">${projeto.contexto}</p>
                <p class="project-summary">${projeto.resumo}</p>
                <ul class="project-highlights">${lista(projeto.destaques, "highlight")}</ul>
                <div class="project-tags">
                    <div>
                        <small>Meu papel</small>
                        <ul>${lista(projeto.papel, "tag tag-role")}</ul>
                    </div>
                    <div>
                        <small>Stack</small>
                        <ul>${lista(projeto.stack, "tag")}</ul>
                    </div>
                </div>
            </div>
            <div class="project-visual">
                ${visualImagens(projeto.imagens, projeto.nome)}
                ${projeto.links?.length ? botoes(projeto.links, projeto.nota) : ""}
            </div>
        </article>
    `).join("")
}

export function renderizarTrajetoria(alvo: HTMLElement, marcos: Marco[]): void {
    alvo.innerHTML = marcos.map((marco) => `
        <li class="milestone">
            <span class="milestone-dot" aria-hidden="true"></span>
            <span class="milestone-year">${marco.ano}</span>
            <div class="milestone-content">
                <h3>${marco.titulo}</h3>
                <p>${marco.texto}</p>
            </div>
        </li>
    `).join("")
}

export function renderizarFaixa(alvo: HTMLElement, tecnologias: string[]): void {
    // Repete a lista para o letreiro girar sem emenda
    const itens = tecnologias.map((tecnologia) => `<span class="marquee-item">${tecnologia}</span>`).join("")
    alvo.innerHTML = `<div class="marquee-track">${itens}${itens}</div>`
}
