@echo off

:: 设置MAVEN_HOME环境变量
setx MAVEN_HOME "%~dp0apache-maven-3.9.1"

:: 将Maven的bin目录添加到PATH环境变量
setx PATH "%PATH%;%MAVEN_HOME%\bin"

echo Maven环境变量设置成功！
echo 请重启终端或命令提示符以应用更改。
