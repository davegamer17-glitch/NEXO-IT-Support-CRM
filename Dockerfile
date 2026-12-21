FROM node:24-bookworm-slim AS ui
WORKDIR /ui
COPY web/ .
RUN npm ci && npx tsc && npx esbuild main.tsx --bundle --minify --outfile=app.js
FROM maven:3.9-eclipse-temurin-21 AS java
WORKDIR /project
COPY pom.xml .
COPY src src
COPY --from=ui /ui/index.html /ui/app.js /ui/style.css /ui/diagnostico.html /ui/security.html /ui/windows.html /ui/noc.html src/main/resources/static/
RUN mvn -B package
FROM eclipse-temurin:21-jre
COPY --from=java /project/target/nexo-4.0.jar /app.jar
ENTRYPOINT ["java","-jar","/app.jar"]
