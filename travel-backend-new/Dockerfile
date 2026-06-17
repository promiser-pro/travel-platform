# 使用 JDK 17 精简版
FROM eclipse-temurin:17-jdk-alpine

# 设置时区（可选）
ENV TZ=Asia/Shanghai
RUN ln -snf /usr/share/zoneinfo/$TZ /etc/localtime && echo $TZ > /etc/timezone

WORKDIR /app

# 复制 jar 包（确保 target 目录下有且只有一个 jar）
COPY target/*.jar app.jar

# 暴露端口（与 application.yml 中一致）
EXPOSE 8080

# 启动命令，通过环境变量覆盖数据库配置
ENTRYPOINT ["java", "-jar", "app.jar"]