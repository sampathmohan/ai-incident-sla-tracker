# Stage 1: Build Spring Boot JAR with Maven Wrapper
FROM eclipse-temurin:21-jdk-alpine AS builder
WORKDIR /app

COPY .mvn/ .mvn/
COPY mvnw pom.xml ./
RUN chmod +x mvnw

COPY src/ src/
RUN ./mvnw clean package -DskipTests

# Stage 2: Minimal Runtime Image
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

COPY --from=builder /app/target/*.jar app.jar

EXPOSE 10000
CMD sh -c 'java -Dserver.port=${PORT:-10000} ${SPRING_DATA_MONGODB_URI:+-Dspring.mongodb.uri="$SPRING_DATA_MONGODB_URI"} -jar app.jar'
