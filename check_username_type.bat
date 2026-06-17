@echo off
set MYSQL_PWD=123456
mysql -u root -e "USE travel_db; SELECT id, username, phone, email FROM user;"
echo 查询完成
pause