@echo off

set mysql_path=C:\Program Files\MySQL\MySQL Server 8.0\bin
set db_host=localhost
set db_port=3306
set db_name=travel_db
set db_user=root
set db_password=123456

cd "%~dp0"

"%mysql_path%\mysql.exe" -h %db_host% -P %db_port% -u %db_user% -p%db_password% %db_name% < src\main\resources\init-login.sql

echo SQL execution completed!
pause