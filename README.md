# Mapa do Poder

Painel apartidário que ajuda qualquer cidadão a entender e acompanhar a política brasileira, do panorama geral à ficha 360 de cada político e partido.

Versão atual: v0.31, de 31/12/2026.

## O que há aqui

- `docs/index.html`: o painel inteiro em um arquivo só, com estilos, fontes e dados embutidos (cerca de 11 MB). É a pasta a publicar.
- `testes/painel.test.js`: abre o site em celular e computador, nos temas claro e escuro, clica nas telas e procura erros.

## Ver no computador

```
python3 -m http.server 8000 --directory docs
```

Depois, abra http://localhost:8000.

## Testar

```
npm install
npx playwright install chromium
npm test
```

O teste confere números do retrato de 31/12/2026 (pastas e ministros). Atualize-os quando os dados mudarem.

## Publicar

O GitHub Pages publica a pasta `docs` da branch `main`. Cada envio para `main` atualiza o site em alguns minutos: https://gabsleme1988.github.io/mapa-do-poder/

## Dados

Os dados estão dentro do arquivo, e a página não consulta nenhum serviço ao abrir. As fontes, as datas e o que ainda falta estão na seção "Fontes e limites" do próprio painel.
