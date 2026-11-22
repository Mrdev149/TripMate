# TripMate

A complete trip management system built with Spring Boot that allows users to plan, organize, and share trips with friends and family.

## Features

- **Trip Management**: Create, edit, and delete trips with detailed itineraries
- **User Authentication**: Secure JWT-based authentication and authorization
- **Collaborative Planning**: Share trips and collaborate with other users
- **RESTful API**: Well-documented API endpoints with Swagger/OpenAPI support
- **Database Migrations**: Automated schema management with Flyway
- **Caching**: Redis-based caching for improved performance
- **Docker Support**: Easy deployment with Docker and Docker Compose

## Tech Stack

- **Backend**: Java 25, Spring Boot 4.1.1
- **Database**: MySQL
- **Cache**: Redis
- **Security**: Spring Security with JWT (jjwt)
- **ORM**: Spring Data JPA with Lombok
- **Database Migrations**: Flyway
- **API Documentation**: SpringDoc OpenAPI (Swagger UI)
- **Build Tool**: Maven
- **Containerization**: Docker & Docker Compose

## Prerequisites

- Java Development Kit (JDK) 25 or later
- Maven 3.8+
- MySQL 8.0+
- Redis 7.0+
- Docker & Docker Compose (optional, for containerized deployment)

## Getting Started

### Local Development Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd tripmate
   ```

2. **Configure database**
   Create a MySQL database and update the configuration in `src/main/resources/application.properties`:
   ```properties
   spring.datasource.url=jdbc:mysql://localhost:3306/tripmate
   spring.datasource.username=your_username
   spring.datasource.password=your_password
   ```

3. **Configure Redis**
   ```properties
   spring.data.redis.host=localhost
   spring.data.redis.port=6379
   ```

4. **Build the project**
   ```bash
   ./mvnw clean install
   ```

5. **Run the application**
   ```bash
   ./mvnw spring-boot:run
   ```

The application will start on `http://localhost:8080`.

### Docker Deployment

1. **Start all services**
   ```bash
   docker-compose up -d
   ```

2. **Access the application**
   The API will be available at `http://localhost:8080`.

3. **Stop services**
   ```bash
   docker-compose down
   ```

## API Documentation

Once the application is running, access the interactive API documentation at:

- **Swagger UI**: `http://localhost:8080/swagger-ui.html`
- **OpenAPI JSON**: `http://localhost:8080/v3/api-docs`

## Project Structure

```
tripmate/
├── src/
│   └── main/
│       ├── java/
│       │   └── com/
│       │       └── tripmate/
│       │           └── tripmate/
│       └── resources/
├── target/
├── Dockerfile
├── docker-compose.yml
├── mvnw
├── mvnw.cmd
└── pom.xml
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is open source and available under the MIT License.

## Support

For issues, questions, or feature requests, please open an issue on the GitHub repository.
