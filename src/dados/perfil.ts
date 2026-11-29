// Dados pessoais e de contato. Trocar aqui atualiza o site inteiro.

export const perfil = {
    nome: "Noemi Medeiros",
    cargo: "Desenvolvedora Full-Stack",
    github: "https://github.com/noemimedeiros",
    linkedin: "https://www.linkedin.com/in/noemi-medeiros",
    email: "noemimedeiros.acc@gmail.com",
}

export interface Marco {
    ano: string
    titulo: string
    texto: string
}

export const trajetoria: Marco[] = [
    { ano: "2022", titulo: "ZéCafés", texto: "Primeiro sistema completo, da modelagem do banco à tela de venda, em Engenharia de Software 1." },
    { ano: "2023", titulo: "Monitora", texto: "Volto à disciplina como monitora, ajudando a próxima turma a tirar os projetos do papel." },
    { ano: "2024", titulo: "Ixoye Connect", texto: "Meu TCC vira produto: um sistema para igrejas pensado do requisito ao deploy." },
    { ano: "2025", titulo: "Magretes Motos", texto: "Front-end inteiro de um sistema de gestão: tema escuro, PWA e gestos no celular." },
    { ano: "2026", titulo: "Zelo", texto: "Saio da zona de conforto com Flutter, Supabase e Angular, e levo o GSAP para o Ixoye." },
]

export const stack = {
    principais: ["Python", "Django", "JavaScript", "SQL", "MySQL", "Docker"],
    outras: ["Redis", "Celery", "HTML", "CSS", "Git", "TypeScript", "Rust", "GSAP", "Figma"],
}
