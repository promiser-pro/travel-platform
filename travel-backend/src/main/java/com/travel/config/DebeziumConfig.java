package com.travel.config;

import com.travel.service.DbChangeService;
import io.debezium.embedded.EmbeddedEngine;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import javax.annotation.PreDestroy;
import java.util.Properties;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

@Configuration
public class DebeziumConfig implements ApplicationRunner {

    @Value("${spring.datasource.url}")
    private String datasourceUrl;

    @Value("${spring.datasource.username}")
    private String username;

    @Value("${spring.datasource.password}")
    private String password;

    @Autowired
    private DbChangeService dbChangeService;

    private EmbeddedEngine embeddedEngine;
    private ExecutorService executorService;

    @Bean
    public EmbeddedEngine embeddedEngine() {
        Properties props = new Properties();
        props.setProperty("name", "mysql-connector");
        props.setProperty("connector.class", "io.debezium.connector.mysql.MySqlConnector");
        props.setProperty("database.hostname", "localhost");
        props.setProperty("database.port", "3306");
        props.setProperty("database.user", username);
        props.setProperty("database.password", password);
        props.setProperty("connectionTimeZone", "UTC");
        props.setProperty("database.server.id", "184054");
        props.setProperty("database.server.name", "mysql-server-1");
        props.setProperty("topic.prefix", "mysql-server-1");
        props.setProperty("database.include.list", "travel_db");
        props.setProperty("table.include.list", "travel_db.hotel");
        props.setProperty("offset.storage", "org.apache.kafka.connect.storage.MemoryOffsetBackingStore");
        props.setProperty("offset.flush.interval.ms", "60000");
        // 使用文件历史存储
        props.setProperty("schema.history.internal", "io.debezium.storage.file.history.FileSchemaHistory");
        props.setProperty("schema.history.internal.file.filename", "schema-history.dat");
        // 添加时区配置
        props.setProperty("database.url", "jdbc:mysql://localhost:3306/travel_db?useUnicode=true&characterEncoding=utf8&useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true");
        // 开启binlog模式
        props.setProperty("database.history.store.only.captured.tables.ddl", "true");
        props.setProperty("include.schema.changes", "false");
        // 修改Debezium REST API端口，避免与应用程序端口冲突
        props.setProperty("listeners", "http://:8084");

        io.debezium.config.Configuration config = io.debezium.config.Configuration.from(props);

        embeddedEngine = EmbeddedEngine.create()
                .using(config)
                .notifying(dbChangeService::handleDbChange)
                .build();

        return embeddedEngine;
    }

    @Override
    public void run(org.springframework.boot.ApplicationArguments args) throws Exception {
        executorService = Executors.newSingleThreadExecutor();
        executorService.execute(() -> {
            try {
                embeddedEngine.run();
            } catch (Exception e) {
                e.printStackTrace();
            }
        });
    }

    @PreDestroy
    public void stop() {
        if (embeddedEngine != null) {
            embeddedEngine.stop();
        }
        if (executorService != null) {
            executorService.shutdown();
        }
    }
}
