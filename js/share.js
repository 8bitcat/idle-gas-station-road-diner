// Delning: inbjudan med kompiskoden i texten och appens RIKTIGA App Store-länk (flerspel8.dela, aldrig en egen webbsida).
import { T } from './sprak.js';
import { APP_STORE_ID } from './config.js';

export async function delaInbjudan(kod) {
  const text = T(['Build a road stop with me in Idle Gas Station: Road Diner! Add my friend code {0} and let\'s see whose station earns the most.', 'Bygg en vägkrog med mig i Idle Gas Station: Road Diner! Lägg till min kompiskod {0}, så ser vi vems mack som tjänar mest.'], kod);
  try { const r = await window.flerspel8.dela({ id: APP_STORE_ID, text, titel: 'Idle Gas Station: Road Diner' }); return r !== 'avbruten'; } catch { return false; }
}
