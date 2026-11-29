// Ponte entre o campo de partículas em Rust (WebAssembly) e o <canvas> do topo.
// O Rust calcula, o TypeScript só lê a memória e desenha.
//
// Enquanto o .wasm não for compilado (npm run wasm), o topo fica só com o fundo em CSS.

interface CampoWasm {
    atualizar(dt: number, mouseX: number, mouseY: number, dispersao: number): void
    redimensionar(largura: number, altura: number, espacamento: number): void
    ponteiro(): number
    quantidade(): number
    free(): void
}

interface ModuloCampo {
    default: () => Promise<{ memory: WebAssembly.Memory }>
    Campo: {
        new (largura: number, altura: number, espacamento: number): CampoWasm
        campos(): number
    }
}

// O glob devolve um objeto vazio se a pasta pkg ainda não existir,
// então o build não quebra para quem ainda não tem Rust instalado.
const modulos = import.meta.glob<ModuloCampo>("./pkg/campo.js")

const LONGE = -99999
// Níveis de brilho desenhados em lote, para não trocar o fillStyle a cada partícula
const NIVEIS = 6

export interface OpcoesCampo {
    cor: string
    espacamento?: number
}

export async function iniciarCampo(canvas: HTMLCanvasElement, opcoes: OpcoesCampo): Promise<boolean> {
    const carregar = modulos["./pkg/campo.js"]
    if (!carregar) return false

    const modulo = await carregar()
    const { memory } = await modulo.default()

    const contexto = canvas.getContext("2d")
    if (!contexto) return false

    const espacamento = opcoes.espacamento ?? 22
    const camposPorParticula = modulo.Campo.campos()

    let largura = 0
    let altura = 0
    let campo: CampoWasm | null = null

    const mouse = { x: LONGE, y: LONGE }
    let dispersao = 0
    let visivel = true
    let ultimoQuadro = performance.now()

    function redimensionar(): void {
        const escala = Math.min(window.devicePixelRatio || 1, 2)
        largura = canvas.clientWidth
        altura = canvas.clientHeight
        canvas.width = Math.round(largura * escala)
        canvas.height = Math.round(altura * escala)
        contexto!.setTransform(escala, 0, 0, escala, 0, 0)

        if (campo) campo.redimensionar(largura, altura, espacamento)
        else campo = new modulo.Campo(largura, altura, espacamento)
    }

    function desenhar(agora: number): void {
        requestAnimationFrame(desenhar)
        if (!visivel || !campo) return

        const dt = (agora - ultimoQuadro) / 1000
        ultimoQuadro = agora
        campo.atualizar(dt, mouse.x, mouse.y, dispersao)

        // A visão é recriada a cada quadro porque a memória do wasm pode crescer
        const dados = new Float32Array(memory.buffer, campo.ponteiro(), campo.quantidade() * camposPorParticula)

        contexto!.clearRect(0, 0, largura, altura)
        const opacidadeGeral = 1 - dispersao * 0.85

        for (let nivel = 0; nivel < NIVEIS; nivel++) {
            const minimo = nivel / NIVEIS
            const maximo = (nivel + 1) / NIVEIS
            contexto!.globalAlpha = (0.18 + maximo * 0.82) * opacidadeGeral
            contexto!.fillStyle = nivel >= NIVEIS - 2 ? opcoes.cor : "#f4f1ea"

            for (let i = 0; i < dados.length; i += camposPorParticula) {
                const brilho = dados[i + 4]
                if (brilho < minimo || brilho >= maximo) continue
                const tamanho = 1.2 + brilho * 1.6
                contexto!.fillRect(dados[i], dados[i + 1], tamanho, tamanho)
            }
        }
        contexto!.globalAlpha = 1
    }

    redimensionar()
    window.addEventListener("resize", redimensionar)

    canvas.parentElement?.addEventListener("pointermove", (evento) => {
        const area = canvas.getBoundingClientRect()
        mouse.x = evento.clientX - area.left
        mouse.y = evento.clientY - area.top
    })
    canvas.parentElement?.addEventListener("pointerleave", () => {
        mouse.x = LONGE
        mouse.y = LONGE
    })

    // Não gasta processamento quando o topo sai da tela
    new IntersectionObserver(([entrada]) => {
        visivel = entrada.isIntersecting
        ultimoQuadro = performance.now()
    }).observe(canvas)

    window.addEventListener("scroll", () => {
        dispersao = Math.min(window.scrollY / (altura || 1), 1)
    }, { passive: true })

    canvas.classList.add("is-ready")
    requestAnimationFrame(desenhar)
    return true
}
