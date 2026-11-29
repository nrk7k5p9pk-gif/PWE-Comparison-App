import { KNOWLEDGE_AS_OF } from '../engine';

/**
 * Wissen & Hilfe (CLAUDE.md 4.6). Inhalte stehen übersetzt unter `knowledge.topics.<id>`,
 * hier nur Aufbau und Quellen. Alles aus docs/fachwissen-algarve.md (Abschnitt 13: Quellen).
 */
export interface Source {
  label: string;
  url: string;
}

export interface Topic {
  id: string;
  /** Anzahl der Abschnitte in den Übersetzungen (sections.0 … sections.n-1). */
  sections: number;
  sources: Source[];
}

export const KNOWLEDGE_DATE = KNOWLEDGE_AS_OF;

const S = {
  eco: {
    label: 'ECO / Lusa (11.06.2025)',
    url: 'https://eco.sapo.pt/2025/06/11/instaladores-querem-prolongamento-do-iva-a-6-para-ar-condicionado/',
  },
  utax: {
    label: 'Portal das Finanças, U-Tax Parecer técnico 1/2025',
    url: 'https://info.portaldasfinancas.gov.pt/pt/U-Tax/Publicacoes/pareceres1/U-Tax-Parecer-tecnico-1-2025.pdf',
  },
  observador: {
    label: 'Observador: OE2026',
    url: 'https://observador.pt/especiais/nem-chocalhos-nem-presunto-iva-reduzido-so-para-a-caca-muitas-medidas-para-as-ilhas-em-novo-dia-de-vitorias-para-o-governo-no-oe/',
  },
  doutor: {
    label: 'Doutor Finanças (Okt./Oct. 2026)',
    url: 'https://www.doutorfinancas.pt/?p=213476',
  },
  goldenergySheet: {
    label: 'Goldenergy – ficha normalizada excedentes',
    url: 'https://goldenergy.pt/resources/data/website/documentos/ficha-normalizada-excedentes.pdf',
  },
  deco: {
    label: 'DECO Proteste – comunidade',
    url: 'https://www.deco.proteste.pt/comunidades/energias-renovaveis/produzir-eletricidade/conversation/5185/preco-da-compensacao-por-excedente',
  },
  goldenergyTax: {
    label: 'Goldenergy – benefícios fiscais 2026',
    url: 'https://goldenergy.pt/blog/autoconsumo/beneficios-fiscais-paineis-solares/',
  },
  repsol: {
    label: 'Repsol – programas de apoio 2026',
    url: 'https://www.repsol.pt/particulares/assessoramento/programa-de-apoio-a-edificios-mais-sustentaveis-2023/',
  },
  hr: { label: 'HR Portugal / Lusa (05.07.2026)', url: 'https://hrportugal.sapo.pt/?p=461849' },
  fourG1: {
    label: '4gnews (2026)',
    url: 'https://4gnews.pt/vais-instalar-paineis-solares-fizemos-as-contas-antes-de-gastares-dinheiro/',
  },
  fourG2: {
    label: '4gnews (2026)',
    url: 'https://4gnews.pt/isto-pode-baixar-a-tua-conta-da-luz-mas-sera-que-compensa/',
  },
  simula: { label: 'simula.pt', url: 'https://simula.pt/simuladores/simulador_paineis_solares' },
  tpn1: {
    label: 'The Portugal News (03.04.2025)',
    url: 'https://theportugalnews.com/news/2025-04-03/is-solar-the-answer-to-high-energy-prices-in-portugal/96672',
  },
  tpn2: {
    label: 'The Portugal News (29.11.2024)',
    url: 'https://www.theportugalnews.com/br/noticias/2024-11-29/paineis-solares-no-algarve-investimento-inteligente-ou-desperdicio-de-dinheiro-descubra-os-fatos/230095',
  },
  ifap: {
    label: 'IFAP – Aviso AAC n.º 04/2026 (01.10.2026)',
    url: 'https://www.ifap.pt/portal/documents/d/guest/aac_4_2026_eficiencia_energetica_01102026_signed',
  },
  jpSolar: {
    label: 'JP Solar Solutions – Apoios (Stand/as of 28.11.2026)',
    url: 'https://www.jpsolarsolutions.pt/apoios-e-financiamentos/',
  },
  vicentina: {
    label: 'Postal do Algarve – GAL Vicentina',
    url: 'https://postal.pt/algarve/vicentina-apresenta-edl-e-abre-aviso-para-pequenos-investimentos-agricolas/',
  },
  inLoco: {
    label: 'Agroportal – In Loco, GAL Algarve Central (02.10.2025)',
    url: 'https://www.agroportal.pt/?p=1200947',
  },
  goldenergyPump: {
    label: 'Goldenergy – bombeamento solar',
    url: 'https://goldenergy.pt/blog/?p=5865',
  },
  enf: {
    label: 'ENF Solar – Portugal',
    url: 'https://www.enfsolar.com/directory/installer/Portugal',
  },
} satisfies Record<string, Source>;

export const TOPICS: readonly Topic[] = [
  { id: 'vat', sections: 3, sources: [S.eco, S.utax, S.observador] },
  { id: 'registration', sections: 3, sources: [S.doutor] },
  { id: 'surplus', sections: 3, sources: [S.doutor, S.goldenergySheet, S.deco] },
  { id: 'subsidies', sections: 3, sources: [S.repsol, S.hr, S.goldenergyTax] },
  { id: 'battery', sections: 3, sources: [S.fourG1, S.fourG2] },
  { id: 'algarve', sections: 4, sources: [S.tpn1, S.tpn2, S.simula] },
  {
    id: 'farming',
    sections: 4,
    sources: [S.ifap, S.jpSolar, S.vicentina, S.inLoco, S.doutor, S.goldenergyPump],
  },
];

export const INSTALLER_SOURCES: Source[] = [S.enf];

/** Fragenliste für Anbieter (Fachwissen Abschnitt 12): Anzahl der Fragen. */
export const QUESTION_COUNT = 12;
