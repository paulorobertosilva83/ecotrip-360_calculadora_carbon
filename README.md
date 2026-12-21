# EcoTrip 360 - Calculadora de Emissão de CO₂

Interface web educacional para estimar e comparar as emissões de CO₂ de uma viagem a partir de uma origem, um destino e um meio de transporte.

## Índice

- [Objetivo](#objetivo)
- [Problema que resolve](#problema-que-resolve)
- [Funcionalidades](#funcionalidades)
- [Tecnologias](#tecnologias)
- [Como utilizar](#como-utilizar)
- [Como executar localmente](#como-executar-localmente)
- [Arquitetura](#arquitetura)
- [Estrutura dos arquivos](#estrutura-dos-arquivos)
- [Formulas de calculo](#formulas-de-calculo)
- [Fatores de emissao](#fatores-de-emissao)
- [Conversao de kg para toneladas](#conversao-de-kg-para-toneladas)
- [Estimativa do custo de compensacao](#estimativa-do-custo-de-compensacao)
- [Limitacoes dos dados simulados](#limitacoes-dos-dados-simulados)
- [Processo de desenvolvimento com GitHub Copilot](#processo-de-desenvolvimento-com-github-copilot)
- [Prompts utilizados](#prompts-utilizados)
- [Testes realizados](#testes-realizados)
- [Evidencias visuais](#evidencias-visuais)
- [Licenca](#licenca)

## Objetivo

Permitir a consulta de uma distância entre cidades cadastradas, o calculo da emissão estimada de CO₂ e a comparação entre bicicleta, carro, ônibus e caminhão.

Também apresenta uma conversão educacional da emissão em toneladas equivalentes e um custo hipotético de compensação.

## Problema que resolve

A aplicação ajuda o usuário a visualizar, para a mesma distância, a diferença aproximada de emissão entre os quatro meios de transporte disponíveis. Ela não representa uma certificação ambiental nem uma cotação real de mercado.

## Funcionalidades

- Autocomplete das 15 cidades cadastradas.
- Busca de cidades sem distinguir maiúsculas, minúsculas ou acentos.
- Seleção das cidades de origem e destino.
- Uso automático de 46 rotas cadastradas em sentido direto ou inverso.
- Campo de distância manual para pares de cidades sem rota cadastrada.
- Seleção entre bicicleta, carro, ônibus e caminhão.
- Cálculo integrado da viagem.
- Comparação das emissões dos quatro transportes.
- Destaque visual do transporte selecionado.
- Destaque do transporte de menor emissão.
- Conversão da emissão em toneladas de CO₂.
- Estimativa em reais com preço hipotético.
- Mensagens compreensíveis para entradas inválidas.
- Limpeza de resultados anteriores em caso de erro.
- Layout responsivo para desktop, tablet e celular.
- Navegação por labels associados aos campos.

## Tecnologias

- HTML5
- CSS3
- JavaScript puro
- `Intl.NumberFormat` para formatação em português brasileiro
- HTTP estático local para desenvolvimento

O projeto não utiliza frameworks, APIs externas ou dependências pagas.

## Como utilizar

1. Informe a cidade de origem.
2. Informe a cidade de destino.
3. Selecione a distância manual apenas quando não houver rota cadastrada.
4. Selecione um meio de transporte.
5. Clique em **Calcular Emissão**.
6. Consulte:
   - distância da viagem;
   - transporte selecionado;
   - emissão em kg de CO₂;
   - comparação entre os quatro transportes;
   - toneladas equivalentes;
   - custo estimado de compensação.

As cidades devem pertencer à base local. Origem e destino não podem ser iguais.

## Como executar localmente

Como o projeto usa scripts JavaScript estáticos, pode ser servido por um servidor HTTP local.

Com Python disponível:

```bash
cd "G:\Meu Drive\carbon-calculator"
python -m http.server 4173
```

Depois, abra `http://127.0.0.1:4173/index.html`.

Também é possível abrir o `index.html` diretamente em um navegador moderno, desde que os arquivos estejam juntos e o navegador permita a execução dos scripts locais.

## Arquitetura

Os arquivos seguem responsabilidades separadas:

```text
Dados locais -> Motor de cálculos -> Integracao da interface -> Interface HTML
ROUTES_DATA / CONFIG -> EcoTripCalculator -> EcoTripApp / EcoTripUI -> index.html
```

### Ordem de carregamento

Os scripts são carregados nesta ordem pelo `index.html`:

1. `js/routes-data.js`
2. `js/config.js`
3. `js/calculator.js`
4. `js/ui.js`
5. `js/app.js`

Os arquivos devem ser carregados nessa ordem porque `app.js` depende dos objetos globais definidos pelos módulos anteriores.

## Estrutura dos arquivos

```text
carbon-calculator/
├── index.html
├── README.md
├── css/
│   └── style.css
└── js/
    ├── routes-data.js
    ├── config.js
    ├── calculator.js
    ├── ui.js
    └── app.js
```

Arquivos de backup criados em missões anteriores não fazem parte da execução da aplicação.

### Responsabilidade dos módulos

| Arquivo | Responsabilidade |
|---|---|
| `index.html` | Estrutura, formulário, resultados, comparação e créditos |
| `css/style.css` | Estilos responsivos e classes BEM |
| `js/routes-data.js` | 15 cidades e 46 pares de rotas |
| `js/config.js` | Transportes, fatores de emissão e parâmetros de créditos |
| `js/calculator.js` | Motor global `EcoTripCalculator` |
| `js/ui.js` | Interface global `EcoTripUI` |
| `js/app.js` | Inicialização, eventos, validação e integração |

## Fórmulas de cálculo

### Emissão de CO₂

```text
Emissão (kg de CO₂) = distância (km) × fator do transporte (kg CO₂/km)
```

Exemplo real de carro em Joinville → Curitiba:

```text
130 km × 0,12 kg CO₂/km = 15,6 kg de CO₂
```

### Comparação

O motor fornece separadamente os resultados dos quatro transportes e identifica o menor valor:

```text
comparação = {
  bicicleta,
  carro,
  ônibus,
  caminhão,
  menor emissão
}
```

A interface apresenta esses valores prontos sem recalcular emissões.

## Fatores de emissão

Os fatores existentes em `CONFIG.emissions.factorsKgCO2PerKm` são didáticos e simplificados:

| Transporte | Identificador | Fator configurado |
|---|---|---|
| Bicicleta | `bicycle` | `0,00 kg CO₂/km` |
| Carro | `car` | `0,12 kg CO₂/km` |
| Ônibus | `bus` | `0,08 kg CO₂/km` |
| Caminhão | `truck` | `0,96 kg CO₂/km` |

Os valores correspondem ao identificador do transporte conforme configurado no projeto. Não são fatores ambientais certificados e não representam necessariamente emissões por passageiro.

Exemplo para uma distância de 130 km:

| Transporte | Emissão |
|---|---:|
| Bicicleta | 0,0 kg CO₂ |
| Carro | 15,6 kg CO₂ |
| Ônibus | 10,4 kg CO₂ |
| Caminhão | 124,8 kg CO₂ |

## Conversão de kg para toneladas

```text
Toneladas de CO₂ = emissão em kg ÷ 1000
```

O valor `1000` vem de `CONFIG.carbonCredits.kilogramsPerTonne`.

Exemplo:

```text
1000 kg ÷ 1000 = 1 tonelada de CO₂
```

Para uma viagem de carro de 130 km:

```text
15,6 kg ÷ 1000 = 0,0156 toneladas de CO₂
```

Essa conversão é equivalente à unidade; não transforma o resultado em quantidade de créditos certificados.

## Estimativa do custo de compensação

```text
Custo estimado = toneladas de CO₂ × preço hipotético por tonelada
```

A configuração atual define:

- conversão: 1000 kg por tonelada;
- preço hipotético: R$ 100 por tonelada.

Exemplo:

```text
1000 kg × (R$ 100 ÷ 1000 kg) = R$ 100
```

Para a viagem de carro de 130 km:

```text
0,0156 toneladas × R$ 100 = R$ 1,56
```

A interface mantém o preço identificado como **hipotético**. Não representa cotação comercial, certificado ou oferta real.

## Limitações dos dados simulados

- As distâncias são estimativas educacionais simuladas.
- A base contém 15 cidades e 46 rotas cadastradas.
- As rotas podem ser utilizadas nos dois sentidos.
- Os fatores de emissão são simplificados e não possuem certificação ambiental.
- O fator não contempla dados reais por passageiro, eficiência energética, combustível, carga ou condições de uso.
- O custo é hipotético e não representa um mercado ou serviço real.
- O projeto não usa dados geográficos externos.

## Processo de desenvolvimento com GitHub Copilot

O projeto foi desenvolvido em missões sequenciais:

1. Auditoria da estrutura e compatibilidade.
2. Correção pontual do motor de cálculos.
3. Verificação independente do motor.
4. Implementação da interface `ui.js`.
5. Integração da aplicação em `app.js`.
6. Testes integrados e refinamento.
7. Documentação master neste README.

Os arquivos existentes foram preservados e alterações foram tratadas individualmente. Backups foram mantidos quando aplicável.

## Prompts utilizados

Os seguintes tipos de instruções orientaram o desenvolvimento:

- auditar a estrutura existente sem modificar arquivos;
- corrigir somente problemas pontuais do motor;
- verificar independentemente os resultados numéricos;
- implementar exclusivamente `js/ui.js`;
- integrar o formulário exclusivamente em `js/app.js`;
- executar testes integrados em navegador;
- documentar somente funcionalidades reais.

Os prompts completos foram usados durante as respectivas missões P05 a P09.

## Testes realizados

### Motor de cálculos

Na P05-R03 foram executadas 12 verificações independentes:

- 12 PASS;
- 0 FAIL;
- 0 BLOCKED;
- 0 NOT RUN.

Casos principais:

- Joinville → Curitiba: 130 km;
- rota inversa: 130 km;
- carro: 15,6 kg CO₂;
- bicicleta: 0 kg CO₂;
- ônibus: 10,4 kg CO₂;
- caminhão: 124,8 kg CO₂;
- 1000 kg: 1 tonelada;
- custo de 1000 kg: R$ 100;
- origem igual ao destino bloqueada;
- transporte inválido rejeitado.

### Interface

Na P06 foram executadas 10 verificações da interface:

- 10 PASS;
- 0 FAIL.

### Integração

Na P07 foram executadas 11 verificações:

- 11 PASS;
- 0 FAIL.

### Testes integrados P08

Na matriz integrada realizada em navegador local:

- 17 PASS;
- 0 FAIL;
- 0 BLOCKED;
- 0 NOT RUN.

Os testes verificaram inicialização, autocomplete, rotas direta e inversa, distância manual, erros, transporte, cálculo completo, comparação, créditos, limpeza, layout desktop e elementos básicos de acessibilidade.

## Evidências visuais

As verificações visuais P08 foram realizadas em navegador local nas larguras aproximadas:

- desktop: 1440 px;
- tablet: 768 px;
- celular: 390 px.

O projeto não define URLs ou imagens públicas neste README.

Após a publicação em um repositório ou GitHub Pages, insira neste local:

```markdown
![Tela inicial](CAMINHO_DA_IMAGEM)
![Resultado da calculadora](CAMINHO_DA_IMAGEM)
![Comparacao responsiva](CAMINHO_DA_IMAGEM)
```

Substitua `CAMINHO_DA_IMAGEM` pelos caminhos reais das capturas adicionadas ao repositório.

## Licença

Nenhuma licença foi definida no projeto. Até que uma licença seja explicitamente escolhida e adicionada pelo responsável, os termos de uso não estão definidos neste repositório.
