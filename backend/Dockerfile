FROM maven:3.9-eclipse-temurin-21 AS build

WORKDIR /app

COPY pom.xml .

RUN mvn -B dependency:go-offline

COPY src ./src

RUN mvn clean package -DskipTests


FROM eclipse-temurin:21-jre

WORKDIR /app

RUN groupadd --system app && useradd --system --uid 10001 --gid app app \
    && mkdir -p /app/uploads/documents \
    && chown -R 10001:10001 /app

COPY --from=build --chown=10001:10001 /app/target/tripmate-*.jar app.jar

USER 10001:10001

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]
