/* Space Crew – Einstellungen
   supabaseUrl / supabaseKey: aus Supabase → Project Settings → Data API / API Keys ("Project URL" und "Publishable key").
   Der Publishable key darf öffentlich sein: Die Tabelle ist gesperrt, man kommt nur mit Crew-Name + richtigem Code an den eigenen Spielstand.
   Die Codes der Kinder stehen NUR in der Datenbank (und auf den Crew-Karten) – nicht in dieser Datei. */
window.SPACE_CONFIG = {
  supabaseUrl: 'https://uhafmjfzioczxkcnijku.supabase.co',
  supabaseKey: 'sb_publishable_uy9UWoMM0VFJnGvadgGODg_WT4W8d7m',
  idleMinutes: 3,
  localCrews: []
};
