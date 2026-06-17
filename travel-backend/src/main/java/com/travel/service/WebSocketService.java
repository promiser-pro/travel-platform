package com.travel.service;

import com.alibaba.fastjson.JSONObject;
import org.springframework.stereotype.Service;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;

import java.io.IOException;
import java.util.concurrent.CopyOnWriteArrayList;

@Service
public class WebSocketService {

    private static final CopyOnWriteArrayList<WebSocketSession> sessions = new CopyOnWriteArrayList<>();

    public void addSession(WebSocketSession session) {
        sessions.add(session);
        System.out.println("新的WebSocket连接: " + session.getId());
    }

    public void removeSession(WebSocketSession session) {
        sessions.remove(session);
        System.out.println("WebSocket连接关闭: " + session.getId());
    }

    public void broadcast(String message) {
        TextMessage textMessage = new TextMessage(message);
        for (WebSocketSession session : sessions) {
            if (session.isOpen()) {
                try {
                    session.sendMessage(textMessage);
                } catch (IOException e) {
                    e.printStackTrace();
                }
            }
        }
    }

    public void broadcastDataChange(String tableName, String action, Object data) {
        JSONObject jsonObject = new JSONObject();
        jsonObject.put("type", "dataChange");
        jsonObject.put("tableName", tableName);
        jsonObject.put("action", action);
        jsonObject.put("data", data);
        broadcast(jsonObject.toJSONString());
    }

    public void broadcastMessage(String type, Object data) {
        JSONObject jsonObject = new JSONObject();
        jsonObject.put("type", type);
        jsonObject.put("data", data);
        broadcast(jsonObject.toJSONString());
    }

    public int getSessionCount() {
        return sessions.size();
    }
}
