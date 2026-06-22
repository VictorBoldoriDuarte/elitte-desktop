# Elitte Certificados

Sistema de geração de certificados (Brigada de Incêndio) da Elitte Extintores.
Construído em Electron + Vite + React + TypeScript.

## Persistência local (SQLite)

Além do fluxo de geração de certificados (que continua salvando o PDF onde o
usuário escolher), o sistema mantém um histórico permanente em SQLite:
alunos (por CPF), empresas, cursos realizados e certificados gerados. Essa
camada roda exclusivamente no processo principal do Electron (`electron/database.js`,
usando `better-sqlite3`) e é exposta ao renderer via IPC (`window.electronAPI.db`).

### Onde o banco fica salvo

- Se a variável de ambiente `APP_DATA_DIR` estiver definida, o banco fica em
  `APP_DATA_DIR/elitte_certificados.db`.
- Caso contrário, fica em `./data/elitte_certificados.db` (relativo à pasta do
  projeto/instalação) — conveniente para testes locais hoje.

A pasta é criada automaticamente se não existir.

### Preparação para app instalável

O Electron hoje é usado para desenvolvimento/avaliação. O sistema já está
preparado para se tornar um aplicativo instalável: quando isso acontecer,
basta definir `APP_DATA_DIR` (por exemplo, para `app.getPath('userData')`)
para que o banco passe a viver na pasta de dados do usuário, sem precisar
alterar `electron/database.js`.

### Backup / restauração

A tela "Empresas" possui um bloco simples de backup: exportar uma cópia do
arquivo `.db` e restaurar a partir de um arquivo salvo anteriormente
(`window.electronAPI.db.backup()` / `.restore()`).

## Scripts

- `npm run electron:dev` — inicia o Vite + Electron em modo desenvolvimento.
- `npm run build` — build de produção do front-end.
- `npm run electron:build` — gera o instalador Windows (electron-builder).
