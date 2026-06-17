@echo off
set MYSQL_PWD=123456
mysql -u root < "d:\毕业设计\旅游\check_username_binding.sql"
echo 查询完成
pause