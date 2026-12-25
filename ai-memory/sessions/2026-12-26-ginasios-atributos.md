# Handoff — 2026-12-26

## Feito
- Interior dos ginásios (web/js/interior.js): sala por classe, capangas em ordem com campo de visão, portão do gabinete, chefão, guia da PF e saída. `INT` ativo = G.x/G.y são da sala; `INT.back` é o lugar na rua e é o que vai para o save.
- Tela de confronto `versus()` para capangas, chefões, Elite do Congresso, Cunha e chefão final. Frase de efeito vem de `line`/`intro` em gyms.json; derrota usa LOSE_LINES por classe.
- `classe` por ginásio em gyms.json (tabela: docs/ginasios-classes.md). Equipes com maioria da classe (`buildGymTeam`); saves antigos remontam a equipe (st.v = 2) e mantêm capangas vencidos.
- Atributos: Vida, Truculência (Atq), Couraça (Def), Influência (Atq Esp), Assessoria (Def Esp), Agilidade (Vel). Temperamento (tm, ±10%), treino (tr, 100 por atributo, 250 no total) por vitória e por 6 cursos no almoxarifado. GUIA no menu.
- 153 golpes trocaram entre físico e à distância pelo sentido do nome; >80% dos políticos têm os dois.
- Simulação do chefão (sem cura nem troca): classe certa ~94–100%, mista ~45–89%, errada ~0–44%. Os três primeiros chefões são mais leves.

## Perguntas em aberto
- Percurso completo até Brasília e toque em aparelho físico ainda não testados.
- promo/ segue fora do Git e mostra as regras antigas.
