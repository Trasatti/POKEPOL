# Handoff — 2026-12-28 (numeração de sequência; redigido em 2026-12-25)

## Feito
- Trump Tower (web/js/torre.js) é a fase final. Libera ao vencer o Cunha no Congresso; a entrada é pelo Palácio do Planalto, com voo para Nova York. A luta contra Bolsonaro no Planalto deixou de existir.
- Quatro andares (Lavagem, Propina, Desvio, Poder), quatro agentes fictícios por andar, equipes de 4 a 5 políticos do PL (`TOWER_PL`) com maioria da classe do andar. Elevador (`V`) só abre com os quatro vencidos e recupera a equipe.
- Cobertura: Donald Trampo (`BOSSES.bolsonaro`, id mantido por causa dos saves) usa Jair Renan, Carlos, Flávio, Eduardo e, por último, Jair, sempre no nível mais alto (`familyTeam`).
- Dança: `trumpSprite`, caricatura própria em oito quadros; `personSprite` a usa quando `look.trump`. Batida composta para o jogo.
- Vitória entrega o green card (`G.greencard`) e o Distintivo Tempus Veritatis. Zerar o jogo agora exige a torre (`towerDone`).
- Progresso em `G.tower = { floor, f: { andar: { beaten, teams } }, done }`; saves antigos com o Congresso vencido entram direto.
- Simulação (sem estados): andares 86% a 100%; final 80% a 86% com a classe certa e cerca de 40% com equipe mista.

## Atenção
- Filiação ao PL muda: rever `TOWER_PL` periodicamente. Valdemar, Sóstenes, Jordy, Frias, Maranhãozinho, Castro, Ramagem, Zambelli e Braga Netto entraram por conhecimento geral, sem fonte registrada em docs/.
- Falas da torre são inventadas; a tela indica "paródia".
