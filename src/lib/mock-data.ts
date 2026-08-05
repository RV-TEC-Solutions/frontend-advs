import type { Aniversariante, ConteudoInstitucional, Frase } from "@/src/types";

export const aniversariantes: Aniversariante[] = [
  {
    id: "ana-paula",
    name: "Ana Paula Martins",
    role: "Controladoria jurídica",
    day: 4,
    month: 4,
    initials: "AP",
  },
  {
    id: "marcos-lima",
    name: "Marcos Lima",
    role: "Advogado associado",
    day: 12,
    month: 4,
    initials: "ML",
  },
  {
    id: "beatriz-costa",
    name: "Beatriz Costa",
    role: "Atendimento institucional",
    day: 23,
    month: 7,
    initials: "BC",
  },
];

export const frases: Frase[] = [
  {
    id: "rigor",
    text: "Excelência é a soma de preparo, clareza e presença.",
    author: "Painel institucional",
  },
  {
    id: "cuidado",
    text: "O detalhe certo, visto na hora certa, muda o curso do caso.",
    author: "Rotina jurídica",
  },
  {
    id: "controle",
    text: "O processo bem acompanhado transforma incerteza em decisão.",
    author: "Gestão jurídica",
  },
];

export const institucional: ConteudoInstitucional = {
  mission:
    "Atuar com rigor técnico, visão estratégica e compromisso humano em cada demanda.",
  principles:
    "Clareza, previsibilidade, responsabilidade e comunicação consistente com clientes e equipes.",
  values: ["Ética", "Precisão", "Presença", "Estratégia", "Cuidado", "Resultado"],
  cards: [
    {
      id: "comunicacao",
      title: "Comunicação",
      body: "Informação objetiva para decisões rápidas e seguras.",
    },
    {
      id: "controle",
      title: "Controle",
      body: "Acompanhamento próximo de prazos, tarefas e movimentações.",
    },
    {
      id: "qualidade",
      title: "Qualidade",
      body: "Padrão técnico preservado mesmo em rotinas de alto volume.",
    },
  ],
};
