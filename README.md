# Microservicios Festivos Colombia

Proyecto academico desarrollado para la asignatura de Software Empresarial. La solucion esta basada en microservicios y permite consultar festivos en Colombia y organizar una API de calendario separada por capas.

## Tecnologias utilizadas

- Node.js
- Express
- MongoDB
- Java 17
- Spring Boot
- PostgreSQL
- Maven

## Estructura del proyecto

El repositorio esta dividido en dos microservicios principales:

### 1. API Festivos

Microservicio desarrollado con Express y MongoDB.

Su funcion es:

- validar si una fecha es festiva
- obtener la lista de festivos de un ano
- calcular festivos fijos, trasladados al lunes y dependientes de Pascua

Ubicacion:
`api-festivos-express`

Endpoints principales:

- `GET /api/festivos/verificar/{anio}/{mes}/{dia}`
- `GET /api/festivos/obtener/{anio}`
- `GET /health`

Puerto por defecto:
`8080`

### 2. API Calendario

Microservicio planteado con Spring Boot y PostgreSQL.

Su objetivo es:

- consumir la API de festivos
- generar el calendario completo de un ano
- organizar la solucion por modulos con arquitectura por capas tipo cebolla

Modulos definidos:

- `dominio`
- `core`
- `aplicacion`
- `infraestructura`
- `presentacion`

Ubicacion:
`api-calendario-springboot`

Endpoints documentados:

- `GET /api/calendario/festivos/{anio}`
- `POST /api/calendario/generar/{anio}`
- `GET /api/calendario/{anio}`
- `GET /api/calendario/listar/{anio}`

Puerto por defecto:
`8081`

## Requisitos

Antes de ejecutar el proyecto debes tener instalado:

- Java 17
- Maven 3.9 o superior
- Node.js 18 o superior
- MongoDB
- PostgreSQL

## Ejecucion del proyecto

### API Festivos

```bash
cd api-festivos-express
npm install
npm start
```

Disponible en:
`http://localhost:8080`

### API Calendario

```bash
cd api-calendario-springboot
mvn clean package
cd presentacion
mvn spring-boot:run
```

Disponible en:
`http://localhost:8081`

## Funcionalidad principal

Este proyecto trabaja con los festivos oficiales de Colombia, teniendo en cuenta reglas como:

- festivos de fecha fija
- festivos trasladados al siguiente lunes
- festivos calculados con base en la fecha de Pascua

La propuesta separa responsabilidades en microservicios para facilitar organizacion, mantenimiento y escalabilidad.

## Estado actual del repositorio

- La API de festivos en Express se encuentra implementada.
- La API de calendario en Spring Boot esta definida como proyecto Maven multi-modulo.
- En este repositorio, la estructura del servicio de calendario esta creada, pero su implementacion Java no aparece completa.

## Autores


Santiago Suarez Ramirez
Kelly Garcia Lopez
Juan Pablo Gutiérrez Arango
Viviana Maria Moreno Valencia
Edison Alvarez Vasquez


Repositorio academico para la asignatura de Software Empresarial.
