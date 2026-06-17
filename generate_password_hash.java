import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

public class generate_password_hash {
    public static void main(String[] args) {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        String password = "Admin123!";
        String hashedPassword = encoder.encode(password);
        System.out.println("密码: " + password);
        System.out.println("哈希值: " + hashedPassword);
    }
}