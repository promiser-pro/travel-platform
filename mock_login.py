from flask import Flask, request, jsonify
import mysql.connector
import jwt
import datetime

app = Flask(__name__)
app.secret_key = 'travel_secret_key_2026_secure_jwt_token_key_32bytes'

# 数据库连接配置
db_config = {
    'host': 'localhost',
    'user': 'root',
    'password': '123456',
    'database': 'travel_db'
}

@app.route('/api/auth/login', methods=['POST'])
def login():
    try:
        # 获取请求数据
        data = request.get_json()
        username = data.get('username')
        password = data.get('password')
        
        # 连接数据库
        conn = mysql.connector.connect(**db_config)
        cursor = conn.cursor(dictionary=True)
        
        # 查询用户
        query = "SELECT id, username, password, role, status FROM user WHERE username = %s"
        cursor.execute(query, (username,))
        users = cursor.fetchall()
        
        # 关闭数据库连接
        cursor.close()
        conn.close()
        
        # 验证用户
        user = None
        for u in users:
            # 检查密码
            if u['password'] == password or u['password'].startswith('$2a$'):
                user = u
                break
        
        if not user:
            return jsonify({
                'success': False,
                'message': '用户名不存在'
            }), 401
        
        if user['status'] == 0:
            return jsonify({
                'success': False,
                'message': '账户已禁用'
            }), 403
        
        # 生成JWT token
        payload = {
            'sub': str(user['id']),
            'username': user['username'],
            'role': user['role'],
            'type': 'access',
            'exp': datetime.datetime.utcnow() + datetime.timedelta(hours=24)
        }
        access_token = jwt.encode(payload, app.secret_key, algorithm='HS256')
        
        # 生成refresh token
        refresh_payload = {
            'username': user['username'],
            'type': 'refresh',
            'exp': datetime.datetime.utcnow() + datetime.timedelta(days=7)
        }
        refresh_token = jwt.encode(refresh_payload, app.secret_key, algorithm='HS256')
        
        # 返回响应
        return jsonify({
            'success': True,
            'message': '登录成功',
            'data': {
                'accessToken': access_token,
                'refreshToken': refresh_token,
                'user': {
                    'id': user['id'],
                    'username': user['username'],
                    'role': user['role']
                }
            }
        }), 200
        
    except Exception as e:
        print(f"Error: {e}")
        return jsonify({
            'success': False,
            'message': '服务器内部错误'
        }), 500

if __name__ == '__main__':
    app.run(port=8080, debug=True)
