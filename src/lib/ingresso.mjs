// Ingresso della mostra (provvisorio: viene sostituito più avanti).
import { pagina } from './pagina.mjs';
export function ingresso(ctx) {
  return pagina({ base: ctx.base, classe: 'trasversale ingresso', voce: 'ingresso', corpo: '<section class="band carta"><div class="wrap"><p class="lede">Ingresso in allestimento.</p></div></section>' });
}
