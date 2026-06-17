package com.travel.util;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.ResultSet;
import java.sql.Statement;

public class CheckPasswords {
    public static void main(String[] args) {
        String url = "jdbc:mysql://localhost:3306/travel_db?useSSL=false&serverTimezone=UTC";
        String user = "root";
        String password = "123456";

        try (Connection conn = DriverManager.getConnection(url, user, password);
             Statement stmt = conn.createStatement();
             ResultSet rs = stmt.executeQuery("SELECT id, username, phone, email, password_hash FROM users")) {

            // 打印表头
            System.out.println("| ID | Username | Phone | Email | Password Hash |");
            System.out.println("|----|---------|-------|-------|---------------|");

            // 打印数据
            while (rs.next()) {
                int id = rs.getInt("id");
                String username = rs.getString("username");
                String phone = rs.getString("phone");
                String email = rs.getString("email");
                String passwordHash = rs.getString("password_hash");

                System.out.printf("| %d | %s | %s | %s | %s |\n",
                        id, username, phone, email, passwordHash);
            }

        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}