@echo off
set MYSQL_PWD=123456
mysql -u root < "d:\毕业设计\旅游\verify_username_unbind.sql"
echo SQL验证脚本执行完成
pause