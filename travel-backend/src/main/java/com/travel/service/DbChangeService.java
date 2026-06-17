package com.travel.service;

import org.apache.kafka.connect.data.Struct;
import org.apache.kafka.connect.source.SourceRecord;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
public class DbChangeService {

    private final WebSocketService webSocketService;

    @Autowired
    public DbChangeService(WebSocketService webSocketService) {
        this.webSocketService = webSocketService;
    }

    public void handleDbChange(SourceRecord record) {
        // 处理数据库变更事件
        String topic = record.topic();
        
        // 检查是否是hotel表的变更
        if (topic.contains("hotel")) {
            // 提取变更数据
            Struct valueStruct = (Struct) record.value();
            if (valueStruct != null) {
                // 提取操作类型
                String operation = valueStruct.getString("op");
                
                // 提取变更后的数据
                Struct after = valueStruct.getStruct("after");
                if (after != null) {
                    // 构建变更数据
                    Map<String, Object> changeData = new HashMap<>();
                    changeData.put("id", after.get("id"));
                    changeData.put("name", after.get("name"));
                    changeData.put("type", after.get("type"));
                    changeData.put("address", after.get("address"));
                    changeData.put("region", after.get("region"));
                    changeData.put("description", after.get("description"));
                    changeData.put("images", after.get("images"));
                    changeData.put("facilities", after.get("facilities"));
                    changeData.put("min_price", after.get("min_price"));
                    changeData.put("max_price", after.get("max_price"));
                    changeData.put("rating", after.get("rating"));
                    changeData.put("review_count", after.get("review_count"));
                    changeData.put("created_at", after.get("created_at"));
                    changeData.put("updated_at", after.get("updated_at"));
                    
                    // 广播变更事件到前端
                    webSocketService.broadcastMessage("db_change", changeData);
                }
            }
        }
    }
}
