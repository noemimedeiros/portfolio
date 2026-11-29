# Portfólio · Noemi Medeiros

Site estático em Vite + TypeScript + GSAP, com o campo de partículas do topo escrito em Rust
e compilado para WebAssembly.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # gera dist/, pronto para hospedagem estática
npm run wasm     # compila o Rust (wasm/) para src/campo/pkg
```

## Onde fica cada coisa

- `index.html`: estrutura das seções.
- `src/dados/`: **conteúdo**. `projetos.ts` (vitrine) e `perfil.ts` (contato, trajetória, stack).
  Para adicionar um projeto, basta um item novo na lista.
- `src/render/`: monta a vitrine, a trajetória e os letreiros a partir dos dados.
- `src/animacoes.js`: todas as animações em GSAP (ScrollTrigger e SplitText), uma função por seção.
  Quem pede menos movimento no sistema vê a página parada.
- `src/campo/campo.ts`: lê a memória do WebAssembly e desenha as partículas no `<canvas>`.
- `wasm/src/lib.rs`: a física das partículas (onda, mola, repulsão do mouse, dispersão na rolagem).
- `src/styles/`: `main.css` e `main_responsive.css` (980px e 768px).
- `public/img/`: capturas dos projetos.

## Rust / WebAssembly

O site funciona sem o Rust: enquanto `src/campo/pkg` não existir, o topo fica só com o brilho em CSS.
Para ligar o campo de partículas:

1. Instale o Rust (https://rustup.rs) e o wasm-pack: `cargo install wasm-pack`
2. `npm run wasm`
3. Faça commit da pasta `src/campo/pkg`, assim a hospedagem não precisa ter Rust.

Testes da física: `cargo test --manifest-path wasm/Cargo.toml`
