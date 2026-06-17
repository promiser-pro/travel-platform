import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.Statement;
import java.io.BufferedReader;
import java.io.FileReader;
import java.io.IOException;

public class ExecuteVisitCountSQL {
    public static void main(String[] args) {
        String url = "jdbc:mysql://localhost:3306/travel_db?useUnicode=true&characterEncoding=utf8&useSSL=false&serverTimezone=Asia/Shanghai&allowPublicKeyRetrieval=true";
        String user = "root";
        String password = "123456"; // 从配置文件获取的正确密码
        String sqlFile = "d:\\毕业设计\\旅游\\travel-backend\\src\\main\\resources\\create_visit_count_table.sql";
        
        Connection conn = null;
        Statement stmt = null;
        
        try {
            // 加载驱动
            Class.forName("com.mysql.cj.jdbc.Driver");
            
            // 建立连接
            System.out.println("连接数据库...");
            conn = DriverManager.getConnection(url, user, password);
            stmt = conn.createStatement();
            
            // 读取SQL文件
            System.out.println("读取SQL文件...");
            StringBuilder sqlBuilder = new StringBuilder();
            BufferedReader reader = new BufferedReader(new FileReader(sqlFile));
            String line;
            
            while ((line = reader.readLine()) != null) {
                // 跳过注释和空行
                line = line.trim();
                if (line.isEmpty() || line.startsWith("--")) {
                    continue;
                }
                
                sqlBuilder.append(line);
                
                // 如果遇到分号，执行SQL语句
                if (line.endsWith(";")) {
                    String sql = sqlBuilder.toString();
                    System.out.println("执行SQL: " + sql);
                    stmt.execute(sql);
                    sqlBuilder.setLength(0);
                }
            }
            reader.close();
            
            // 检查表是否创建成功
            System.out.println("\n检查表是否存在...");
            stmt.executeQuery("SHOW TABLES LIKE 'visit_count'");
            if (stmt.getResultSet().next()) {
                System.out.println("✓ visit_count表创建成功！");
            } else {
                System.out.println("✗ visit_count表创建失败！");
            }
            
            // 显示所有表
            System.out.println("\n数据库中的所有表:");
            stmt.executeQuery("SHOW TABLES");
            while (stmt.getResultSet().next()) {
                System.out.println("- " + stmt.getResultSet().getString(1));
            }
            
        } catch (Exception e) {
            e.printStackTrace();
        } finally {
            try {
                if (stmt != null) stmt.close();
                if (conn != null) conn.close();
            } catch (Exception e) {
                e.printStackTrace();
            }
        }
    }
}