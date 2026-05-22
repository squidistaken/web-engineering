# Project Report

## Technology Stack

### Backend: Python using FastAPI

We chose FastAPI primarily due to the team's familiarity with Python and its frameworks. We did not choose Flask or Django, as they are slower compared to FastAPI, given the context of the assignment's scope. We knew that speed was a major constraint for our project, so we were more favourable towards this framework. Among those reasons, we also went with FastAPI due its automatic generation of Swagger UI API documentation, which when paired with our specs, allowed for easily building our API design based on our own specifications.

Although this framework is effective for our project, if we were to scale to larger scope, FastAPI would prove limited, though this is moreso due to Python itself. While FastAPI itself is fast, Python's Global Interpreter Lock limits our performance from the CPU-bound operations. If the project were to scale to a larger scope or build a project that is extremely demanding to the CPU, we would be limited greatly. Regardless, for this specific project and small scope, FastAPI is an effective implementation.

### Frontend: TypeScript using NextJS (React)

The choice for a frontend framework was the equivalent of playing [darts](https://en.wikipedia.org/wiki/Darts). The below image attached describes our thought procedure.

![](https://preview.redd.it/choosing-frameworks-tools-v0-lci2wtb4lsxf1.jpeg?width=640&crop=smart&auto=webp&s=49d1edbfa1e7cb3ad27a81e9021889a639aadcfa)

<sub> Source: https://www.reddit.com/r/react/comments/1oi1oe3/choosing_frameworkstools/ </sub>

Regardless, NextJS allowed us, post-app creation, to have an enjoyable developer experience with features such as hot module replacement and fast refreshing. This enabled to us work fast and iteratively to create a quick web applicaiton mockup. In addition, the use of TypeScript over JavaScript let us improve code quality and maintaibility. Finally, as NextJS is a framework of React, we had the option to add a lot of React components natively.

Although deployment at a larger scope is not an issue with NextJS, build times are signficantly slower the larger the application, which did create some annoyances during deployment. Additionally, as opposed to native React, NextJS adds some complexity that required us to review the documentation more actively. Regardless, these cons served as a good learning opportunity for us in the diverse world of frontend frameworks.

### Database: SQLite

Although the database design is not graded in this assingment, we did put some considerable thought on our stack. We chose SQLite due its simplicity and ease of use, especially in consideration with our project scope. We only have two tables for mutations, and our database size is considerably small, so something akin to MySQL or PostgresQL would be overkill. Some additioanl reasons: 
* SQLite is self-contained and serverless, so resource allocation (for our VM) is not necessarily an issue;
* The database is stored in a single file, making it easy to deploy and manage;
* No separate database server process is required;
* SQLite is cross-platform.

That being said, the moment we scale anywhere outside of our scope, our database becomes limited in performance and security practices. SQLite lacks built-in user authentication and permission systems found in traditional database servers, meaning if we were to keep using this stack, we would have to write additional checks in FastAPI. Additionally, due to the local and file-based approach of SQlite, it is unsuitable for high-traffic applications (such as "real" web transactions), backups are problematic, and migrations to other database systems (when it eventually becomes necessary) will grow more difficult the larger the application grows.

Regardless, SQLite was our ideal choice to speed up development for the backend implementations and avoid the overhead expected from additional database systems. 

Overall, with our chosen stack, we faced a convenient developer experience with automatic documentation and type safety. This enabled us to rapidly develop from hot reloading and our interactive toolset. In our project scope, we had good performance given our expected workload. Deployment was straightforward, and enough is separated between frontend and backend.

## Requirements Fulfillment

### REQ1: RESTful API Design

Our API follows the RESTful design principles:

* **Resource-oriented URLs**: Clear endpoint structure.
* **HTTP Methods**: Proper use of `GET`, `POST`, `PATCH`, and `DELETE` methods
* **Status Codes**: HTTP status codes (`200`, `201`, `204`, `400`, `404`, `500`).
* **Stateless Operations**: Each request contains all necessary information.
* **HATEOAS Principles**: Although not implemented, the API structure does enable support for hypermedia controls.

### REQ2: JSON and CSV Representations

The API supports both JSON and CSV formats:
* **Format Parameter:** All `GET` endpoints accept a `format` query parameter that can be `json` or `csv`. In our backend, we specify this as an enum for handling.
* **Content-Type:** The API responds with appropriate Content-Type headers (`application/json`, `text/csv`).
* **Schema Support**: Both formats are properly documented in the OpenAPI specification.
* **Response Handling**: Our backend uses response model classes with methods like `json_response()` and `csv_response()` to handle format conversion.

### REQ3: API Documentation

The API provides comprehensive documentation:
* **OpenAPI Specification**: A complete `openapi.yml` file that documented all endpoints, parameters, request/response schemas, and examples, for the first deliverable.
* **Interactive Documentation**: FastAPI automatically generates Swagger UI and ReDoc interfaces that are accessible at `/docs` and `/redoc`.
* **Endpoint Documentation**: Each endpoint includes:
   * Summary and detailed description;
   * Parameter documentation with types and constraints;
   * Request/response examples;
   * Status codes and error handling.
* **Schema Documentation**: All data models are thoroughly documented with field descriptions, types, and validation rules.

### REQ4: API Implementation

The API is implemented with:
* **Database Integration**: SQLite database with proper connection management using FastAPI's lifespan events.
* **CRUD Operations**: Create, Read, Update, Delete functionality exists.
* **Error Handling**: Comprehensive error handling with appropriate HTTP status codes and error messages.
* **Data Validation**: Input validation using Pydantic models and FastAPI's dependency injection.
* **Pagination**: Support for pagination with `limit` and `offset` parameters.

### REQ5: Frontend Implementation

The frontend is implemented:
* **API Client**: A well-designed `apiFetch` function that handles:
   * URL construction with proper API base path;
   * Query parameter handling;
   * Response validation and error handling;
   * `Content-Type` checking.
* **Pages**: Multiple pages that consume different API endpoints.
* **Data Display**: Proper rendering of transaction data with merchant information.
* **Navigation**: Link-based navigation between different views and transaction details.

### REQ6: Docker Deployment

The project includes a Docker setup: for deployment.

* **docker-compose.yml**: Defines both backend and frontend services:
   * Build contexts and Dockerfiles;
   * Port mappings;
   * Volume mounts for development;
   * Environment variables;
   * Development-specific configurations.
* **Backend Dockerfile.**
* **Frontend Dockerfile.**
* **Development Features**: Includes watch modes and hot reloading for the development workflow.

### REQ7: Documentation

The project provides documentation:

* **Code Documentation**: Python docstrings and TypeScript comments in the codebase.
* **API Documentation**: OpenAPI specification and interactive documentation.
* **Project Documentation**: README files in both backend and frontend directories, for local development.
* **Technical Documentation**: Schema definitions, endpoint descriptions, and usage examples.

## API Maturity and Potential Issues

### API Maturity

* **Completeness**: All required endpoints are implemented with full CRUD operations and specialised business logic endpoints
* **Consistency**: There are uniform naming conventions, parameter handling, and response formats across all endpoints.
* **Robustness**: There is proper error handling, input validation, and database connection management.
* **Documentation**: API is documented extensively, and the generated SwaggerUI allows for interactive exploration for end-users.
* **Extensibility**: The codebase is set up to accomodate for new features and endpoints.

### Potential Issues

* **Performance:** The specialised endpoints (`/extremes/`, `/totals/`, `/averages/`) can benefit from database-level optimisations and/or caching. As the database grows, the SQLite database can become a bottleneck for complex analytical queries.
* **Pagination:** The current pagination implementation can be enhanced with cursor-based pagination for very large datasets.
* **Rate Limiting**: There is no rate limiting implemented, which is problematic in production environments. Additional middleware is necessary.
* **Authentication:** The API lacks authentication and authorisation mechanisms, which raise issues for production. Additional security infrastructure is required.
* **Error Recovery:** Some error handling could be more granular to provide more specific error messages. Our current implementation can expose internal details.
* **Database Scalability:** Concurrent write operations can become problematic with our current implementation with SQLite.
* **Concurrency**: The combination of FastAPI's async nature with SQLite's file locking leads to performance issues under heavy load. As a workaround for fresh deployments, we introduced batch processing for the dataset and database loading, though this is not a perfect solution for performance.
* **Monitoring**: There are limited built-in monitoring capabilities for the application and database layers.

## Work Distribution

Our workload was divided 33-33-33 (Where that remaining 1% went, it is forever a mystery.).
* **Rob** contributed towards the backend (specifically, CRUD operations), took the initiative in deployment, and worked on the frontend.
* **Marcus** primarily mainted a majority of the backend (design, documentation, and the operations for the specialised endpoints), and assisted with the deployment of the web application.
* **Phillip** contributed towards the backend (specifically, CRUD operations) and on the frontend.

## Generative AI Policy

The generative AI policy is written in the project [README](/README.md).

### Prompts
* "Our project tackles a transaction database. What would be good for a backend, frontend, and database, and why? Please cite documentation and/or reputable sources."
* "Please provide a technical comparison between FastAPI vs Django for RESTful APIs, and NextJS vs React for frontend development."
* "What are the technical considerations when choosing between SQLite, PostgreSQL, and MySQL for a small-scale transaction database?"
* "What are the industry standards for API documentation? Reference OpenAPI specification and relevant documentation practices."
* "Where can I find FastAPI and NextJS examples for project structure? Provide links to the resources."
* "Can you please explain how we could perform this task in FastAPI/NextJS: _____. Please focus on the conceptual approach and design without providing complete code. We are only using this for comparison in our implementation."
* "Can you provide a barebones skeleton structure for the following: _____."

### Reflection on Usage

From our experience, generative AI was useful in guiding our development process. The effort required to craft effective prompts was substantial, as we needed to ensure clarity and specificity to generate useful outputs. While some of the challenges we faced could have been addressed by consulting forums or official documentation, the use of generative AI provided a more interactive and immediate source of guidance. However, we encountered some instances of hallucination, where the AI generated incorrect, misleading, and/or outdated information despite our detailed specifications. These inaccuracies required us to make additional verifications and cross-reference online, which did slow down our progress. Despite these challenges, the overall experience was positive for the beginning stages of our project. It helped us explore different technologies, understand complex concepts, and make informed decisions about our tech stack.
