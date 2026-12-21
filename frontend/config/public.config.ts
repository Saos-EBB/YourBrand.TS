// Impressum-Angaben kommen pro Mandant aus tenants/<slug>/tenant.json ("legal").

export const PUBLIC_CONFIG = {
  banScreen: {
    text: process.env.NEXT_PUBLIC_BAN_SCREEN_TEXT ?? 'Dein Account wurde gesperrt.',
    // Eigene MP3s nach public/ban-audio/ legen und die Dateinamen hier eintragen (siehe README, Demo media).
    audioFiles: [] as string[],
  },
  // more entries will follow
} as const
