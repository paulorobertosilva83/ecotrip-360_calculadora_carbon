# EcoTrip 360 — Calculadora de emissão de CO₂

Aplicação web educacional para estimar e comparar as emissões de CO₂ de viagens rodoviárias entre cidades brasileiras.

## Acesso

- **GitHub Pages:** [abrir a calculadora](https://paulorobertosilva83.github.io/ecotrip-360_calculadora_carbon/)
- **Repositório:** [paulorobertosilva83/ecotrip-360_calculadora_carbon](https://github.com/paulorobertosilva83/ecotrip-360_calculadora_carbon)

Na verificação remota documentada em 21/12/2026, a página publicada respondeu normalmente, mas o manifest, o Service Worker e os ícones PWA ainda retornavam HTTP 404. Portanto, os recursos PWA existentes no código local são um **candidato não publicado**; este README não declara a PWA ativa em produção.

## Objetivo

Permitir que qualquer pessoa consulte uma rota cadastrada ou informe uma distância manual, calcule uma estimativa de emissão e compare quatro meios de transporte. A aplicação é demonstrativa: seus resultados não constituem inventário oficial de carbono, certificação ambiental ou cotação comercial.

## Funcionalidades

- Sugestões de cidades e busca sem distinção de maiúsculas, minúsculas ou acentos.
- Base local de 15 cidades e 46 rotas rodoviárias simuladas, consultáveis nos dois sentidos.
- Entrada manual de distância quando não existe uma rota cadastrada.
- Cálculo para bicicleta, carro, ônibus e caminhão.
- Comparação visual e em tabela para a mesma distância, com destaque do transporte escolhido e da menor emissão.
- Conversão do resultado para toneladas equivalentes de CO₂.
- Estimativa hipotética de custo de compensação em reais.
- Validação de entradas e mensagens de erro.
- Interface responsiva e sem dependências de execução externas.

## Como utilizar

1. Abra a [calculadora publicada](https://paulorobertosilva83.github.io/ecotrip-360_calculadora_carbon/).
2. Informe a origem e o destino entre as cidades sugeridas.
3. Use a distância preenchida pela rota cadastrada. Se o par não estiver na base, marque **Quero inserir a distância manualmente** e informe um valor maior que zero.
4. Selecione bicicleta, carro, ônibus ou caminhão.
5. Pressione **Calcular Emissão** para ver a emissão, a comparação dos transportes, a quantidade equivalente em toneladas e o custo hipotético.

Origem e destino devem ser diferentes. Uma distância manual não substitui uma rota já cadastrada.

## Exemplo de cálculo

Para Joinville → Curitiba, a distância simulada cadastrada é 130 km. Selecionando carro:

| Transporte | Emissão estimada para 130 km |
|---|---:|
| Bicicleta | 0 kg de CO₂ |
| Carro | 15,6 kg de CO₂ |
| Ônibus | 10,4 kg de CO₂ |
| Caminhão | 124,8 kg de CO₂ |

O cálculo do carro é `130 km × 0,12 kg CO₂/km = 15,6 kg CO₂`. A conversão resulta em `15,6 ÷ 1000 = 0,0156 t CO₂`; ao preço estritamente hipotético de R$ 100/t, o resultado é `0,0156 × R$ 100 = R$ 1,56`.

## Fórmulas e fatores configurados

As fórmulas implementadas no motor são:

```text
Emissão (kg CO₂) = distância (km) × fator do transporte (kg CO₂/km)
Toneladas equivalentes (t CO₂) = emissão (kg CO₂) ÷ 1000
Custo estimado (R$) = toneladas equivalentes × R$ 100 por tonelada
```

| Meio de transporte | Fator didático configurado |
|---|---:|
| Bicicleta | 0,00 kg CO₂/km |
| Carro | 0,12 kg CO₂/km |
| Ônibus | 0,08 kg CO₂/km |
| Caminhão | 0,96 kg CO₂/km |

Os fatores estão em `js/config.js`. A conversão usa 1.000 kg por tonelada; o preço de R$ 100 por tonelada também é uma configuração didática.

## Limitações dos dados simulados

- As distâncias das 46 rotas são estimativas educacionais locais, não distâncias viárias verificadas em tempo real.
- Os fatores são simplificados e não informam metodologia ou fonte de inventário certificada. Não modelam ocupação, combustível, eficiência, carga, relevo, trânsito ou condições da viagem.
- O fator da bicicleta foi configurado como zero para esta comparação educativa; isso não é uma avaliação completa de impactos do ciclo de vida.
- A estimativa de custo não é cotação, oferta de crédito ou prova de compensação de carbono.
- O projeto usa uma base pequena e fixa; não consulta mapas, APIs ou serviços ambientais externos.

Use os resultados apenas para fins didáticos e comparação aproximada.

## Construção do projeto

A ordem abaixo é a sequência registrada nas solicitações de construção do projeto; ela é diferente da ordem em que o navegador carrega os scripts:

1. `index.html` — estrutura semântica da calculadora.
2. `css/style.css` — identidade visual e layout responsivo.
3. `index.html` e `css/style.css` — correção dos ícones dos transportes.
4. `js/routes-data.js` — cidades e rotas locais.
5. `js/config.js` — fatores e parâmetros.
6. `js/calculator.js` — motor de cálculo.
7. `js/ui.js` — apresentação dos resultados e comparação.
8. `js/app.js` — integração do formulário, eventos e validação.
9. P08 — testes integrados, verificações visuais e refinamento.
10. P09 — documentação master do projeto.

### Ordem de carregamento no navegador

O `index.html` carrega os scripts com `defer`, respeitando as dependências nesta ordem:

1. `js/routes-data.js`
2. `js/config.js`
3. `js/calculator.js`
4. `js/ui.js`
5. `js/app.js`

Os arquivos PWA, incluindo manifest, Service Worker e ícones, foram acrescentados ao candidato local posteriormente. A existência desses arquivos no repositório não significa que tenham sido publicados nos domínios de produção.

## Exemplo de prompt utilizado

Trecho do prompt inicial efetivamente utilizado para a criação da estrutura HTML:

> “Construir a estrutura de uma calculadora de emissão de CO₂ para viagens.”

As solicitações de desenvolvimento também delimitaram arquivos, requisitos técnicos e restrições por etapa, como criar somente o arquivo definido e não realizar deploy.

## Tecnologias e participação do GitHub Copilot

- HTML5 semântico, CSS3 e JavaScript puro.
- `Intl.NumberFormat` para apresentação localizada de números.
- Testes automatizados com o executor nativo `node:test`; Node.js é necessário para testes, não para executar a calculadora no navegador.
- GitHub Copilot foi utilizado como assistente de desenvolvimento em etapas delimitadas: análise dos arquivos existentes, implementação, integração, testes e documentação. As instruções do projeto definiram o escopo e as restrições; testes e resultados devem ser conferidos antes de qualquer publicação.

## Captura de tela

A imagem abaixo é uma captura real da calculadora em navegador local, com o exemplo Joinville–Curitiba de 130 km e o resultado de carro. Ela documenta o candidato local observado na captura; não é evidência de que essa mesma versão esteja publicada.

![Captura local da calculadora EcoTrip 360: Joinville a Curitiba, 130 km, carro, 15,6 kg de CO₂, comparação dos quatro transportes e estimativa hipotética de R$ 1,56](assets/screenshots/calculadora-joinville-curitiba.png)

As capturas responsivas abaixo também foram realizadas na aplicação local; elas documentam a apresentação em celular e desktop, não são uma promessa de disponibilidade da PWA em produção.

![Captura real da calculadora EcoTrip 360 em viewport móvel, com resultado Joinville–Curitiba](assets/screenshots/calculadora-mobile-joinville-curitiba.png)

![Captura real da calculadora EcoTrip 360 em viewport desktop, com resultado Joinville–Curitiba](assets/screenshots/calculadora-desktop-joinville-curitiba.png)

## Executar localmente

Com Python instalado, inicie um servidor HTTP estático na raiz do repositório:

```powershell
python -m http.server 4173
```

Abra `http://127.0.0.1:4173/`. Para executar os testes do motor:

```powershell
node --test tests/verify.mjs
```

Para verificar a lista permitida de arquivos do candidato de publicação:

```powershell
node tools/prepare-site.mjs
```

O script de preparação publica somente os caminhos explicitamente listados em `tools/prepare-site.mjs`; a captura documental deste README não faz parte dessa lista.

## Licença

Este repositório não declara uma licença de software. A ausência de licença não concede permissões adicionais de uso ou redistribuição.
