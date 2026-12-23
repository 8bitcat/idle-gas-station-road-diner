// Spelversionen (webben och självuppdateringen i appen läser den här). Släpp: node tools/slapp.mjs X.Y.Z "…"
export const VERSION = '1.0.2';
// Nytt innehåll går via Apples granskning, inte som självuppdatering: av i 1.0.x, på från appversion 1.1.
// Gäller menyrätterna, tre helghändelser, bilalbumet, besöken, VIP-kunderna, milstolparna och nattbonusen.
// Proven sätter globalThis.__nytt för att köra båda lägena.
export const NYTT = globalThis.__nytt ?? false;
export const WEB = 'https://8bitcat.github.io/idle-gas-station-road-diner/';
export const APP_STORE_ID = '6850287089';
export const BUNDLE = 'io.eightbitcat.idlegasstationroaddiner';
export const STATS_APP = 'roaddiner';
export const SERVER = 'https://roaddiner.8bitcat.io';
export const NAMN = 'Road Diner';
