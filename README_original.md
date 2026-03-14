# Microservicios Festivos Colombia

Proyecto desarrollado para la Evaluación 1 del curso Software Empresarial.

Arquitectura basada en microservicios usando Docker.

Tecnologías utilizadas:

- NodeJS + Express
- MongoDB
- Java Spring Boot
- PostgreSQL
- Docker
- REST API

Microservicios implementados:

1. API Festivos
Tecnología: ExpressJS + MongoDB

Permite validar si una fecha es festiva.

Endpoint principal:

GET /api/festivos/verificar/{año}/{mes}/{dia}

Ejemplo:

GET http://localhost:3000/api/festivos/verificar/2023/6/12

Respuesta:

{
 "valido": true,
 "fecha": "2023-06-12",
 "festivo": true,
 "nombre": "Corpus Christi"
}


2. API Calendario
Tecnología: Spring Boot + PostgreSQL

Consume la API de festivos para generar el calendario completo de un año.

Endpoints:

POST /api/calendario/generar/{año}

Genera el calendario completo y lo almacena en la base de datos.

GET /api/calendario/{año}

Retorna todos los días del año clasificados como:

- Día laboral
- Fin de semana
- Día festivo


## Ejecución

Levantar todo el sistema:

docker compose up -d --build


Servicios:

API Festivos
http://localhost:3000

API Calendario
http://localhost:8080

MongoDB
27017

PostgreSQL
5432
