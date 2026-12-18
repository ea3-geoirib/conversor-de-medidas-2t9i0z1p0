# Conversor de Medidas

Conversor de medidas agrárias do interior paulista (alqueire paulista, tarefas, celamim etc.) e de coordenadas geográficas (DMS e decimal). **Aplicativo 100% local e estático**: sem servidor, sem banco de dados, sem nuvem, sem IA — tudo roda no seu navegador, na sua máquina.

## Como usar no seu computador (pasta local)

A pasta `dist/` gerada pelo build **é o app completo**. Para gerá-la:

1. Instale o [Node.js](https://nodejs.org) (versão 18 ou superior).
2. Baixe/copie o código deste projeto para uma pasta no seu HD.
3. No terminal, dentro dessa pasta:

   ```bash
   npm install
   npm run build
   ```

4. Ao final, a pasta `dist/` contém um único arquivo `index.html` autocontido (HTML, CSS e JavaScript embutidos), além das imagens do app.
5. **Copie a pasta `dist/` para onde quiser** (HD externo, pendrive, outra máquina) e dê **duplo clique em `index.html`** — o app abre no navegador padrão e funciona inteiramente offline.

Não precisa de servidor, instalação ou configuração: o `index.html` é um arquivo comum que o navegador abre direto do disco.

> Dica: se quiser, renomeie o `index.html` (por exemplo, para `Conversor de Medidas.html`) — a renomeação não afeta o funcionamento.

## Desenvolvimento e hospedagem

Para desenvolvimento local:

```bash
npm install
npm run dev
```

O app é servido em `http://localhost:8080`. Para pré-visualizar o build de produção localmente:

```bash
npm run preview
```

O mesmo build de produção (`dist/`) também pode ser hospedado em qualquer servidor estático ou serviço de hospedagem — os caminhos são relativos, então funciona em qualquer rota. O comportamento é o mesmo abrindo por arquivo local ou pela web.

## O que existe dentro do app

- **Conversor de áreas**: alqueire paulista (24.200 m²), tarefas (756,25 m² e 1.089 m²), celamim, m², a, ha, km². Aceita digitação livre determinística (frações como `3 1/2`, expressões como `3 alq e meio`, dimensões como `10×20 m`).
- **Conversor de coordenadas**: DMS ↔ decimal, com regras de hemisfério S/W.
- **Temas claro/escuro** e botões "Zerar tudo".

## Privacidade

Nenhum dado sai do seu computador: não há telemetria, cookies de rastreio nem armazenamento em nuvem. A única informação salva no navegador é a preferência de tema (claro/escuro), via `localStorage` do próprio navegador.
