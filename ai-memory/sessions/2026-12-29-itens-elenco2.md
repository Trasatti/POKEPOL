# Sessão: itens de PP, repelente, limite de curas e elenco ampliado (332 políticos)

## Itens
- `pp` (10 ou 999) e `all`: Cartão Corporativo (um golpe), Fundo Partidário (todos, +10), Fundo Eleitoral (todos, completo). `repel: 250`: Giroflex; contador em `G.repel`, bloqueia mato e obras, não bloqueia capangas nem agentes.
- `revive` agora é fração: Atestado 0.5, Alta Milagrosa 1.
- Mochila: descrição em cada linha, etiqueta de utilidade (`bagTag`, `itemFits`) e cursor na cura certa quando o ativo tem estado.

## Recuperação do adversário
- Causa da "cura infinita": a IA repetia golpes `heal` (até 20 PP) abaixo de 50% da vida. Agora `B.recov` limita cafezinho + golpes de cura: comum 1, chefe 2, chefe maior 3. `verba` do adversário para após 5 turnos por político.

## Elenco (rodada 2)
- 174 novos. Fluxo: 9 pesquisas por recorte, consolidação sem duplicidade, conferência automática de fontes e **verificação independente** (7 agentes) que derrubou ou corrigiu cerca de um terço dos textos. Lição: nunca publicar só com a pesquisa; a segunda leitura é obrigatória.
- Fonte única: `docs/politicos-rodada2.json`. Integração: `tools/elenco2_integrar.py` (idempotente); fotos `tools/elenco2_fotos.py`; sprites `tools/elenco2_sprites.py`.
- 6 fotos livres descartadas (grupo, perfil ou identidade incerta): ilustração genérica.
- Sprites em paleta de 128/160 cores e carregamento em segundo plano (`spritesReady`).
- Scripts antigos de busca traziam contato pessoal no User-Agent; removido. Usar sempre cliente genérico.

## Pendências
- Casos `investigado`, `reu`, `denunciado` mudam rápido: revisar periodicamente.
- Partida contínua até a torre e toque em aparelho físico não testados.

## Interior das empresas (mesma sessão)
- `web/js/empresas.js`: `enterEmpresa` reutiliza a sala dos ginásios (`buildInterior`), com `INT.emp` e `INT.theme = 'EMP_<id>'`. Sequência: secretário na recepção, gerência, diretoria e dono. Sem aparições: só inimigos.
- Funcionários são fictícios e usam políticos sorteados; **só o dono leva políticos ligados ao caso**, com fonte em `data/empresas.json`. Manter essa separação.
- `G.empresas[id] = { wins, beaten, teams, v, clear, seen }`. Após vencer o dono, `clear` reinicia o prédio para a revanche.
- Empresa nova exige `icon, cls, color, staff[3], props`, tema em `INT_THEME` e `look.fem` (0/1).

## Distribuição regional
- Políticos com `uf` entram na capital, nas duas rotas vizinhas e, agora, nas trilhas secundárias (antes elas não recebiam os novos). Polidex mostra "Região" (`homeLabel`). Teste em `tests/empresas.test.js`.

## Console portátil no celular e revisão de legibilidade (build 20261229e)

- Celular em pé (`pointer: coarse` + `orientation: portrait`): tela no alto e corpo de console com direcional, A/B, L (mochila), R (mapa), SELECT (equipe) e START (menu). Deitado, segue a imagem em tela cheia. Desenho próprio, sem marca de terceiros.
- Medidas em proporção ao aparelho: `--lh`/`--lw` (tela), `--u` (unidade do corpo) e `--sp` (sobra de altura) em `web/style.css`. Botões conferidos de 320x568 a 673x841, sem sobreposição.
- Letra mínima `--min`: 13 px no computador, 10,5 px no toque, 10 px abaixo de 340 px de largura. `fitBox` nunca reduz além disso; ficha longa mostra "▲▼ rolar".
- Sem reticências nem linhas ocultas em nomes, cargos e descrições de golpes. Contraste mínimo de 4,5:1 em textos e etiquetas (cores de `TYPES` e `STATUS_INFO` escurecidas).
- Ícones PNG do aplicativo (build 20261229f): `tools/icones.py` gera 180 (iPhone, opaco), 192, 512 e 512 maskable; manifesto, `sw.js` (cache v3) e arquivo único atualizados.
- Conferido por auditoria automática (332 políticos, todos os golpes, falas e menus) em emulação; falta validar em aparelho físico.
- Luta redesenhada a pedido do usuário, com referência nos jogos clássicos (build 20261229g): cena estendida (`battleLayout()` em `game.js`) e uma única faixa fixa de menus (`--bx`, 30% da largura). Ações em 2x2 (LUTAR, EQUIPE, MOCHILA, FUGIR); golpes em lista vertical; classe e poder em caixinha sobreposta, com a descrição completa em SELECT; painéis só com nome, nível, classe e vida.
- STATUS saiu do menu de luta e foi para EQUIPE: quem está em campo abre o status da luta; os demais, a própria ficha.
