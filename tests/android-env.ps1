
$env:ANDROID_HOME=(Resolve-Path "$PSScriptRoot\..\.toolchain").Path
$env:ANDROID_SDK_ROOT=$env:ANDROID_HOME
$env:ANDROID_USER_HOME="$env:ANDROID_HOME\home"
$env:ANDROID_AVD_HOME="$env:ANDROID_USER_HOME\avd"
$env:ANDROID_EMULATOR_HOME=$env:ANDROID_USER_HOME
$env:ANDROID_SERIAL="emulator-5580"
$env:ANDROID_ADB_SERVER_PORT="5041"
$adb="$env:ANDROID_HOME\platform-tools\adb.exe"
$emu="$env:ANDROID_HOME\emulator\emulator.exe"

