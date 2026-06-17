<template>
  <div>
    <h1>登录</h1>
    <input ref="usernameInput" value="user1">
    <input ref="passwordInput" type="password" value="Admin123!">
    <button onclick="login()">登录</button>
    <p id="message"></p>
  </div>
</template>

<script>
// 全局登录函数
window.login = function() {
  console.log('登录按钮被点击');
  const username = document.querySelector('input[ref="usernameInput"]').value;
  const password = document.querySelector('input[ref="passwordInput"]').value;
  console.log('用户名:', username);
  console.log('密码:', password);
  document.getElementById('message').textContent = '登录中...';
  
  fetch('http://localhost:8082/api/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      username: username,
      password: password
    })
  })
  .then(res => res.json())
  .then(data => {
    console.log('响应数据:', data);
    if (data.success) {
      document.getElementById('message').textContent = '登录成功！';
      alert('登录成功！');
      window.location.href = '/' ;
    } else {
      document.getElementById('message').textContent = '登录失败: ' + data.message;
      alert('登录失败: ' + data.message);
    }
  })
  .catch(err => {
    console.error('错误:', err);
    document.getElementById('message').textContent = '网络错误';
    alert('网络错误');
  });
};
</script>