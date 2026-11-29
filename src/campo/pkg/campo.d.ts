/* tslint:disable */
/* eslint-disable */

export class Campo {
    free(): void;
    [Symbol.dispose](): void;
    /**
     * Avança a simulação.
     * `dt` em segundos, `mouse_x/mouse_y` em px (fora da tela = longe) e
     * `dispersao` de 0 a 1, que espalha as partículas conforme a pessoa rola a página.
     */
    atualizar(dt: number, mouse_x: number, mouse_y: number, dispersao: number): void;
    static campos(): number;
    constructor(largura: number, altura: number, espacamento: number);
    /**
     * Endereço do vetor de partículas na memória do WebAssembly.
     */
    ponteiro(): number;
    quantidade(): number;
    /**
     * Recria a grade de partículas para o novo tamanho da tela.
     */
    redimensionar(largura: number, altura: number, espacamento: number): void;
}

export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

export interface InitOutput {
    readonly memory: WebAssembly.Memory;
    readonly __wbg_campo_free: (a: number, b: number) => void;
    readonly campo_atualizar: (a: number, b: number, c: number, d: number, e: number) => void;
    readonly campo_campos: () => number;
    readonly campo_new: (a: number, b: number, c: number) => number;
    readonly campo_ponteiro: (a: number) => number;
    readonly campo_quantidade: (a: number) => number;
    readonly campo_redimensionar: (a: number, b: number, c: number, d: number) => void;
    readonly __wbindgen_externrefs: WebAssembly.Table;
    readonly __wbindgen_start: () => void;
}

export type SyncInitInput = BufferSource | WebAssembly.Module;

/**
 * Instantiates the given `module`, which can either be bytes or
 * a precompiled `WebAssembly.Module`.
 *
 * @param {{ module: SyncInitInput }} module - Passing `SyncInitInput` directly is deprecated.
 *
 * @returns {InitOutput}
 */
export function initSync(module: { module: SyncInitInput } | SyncInitInput): InitOutput;

/**
 * If `module_or_path` is {RequestInfo} or {URL}, makes a request and
 * for everything else, calls `WebAssembly.instantiate` directly.
 *
 * @param {{ module_or_path: InitInput | Promise<InitInput> }} module_or_path - Passing `InitInput` directly is deprecated.
 *
 * @returns {Promise<InitOutput>}
 */
export default function __wbg_init (module_or_path?: { module_or_path: InitInput | Promise<InitInput> } | InitInput | Promise<InitInput>): Promise<InitOutput>;
