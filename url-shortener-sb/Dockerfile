# Use Maven + Java 23 to build
FROM eclipse-temurin:23-jdk AS build


WORKDIR /app

COPY pom.xml ./
COPY mvnw ./
COPY .mvn .mvn

# Optional: cache dependencies
RUN chmod +x ./mvnw
RUN ./mvnw dependency:go-offline

# Copy source and build
COPY src ./src
RUN ./mvnw clean package -DskipTests

# Runtime stage with just JRE
FROM eclipse-temurin:23-jre
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
