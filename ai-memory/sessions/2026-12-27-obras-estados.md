# Handoff — 2026-12-27 (numeração de sequência; redigido em 2026-12-25)

## Feito
- Obras interditadas (web/js/obras.js, docs/obras.json): 8 masmorras, 3 andares fixos por gerador próprio mais cobertura, vigia na boca de cada escada, baús, encontros com políticos mais fortes, responsável no topo. O laudo (`G.obras[id].done`) é exigido por `gymMissing`. Prédio posicionado em map.js com três tentativas: rente à rota, recuado, terreno livre com trilha.
- MAPA no menu (web/js/mapa.js): ginásios, obras e empresas, com filtro.
- Jatinho pago (`flightPrice`): distância, insígnias e saldo.
- Luta: STATUS no menu, equipes de tamanho aleatório (`teamSize`), níveis ajustados ao agente (`fitTeam`), chefões que se curam. Dano do adversário: mato 0,72; vigia 0,90; chefão 0,95.
- Estados (`STATUS_INFO`): investigado, queimado, preso, vista, congelado; item próprio para cada um; quadro no GUIA. Tabela em docs/classes.md.
- KNOWN_FOES (estrada.js): 23 figuras públicas em paródia, com situação jurídica exibida depois da luta. Nunca mostrar classe de crime ao lado delas. Fora por apuração insuficiente ou só investigação: Karina Gama, Jacob Barata, Sérgio Côrtes.
- Recuo e drenagem agora contam só a vida retirada (antes, um golpe forte em alvo fraco derrubava o próprio atacante).
- Cunha: texto corrigido para condenação anulada.

## Atenção
- Simulação de equilíbrio não modela os estados nem o uso de itens.
- Ponte do Guaíba tem o vínculo investigativo mais fraco entre as obras (ações do MPF/DPU e do município).
- Revisar periodicamente Duque, Eike, Cachoeira, Antunes, Moura e Wassef.

## Perguntas em aberto
- Percurso completo até Brasília e aparelho físico ainda não testados.
- promo/ segue fora do Git.
