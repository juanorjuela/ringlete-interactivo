// Recovered verbatim from branch archivo/web-2026-04 (commit 958ad7e, src/data/texturasPercutivasCopy.ts).
// TODO(de): no German copy exists yet; /de falls back to Spanish via resolveTexturasLanguage.
export type TexturasLanguage = 'es' | 'en';

export type TexturasCopyBlock = {
  title: string;
  subheadingLines: [string, string, string];
  bodyParagraphs: [string, string, string];
  footer: string;
  ctaLabel: string;
  modalCloseLabel: string;
  modalMuteLabel: string;
  modalUnmuteLabel: string;
  whatsappMessage: string;
};

export const TEXTURAS_COPY: Record<TexturasLanguage, TexturasCopyBlock> = {
  es: {
    title: 'Texturas Percutivas',
    subheadingLines: [
      'Composición colectiva',
      'Improvisación electro-acústica',
      'Ritual rítmico participativo',
    ],
    bodyParagraphs: [
      'Experiencia electro-acústica improvisada en tiempo real.',
      'Un performer construye paisajes sonoros mientras el público activa instrumentos y se integra sin reglas.',
      'La energía crece hacia danza, catarsis y conexión.',
    ],
    footer: 'Disponible para festivales, programas culturales y eventos especiales',
    ctaLabel: 'Reservar la experiencia',
    modalCloseLabel: 'Cerrar',
    modalMuteLabel: 'Silenciar',
    modalUnmuteLabel: 'Activar sonido',
    whatsappMessage: '¡Quiero mas Texturas Percutivas en mi vida!',
  },
  en: {
    title: 'Texturas Percutivas',
    subheadingLines: [
      'Collective composition',
      'Electro-acoustic improvisation',
      'Participatory rhythmic ritual',
    ],
    bodyParagraphs: [
      'Electro-acoustic improvisation performed in real time.',
      'A performer builds sonic landscapes while the audience activates instruments and joins without rules.',
      'The energy rises into dance, catharsis, and connection.',
    ],
    footer: 'Available for festivals, cultural programs and special events',
    ctaLabel: 'Book the experience',
    modalCloseLabel: 'Close',
    modalMuteLabel: 'Mute',
    modalUnmuteLabel: 'Unmute',
    whatsappMessage: 'I want some Texturas Percutivas in my life!',
  },
};

export function resolveTexturasLanguage(rawLanguage: string | undefined): TexturasLanguage {
  return rawLanguage?.toLowerCase().startsWith('en') ? 'en' : 'es';
}
