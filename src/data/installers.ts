/**
 * Anbieter in der Algarve – Startliste aus docs/fachwissen-algarve.md, Abschnitt 11.
 * Orientierung, keine Empfehlung und nicht vollständig. Angaben vor der Nutzung prüfen;
 * Anbieter können beim Erfassen frei eingegeben werden.
 * Hinweistexte stehen übersetzt unter `installers.notes.<id>`.
 */
export interface Installer {
  id: string;
  name: string;
  /** Firmenname, falls abweichend. */
  company?: string;
  /** Sitz bzw. Gebiet (Ortsnamen, nicht übersetzt). */
  area: string;
  /** Webadresse ohne Protokoll. */
  web: string;
}

export const ALGARVE_INSTALLERS: readonly Installer[] = [
  {
    id: 'sevenSkills',
    name: '7 Skills Solar Systems',
    area: 'Praia da Luz (Lagos); Lagos, Burgau, Salema, Portimão, Lagoa, Aljezur, Vila do Bispo, Sagres, Monchique',
    web: 'solar.7skills.pt',
  },
  { id: 'tecnisul', name: 'Tecnisul', area: 'Lagos, Portimão, Barlavento', web: 'tecnisul.pt' },
  {
    id: 'voltaicos',
    name: 'Voltaicos',
    company: 'Dínamo Radioso Lda',
    area: 'Guia (Albufeira); Algarve',
    web: 'voltaicos.pt',
  },
  {
    id: 'visky',
    name: 'Visky',
    company: 'Visky – Sistemas Ecológicos de Energia',
    area: 'Lagos, Almancil, Aljezur',
    web: 'viskysolar.com',
  },
  {
    id: 'solarAlgarve',
    name: 'Solar Algarve',
    company: 'GdeG Renewable Energy Lda',
    area: 'Monchique',
    web: 'solar-algarve.com',
  },
  {
    id: 'solartec',
    name: 'Solartec Algarve',
    area: 'Ferragudo (Lagoa)',
    web: 'solartecalgarve.com',
  },
  { id: 'sunlift', name: 'Sunlift', area: 'Aljezur', web: 'sunlift.net' },
  {
    id: 'algarveSeasons',
    name: 'Algarve Seasons',
    area: 'Faro, Albufeira, Lagos, Portimão, Tavira',
    web: 'algarveseasons.com',
  },
  {
    id: 'dsClimaservice',
    name: 'DS Climaservice',
    area: 'Lagos, Portimão, Lagoa, Aljezur, Burgau, Sagres',
    web: 'dsclimaservice.pt',
  },
];

/** Landesweite Anbieter (meist mit eigenem Stromvertrag kombiniert) und Vermittlungsplattform. */
export const NATIONAL_PROVIDERS = ['EDP', 'Galp', 'Goldenergy', 'Iberdrola', 'Endesa', 'Repsol'];
export const BROKER_PLATFORMS = ['SotySolar'];

/** Vorschlagsliste beim Erfassen. */
export const INSTALLER_SUGGESTIONS: readonly string[] = [
  ...ALGARVE_INSTALLERS.map((i) => i.name),
  ...NATIONAL_PROVIDERS,
  ...BROKER_PLATFORMS,
];
