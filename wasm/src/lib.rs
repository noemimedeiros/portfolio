// Campo de partículas do topo do portfólio.
//
// O Rust só faz a física: guarda as partículas num Vec<f32> e atualiza a cada quadro.
// Quem desenha é o TypeScript (src/campo/campo.ts), lendo esse Vec direto da memória
// do WebAssembly, sem copiar nada.

use wasm_bindgen::prelude::*;

// Cada partícula ocupa 5 posições no vetor: x, y, vx, vy, brilho
pub const CAMPOS: usize = 5;

// Raio (em px) em que o mouse empurra as partículas
const RAIO_MOUSE: f32 = 150.0;
const FORCA_MOUSE: f32 = 2.2;
const RIGIDEZ: f32 = 0.018;
const ATRITO: f32 = 0.9;

#[wasm_bindgen]
pub struct Campo {
    largura: f32,
    altura: f32,
    tempo: f32,
    // Posição de descanso (ox, oy) e direção de fuga (dx, dy) de cada partícula
    origens: Vec<f32>,
    particulas: Vec<f32>,
}

#[wasm_bindgen]
impl Campo {
    #[wasm_bindgen(constructor)]
    pub fn new(largura: f32, altura: f32, espacamento: f32) -> Campo {
        let mut campo = Campo {
            largura,
            altura,
            tempo: 0.0,
            origens: Vec::new(),
            particulas: Vec::new(),
        };
        campo.redimensionar(largura, altura, espacamento);
        campo
    }

    /// Recria a grade de partículas para o novo tamanho da tela.
    pub fn redimensionar(&mut self, largura: f32, altura: f32, espacamento: f32) {
        self.largura = largura;
        self.altura = altura;
        self.origens.clear();
        self.particulas.clear();

        let espacamento = espacamento.max(8.0);
        let colunas = (largura / espacamento) as usize + 1;
        let linhas = (altura / espacamento) as usize + 1;

        for linha in 0..linhas {
            for coluna in 0..colunas {
                let indice = (linha * colunas + coluna) as u32;

                // Desalinha um pouco a grade para não parecer papel quadriculado
                let x = coluna as f32 * espacamento + (aleatorio(indice) - 0.5) * espacamento * 0.8;
                let y = linha as f32 * espacamento + (aleatorio(indice ^ 0x9e37) - 0.5) * espacamento * 0.8;

                let angulo = aleatorio(indice ^ 0x51ed) * std::f32::consts::TAU;

                self.origens.extend_from_slice(&[x, y, angulo.cos(), angulo.sin()]);
                self.particulas.extend_from_slice(&[x, y, 0.0, 0.0, 0.0]);
            }
        }
    }

    /// Avança a simulação.
    /// `dt` em segundos, `mouse_x/mouse_y` em px (fora da tela = longe) e
    /// `dispersao` de 0 a 1, que espalha as partículas conforme a pessoa rola a página.
    pub fn atualizar(&mut self, dt: f32, mouse_x: f32, mouse_y: f32, dispersao: f32) {
        // Normaliza para 60 quadros por segundo e evita saltos quando a aba volta do segundo plano
        let passo = (dt * 60.0).clamp(0.0, 3.0);
        self.tempo += dt;

        let tempo = self.tempo;
        let fuga = dispersao.clamp(0.0, 1.0) * self.largura.max(self.altura) * 0.35;
        let raio2 = RAIO_MOUSE * RAIO_MOUSE;

        for (origem, particula) in self
            .origens
            .chunks_exact(4)
            .zip(self.particulas.chunks_exact_mut(CAMPOS))
        {
            let (ox, oy, dx, dy) = (origem[0], origem[1], origem[2], origem[3]);

            // Onda lenta que faz o campo "respirar" mesmo parado
            let onda_x = (oy * 0.007 + tempo * 0.6).sin() * 7.0 + (ox * 0.003 - tempo * 0.25).cos() * 4.0;
            let onda_y = (ox * 0.006 + tempo * 0.45).cos() * 7.0;

            let alvo_x = ox + onda_x + dx * fuga;
            let alvo_y = oy + onda_y + dy * fuga;

            let (x, y) = (particula[0], particula[1]);
            let mut ax = (alvo_x - x) * RIGIDEZ;
            let mut ay = (alvo_y - y) * RIGIDEZ;

            // Mouse empurra as partículas para longe
            let mx = x - mouse_x;
            let my = y - mouse_y;
            let distancia2 = mx * mx + my * my;
            if distancia2 < raio2 && distancia2 > 0.01 {
                let distancia = distancia2.sqrt();
                let forca = (1.0 - distancia / RAIO_MOUSE) * FORCA_MOUSE;
                ax += mx / distancia * forca;
                ay += my / distancia * forca;
            }

            let vx = (particula[2] + ax * passo) * ATRITO;
            let vy = (particula[3] + ay * passo) * ATRITO;

            particula[0] = x + vx * passo;
            particula[1] = y + vy * passo;
            particula[2] = vx;
            particula[3] = vy;

            // Brilha mais quem está em movimento
            let velocidade = (vx * vx + vy * vy).sqrt();
            particula[4] = (0.15 + velocidade * 0.22).min(1.0);
        }
    }

    /// Endereço do vetor de partículas na memória do WebAssembly.
    pub fn ponteiro(&self) -> *const f32 {
        self.particulas.as_ptr()
    }

    pub fn quantidade(&self) -> usize {
        self.particulas.len() / CAMPOS
    }

    pub fn campos() -> usize {
        CAMPOS
    }
}

// Número "aleatório" entre 0 e 1, sempre igual para o mesmo índice.
// Assim a grade não muda de cara toda vez que a tela é redimensionada.
fn aleatorio(semente: u32) -> f32 {
    let mut x = semente.wrapping_mul(0x2c1b_3c6d).wrapping_add(0x297a_2d39);
    x ^= x >> 15;
    x = x.wrapping_mul(0x2c1b_3c6d);
    x ^= x >> 12;
    (x & 0x00ff_ffff) as f32 / 0x0100_0000 as f32
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn cria_grade_para_a_tela() {
        let campo = Campo::new(100.0, 50.0, 10.0);
        assert_eq!(campo.quantidade(), 11 * 6);
    }

    #[test]
    fn aleatorio_fica_entre_zero_e_um() {
        for semente in 0..1000 {
            let valor = aleatorio(semente);
            assert!((0.0..1.0).contains(&valor));
        }
    }

    #[test]
    fn particulas_voltam_ao_lugar() {
        let mut campo = Campo::new(200.0, 200.0, 20.0);
        for _ in 0..600 {
            campo.atualizar(1.0 / 60.0, -9999.0, -9999.0, 0.0);
        }
        let (x, ox) = (campo.particulas[0], campo.origens[0]);
        assert!((x - ox).abs() < 15.0);
    }
}
