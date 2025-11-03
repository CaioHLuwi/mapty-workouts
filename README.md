# Mapty — Map your workouts

![Demo screenshot](demo.png)

## Acesso

Para acessar o projeto acesse a seguinte URL: https://caiohluwi.github.io/mapty-workouts/public/

## Problema

Armazenar informações sobre o treino (localização, distância, duração, cadência/elev. ganho) de forma simples e persistente para que o usuário possa revisar seus treinos posteriormente.

## Solução

Mapty é uma aplicação web leve que permite ao usuário marcar no mapa os locais onde realizou um treino, preencher os dados do treino (distância, duração, cadência ou ganho de elevação) e salvar essas entradas. Os treinos aparecem como marcadores no mapa e também como uma lista na barra lateral. Esse projeto foi realizado durante as aulas do professor Jonas Schmedtmann e adicionado algumas funcionalidades para deixar a aplicação mais completa.

## Stack

- HTML
- CSS
- JavaScript (Vanilla)
- LocalStorage (persistência no browser)
- Leaflet (biblioteca de mapas carregada via CDN)

## Setup steps

1. Abra a pasta do projeto no seu editor (por exemplo, VS Code).
2. Sirva a pasta `public/` com um servidor local estático. Uma maneira rápida é usar `live-server` ou outra extensão similar.
   - Exemplo (se tiver `live-server` instalado): abra a pasta `public/` e execute `live-server`.
3. Aguarde a API/tiles do serviço de mapas carregar (o mapa é carregado via CDN/serviço de tiles). Isso pode demorar alguns instantes dependendo da conexão.
4. Use a aplicação:
   - Clique no mapa para abrir o formulário de novo treino.
   - Preencha os campos: distância (km), duração (min), e o campo específico do tipo (cadência para corrida; ganho de elevação para ciclismo).
   - Selecione o tipo de treino (Running ou Cycling) no select.
   - Clique em salvar/submit — o treino aparecerá como marcador no mapa e será listado na barra lateral.
5. Para resetar (remover todos os treinos persistidos): clique no botão "Reset Workouts" na interface.

## Observações

- Os mapas e tiles são carregados a partir de serviços externos (CDN/tiles). Caso não apareçam, verifique a conexão com a internet e se não há bloqueios de CORS ou extensões do navegador que impeçam o carregamento de scripts/estilos externos.
- Os tipos e verificações de formulário estão implementados em TypeScript no arquivo `src/script.ts`. O bundle resultante (`public/script.js`) é carregado como módulo no HTML.

## Estrutura do projeto (resumida)

- `public/` — versão servida ao browser (HTML, CSS, JS transpilado)
- `src/` — código fonte em TypeScript
- `tsconfig.json` — configuração do TypeScript
