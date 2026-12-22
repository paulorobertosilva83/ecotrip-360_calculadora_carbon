# Relatório de conformidade DIO — EcoTrip 360 R05

**Data:** 22/12/2026
**Escopo:** requisitos do desafio registrados nos prompts originais do projeto e documentação de entrega.
**Status:** **PARCIALMENTE CONFORME COM RESSALVAS**. Este relatório não substitui parecer oficial da DIO nem a auditoria R04 ausente.

## Base de avaliação

Foram consultados os prompts originais de construção do `index.html`, CSS e cards de transporte, base de rotas, configuração, motor de cálculo, UI, integração e testes; além dos arquivos atuais do projeto e dos registros de validação locais disponíveis. A missão não forneceu um checklist oficial de pontuação da DIO nem os relatórios completos ChatGPT/Gemini R04. Portanto, a matriz abaixo compara com os requisitos documentados nas solicitações originais, sem presumir critérios externos.

## Matriz de conformidade

| Requisito documentado | Estado | Evidência / limite |
|---|---|---|
| Apresentação e objetivo da calculadora | PASS | README descreve o uso educacional para estimar e comparar emissões. |
| HTML semântico em pt-BR | PASS | `index.html` contém `lang="pt-BR"`, cabeçalho, formulário, seções, tabela e rodapé. |
| Blocos de origem/destino e distância/transporte | PASS | Campos, labels, datalist de cidades, distância e opção manual estão no HTML. |
| Resultados ocultos antes do cálculo | PASS | As seções de resultado, comparação e créditos têm `hidden` na marcação inicial. |
| Quatro transportes e cards selecionáveis | PASS | Bicicleta, carro, ônibus e caminhão possuem radio inputs, SVG inline e rótulos. |
| Comparação e créditos | PASS | UI apresenta resultados individuais, menor emissão, toneladas e custo identificado como hipotético. |
| Identificadores únicos e dependências em ordem | PASS_LOCAL | O documento tem IDs de formulário/resultados e carrega scripts com `defer`; verificação estrutural incluída na validação R05. |
| Identidade visual e responsividade | PASS_WITH_RESERVATION | CSS contém tokens EcoTrip e breakpoints; capturas reais local, desktop e mobile documentam a interface. Não equivale a auditoria de acessibilidade ou compatibilidade em todos os dispositivos. |
| Acessibilidade | PARCIAL | Há labels, fieldset/legend, nomes e atributos ARIA; não foi executada auditoria WCAG automatizada/completa. |
| Base de rotas | PASS | 15 cidades e 46 rotas simuladas com consulta bidirecional, conforme `js/routes-data.js`. |
| Fatores e cálculos | PASS | `js/config.js` define bicicleta 0, carro 0,12, ônibus 0,08 e caminhão 0,96 kg CO₂/km; o motor calcula emissão, toneladas e preço hipotético. |
| Entradas inválidas | PASS | Motor rejeita distância inválida, transporte desconhecido e origem/destino iguais; suite Node possui casos correspondentes. |
| JavaScript puro sem dependências de runtime/API externa | PASS | HTML carrega scripts locais; a aplicação não requer frameworks nem serviço de mapas para calcular. Node.js é usado nos testes. |
| Documentação exigida pelo prompt P09 | PASS | README inclui uso, arquitetura/carga, fórmulas, fatores, simulações, desenvolvimento com Copilot, prompt real, testes e licença não definida. |
| Evidências visuais reais | PASS_LOCAL | Arquivos desktop, mobile e captura de resultado são screenshots preservados da aplicação local. Eles não demonstram por si só publicação ou comportamento em todos os viewports. |
| Testes funcionais atuais | PASS_LOCAL | `node --test tests/verify.mjs`: 5/5 aprovados nesta execução. |
| Matriz integrada P08 original | HISTÓRICO, NÃO REEXECUTADA | Relatórios R03 registram 17 verificações integradas P08; seus resultados não são reapresentados como execução nova desta revisão. |
| Publicação da versão PWA candidata | NÃO CONFORME / PENDENTE | A verificação remota anterior encontrou a página Pages acessível, porém manifest, Service Worker e ícone retornaram 404. A PWA local não foi incluída nesta entrega documental. |
| Validação contra auditorias R04 | BLOQUEADA | Relatórios completos ChatGPT/Gemini, checklist e checkpoint R04 não foram localizados. O status resumido `READY_WITH_RESERVATIONS` informado pelo solicitante não permite verificar cada reserva. |

## Caso numérico de referência

Para a rota simulada Joinville–Curitiba de 130 km:

- carro: `130 × 0,12 = 15,6 kg CO₂`;
- conversão: `15,6 ÷ 1000 = 0,0156 t CO₂`;
- custo demonstrativo: `0,0156 × R$ 100 = R$ 1,56`.

O preço é hipotético e os fatores/distâncias são educacionais, não certificação ambiental nem cotação.

## Evidências e validação

- Teste Node: 5 aprovados, 0 falhas (`node --test tests/verify.mjs`).
- Preparação allowlist do site, registrada anteriormente: 13 arquivos; `publish/` ficou sem alteração byte a byte.
- Navegador em localhost e GitHub Pages já verificou o cenário Joinville–Curitiba e os valores de emissão/comparação. A evidência visual remota deve ser distinguida das capturas locais.
- Links oficiais do repositório e GitHub Pages foram verificados; capturas referenciadas no README existem no workspace.
- Não foram feitos nesta revisão commit, push, deploy Cloudflare, alterações DNS ou mudanças nos arquivos de aplicação.

## Conclusão e gate

Os requisitos funcionais e documentais que podem ser conferidos contra o projeto e os prompts recuperados estão substancialmente atendidos. Há ressalvas quanto a acessibilidade automatizada, recursos PWA publicados e auditoria independente R04.

**Classificação desta revisão: PARCIALMENTE CONFORME COM RESSALVAS.** A autorização para commit/push permanece pendente; nenhum commit ou push é solicitado ou executado nesta etapa. Não marcar `READY_FOR_DIO` até recuperar e tratar os artefatos R04 e obter a aprovação final do proprietário.
