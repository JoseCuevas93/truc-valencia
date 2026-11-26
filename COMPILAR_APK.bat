@echo off
chcp 65001 > nul
echo ==============================================
echo   COMPILADOR AUTOMÀTIC DE TRUC VALENCIÀ (APK)
echo ==============================================
echo.
echo [1/3] Actualitzant arxius web...
python -c "import shutil, os; [shutil.copy2(f, 'www/' + f) for f in ['index.html', 'favicon.ico', 'manifest.webmanifest', 'sw.js'] if os.path.exists(f)]; [shutil.copytree(d, 'www/' + d, dirs_exist_ok=True) for d in ['css', 'js', 'icons'] if os.path.exists(d)]"
echo [2/3] Sincronitzant amb Capacitor...
set "PATH=C:\Program Files\nodejs;%PATH%"
call npx cap copy android
echo [3/3] Compilant APK amb Gradle...
set "JAVA_HOME=C:\Users\JOSE CUEVAS\.antigravity\jdk21\jdk-21.0.13.1+2"
set "ANDROID_HOME=C:\Users\JOSE CUEVAS\AppData\Local\Android\Sdk"
set "PATH=%JAVA_HOME%\bin;%PATH%"
cd android
call gradlew.bat assembleDebug
cd ..
copy /y android\app\build\outputs\apk\debug\app-debug.apk truc-valencia.apk > nul
copy /y truc-valencia.apk "%USERPROFILE%\Downloads\truc-valencia.apk" > nul
echo.
echo ==============================================
echo  ¡APK GENERAT AMB ÈXIT!
echo  Ubicació: %USERPROFILE%\Downloads\truc-valencia.apk
echo ==============================================
pause
