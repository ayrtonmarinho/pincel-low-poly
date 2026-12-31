# Pincel Low Poly

Editor 3D low poly com pincel para Windows: montanhas, planícies voadoras, água que corre, florestas, ruas, prédios, efeitos e elementos criados por você no Studio.

## Instalar

Baixe o `Pincel-Low-Poly-Setup-x.y.z.exe` mais novo em Releases. O instalador não é assinado, então o Windows mostra o aviso do SmartScreen: **Mais informações > Executar assim mesmo**.

O app procura atualização ao abrir e a cada 4 horas. O botão com a versão, no topo, procura na hora.

## Publicar uma versão nova

1. Descreva as mudanças em `NOVIDADES.md`.
2. Suba a `version` no `package.json`.
3. Envie para a `main`. O GitHub Actions monta o instalador e cria o release.

O repositório precisa ser público para o app baixar as atualizações sem senha.

## Tabletop Simulator

**Exportar > Tabletop Simulator** divide o cenário em blocos dentro dos limites do jogo e grava o objeto em `Documentos/My Games/Tabletop Simulator/Saves/Saved Objects/Pincel Low Poly`. No jogo: **Objects > Saved Objects**. Para jogar online: **Upload > Cloud Manager**, seta para cima, e salve o jogo depois.

## Desenvolver

`npm install`, depois `npm start`. `npm run dist` gera o instalador em `dist/`.

## Onde ficam os cenários

Em `Documentos/Pincel Low Poly/<nome>`: prints (vista, de cima e 4 lados), notas e `projeto.json`, que abre em **Exportar > Abrir um projeto salvo**.
