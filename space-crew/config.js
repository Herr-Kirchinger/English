/* Space Crew – Einstellungen
   supabaseUrl / supabaseKey: aus Supabase → Project Settings → API ("Project URL" und "anon public" Key).
   Solange beides leer ist, speichert das Spiel nur auf dem jeweiligen Gerät (Testbetrieb mit localCrews). */
window.SPACE_CONFIG = {
  supabaseUrl: '',
  supabaseKey: '',
  idleMinutes: 3,
  // Nur für den Testbetrieb ohne Online-Speicher. Im Online-Betrieb stehen die Codes nur in der Datenbank.
  localCrews: [["Komet", "star-rocket-comet"], ["Meteor", "planet-planet-moon"], ["Nova", "star-sun-star"], ["Pluto", "ufo-rocket-rocket"], ["Saturn", "star-planet-planet"], ["Jupiter", "sun-rocket-sun"], ["Mars", "planet-sun-ufo"], ["Venus", "planet-earth-comet"], ["Luna", "rocket-moon-ufo"], ["Sirius", "alien-comet-moon"], ["Orion", "planet-alien-star"], ["Vega", "star-ufo-star"], ["Apollo", "alien-alien-comet"], ["Rakete", "rocket-earth-sun"], ["Ufo", "sun-comet-alien"], ["Galaxie", "planet-star-rocket"], ["Polaris", "planet-comet-star"], ["Nebula", "planet-star-ufo"], ["Quasar", "comet-earth-alien"], ["Zenit", "moon-alien-alien"], ["Atlas", "moon-sun-planet"], ["Titan", "moon-earth-ufo"], ["Phoenix", "comet-sun-planet"], ["Andromeda", "alien-rocket-planet"], ["Merkur", "rocket-alien-ufo"]]
};
