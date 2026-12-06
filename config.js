/**
 * Configuratie voor Kerstdiner Familie Veenstra & Pasmans
 *
 * Standaard werkt de website direct lokaal (via localStorage in de browser),
 * zodat je alles rustig kunt testen.
 *
 * Zodra we de website samen online zetten voor de hele familie, vullen we
 * hieronder SUPABASE_URL en SUPABASE_ANON_KEY in — dan worden alle antwoorden
 * live gedeeld tussen iedereen.
 */
window.KERST_CONFIG = {
  EVENT_TITLE: "Kerstdiner Familie Veenstra & Pasmans",
  EVENT_SUBTITLE: "Kerstavond • 24 december 2026",
  EVENT_DATE_ISO: "2026-12-24T15:00:00+01:00",
  EVENT_ADDRESS: "Jongkindstraat 1, Eindhoven",

  // Toegangscode (kerstwoord, hoofdletter-ongevoelig)
  ACCESS_CODE: "jongkind",

  // Beheerders-pincode voor het Host-dashboard
  ADMIN_PIN: "5645",

  // Supabase gegevens voor live cloud-opslag
  SUPABASE_URL: "https://ikfmxvwxeptunpvttlbe.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_BwwvldeudV94NKeGrGfBAg_ReWAyG3q",
  SUPABASE_STATE_ID: "veenstra-pasmans-2026"
};
