# Plano

1. **Modelo.** `Incidente` ganha `cenario` (qual ambiente sobe) e `variante` (opcional); `id` passa a ser único por causa, como `sem-conexoes.trava`. As originais mantêm o `id` de hoje, o que cumpre R8 sem migração. `sortear` olha o ambiente para saber o que está no ar e o que veio por último. O histórico agrupa pelo ambiente.
2. **Subida.** `subir` aceita `variante`, procurada em `incidentes.ts`. Ela vai para o Compose pela variável de ambiente `MAPA_VARIANTE`, com um código neutro (`b`, `c`), para não se entregar a quem rodar `env`. Um rótulo no contêiner permite a `estadoDe` dizer se é uma variação.
3. **Ambientes.** Os scripts de início leem o código e montam o defeito. Sem código, nada muda.
4. **Conferências.** Cada variante usa as etapas do cenário quando elas medem o resultado; senão, tem uma regra própria. Atenção:
   - `consulta-lenta` aceita hoje qualquer índice válido que comece por cliente; precisa recusar o parcial.
   - `processo-some` só olha vida e memória do processo; o travamento exige medir as pausas que a loja sente.
   - `sem-conexoes`: com a tabela travada, a loja espera em vez de falhar; conferir se `loja.sh` precisa de um limite de tempo.
5. **Provas.** Para cada variante, no Docker: o defeito aparece, a solução certa passa e dura, e as soluções das outras causas do mesmo alerta são recusadas.
6. **Ordem.** `sem-conexoes` primeiro, do começo ao fim, para validar o modelo; depois os outros dois.

**Risco maior:** as provas de R4 somam máquinas ao teste do GitHub, que hoje leva cerca de 8 minutos. Se passar de 12, dividir em 4 partes em vez de 3.
