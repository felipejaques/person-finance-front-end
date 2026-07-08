# Frontend

This project was generated with [Angular CLI](https://github.com/angular/angular-cli) version 9.1.13.

## Development server

Run `ng serve` for a dev server. Navigate to `http://localhost:4200/`. The app will automatically reload if you change any of the source files.

## Code scaffolding

Run `ng generate component component-name` to generate a new component. You can also use `ng generate directive|pipe|service|class|guard|interface|enum|module`.

## Build

Run `ng build` to build the project. The build artifacts will be stored in the `dist/` directory. Use the `--prod` flag for a production build.

## Running unit tests

Run `ng test` to execute the unit tests via [Karma](https://karma-runner.github.io).

## Running end-to-end tests

Run `ng e2e` to execute the end-to-end tests via [Protractor](http://www.protractortest.org/).

## Docker

O frontend pode ser executado via Docker sem necessidade de instalar Node.js ou Angular CLI localmente.

### Pré-requisitos

- [Docker](https://docs.docker.com/get-docker/) e [Docker Compose](https://docs.docker.com/compose/install/) instalados.

### Subir o container

Na raiz do projeto (`finance-project/`):

```bash
docker compose up -d frontend
```

A aplicação estará disponível em `http://localhost:4200`.

### Build da imagem (sem subir)

```bash
docker compose build frontend
```

### Subir todos os serviços (frontend + banco)

```bash
docker compose up
```

### Parar os containers

```bash
docker compose down
```

### Detalhes técnicos

- O build usa multi-stage: Node.js 12 compila a aplicação e Nginx Alpine serve os arquivos estáticos.
- O roteamento SPA é tratado pelo Nginx — acessar qualquer rota diretamente (ex: `/transactions`) funciona corretamente.
- A porta 4200 do host mapeia para a porta 80 do container Nginx.

## Further help

To get more help on the Angular CLI use `ng help` or go check out the [Angular CLI README](https://github.com/angular/angular-cli/blob/master/README.md).
