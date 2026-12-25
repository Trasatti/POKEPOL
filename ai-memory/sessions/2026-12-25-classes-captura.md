# Handoff — 2026-12-25

## Feito
- Tipos (8) viraram 4 classes de crime em ciclo: Lavagem > Propina > Desvio de Verba > Abuso de Poder > Lavagem (`TYPES`, `CLASSES`, `CHART` em web/js/data.js; 1,5x / 0,7x). Uma classe por político, conforme o caso da ficha. Lista: docs/classes.md.
- Telas: chip de classe nos HUDs e na equipe, ▲/▼ nos golpes e na troca, menu CLASSES, explicação na introdução, dica da classe predominante na entrada do ginásio.
- Dano inimigo: FOE_DMG_WILD 0,65 e FOE_DMG_TRAINER 0,75 (rules.js). Simulação: 84–95% de vitórias no mato.
- Captura: 121 políticos herdavam índice de lendário (45). Padrão agora 130; barra amarela x1,6, vermelha x2,4; cada falha soma 20%. Mandado comum: ~17% cheia, ~62% amarela, ~99% vermelha. Golpenaro segue raro. Fuga só acima de 50% de vida (8% por turno).
- Teclas: com menu/fala aberta Z volta e Enter/Espaço confirma; no mapa Z/Espaço interage, Enter abre o menu, X corre.

## Perguntas em aberto
- promo/ (trailer) segue fora do Git e mostra as regras antigas de tipos.
- Jornada completa até Brasília não testada com as classes.
