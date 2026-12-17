# 本地构建与测试

Kane 用 PowerShell 调用 Android SDK 和 JDK 工具构建。希望直接使用应用时，下载 [Releases](https://github.com/yyy666-kkk/Kane/releases) 中的 APK 即可。

## Windows 构建

准备 PowerShell 7、JDK 17、Android SDK Platform 37 和 Android SDK Build-Tools 35.0.0。将 `JAVA_HOME` 指向 JDK 根目录，`ANDROID_HOME` 指向 Android SDK 根目录。SDK 下应有 `platforms/android-37/android.jar` 和 `build-tools/35.0.0/`。

在项目根目录执行以下命令。

```powershell
./build.ps1
```

脚本会编译资源和 Java 源码，打包本地网页、机构图标与旗帜，校验资源路径，签名并验证安装包。当前输出文件为 `Kane-V1.7.3.apk`。

**本地构建使用自己的签名。** 首次构建会在被 Git 忽略的 `.signing/` 中生成密钥和密码文件。请私下妥善备份，不要提交或公开。本地签名无法直接覆盖安装从本项目 Releases 下载的版本。测试时建议使用独立模拟器。

## 自动化测试

账务测试使用 Node.js 内置模块，无需安装 npm 依赖。以下命令已在 Node.js 26 下运行。

```powershell
node tests/core.cjs
node tests/finance.cjs
node tests/plans.cjs
node tests/kane.cjs
node tests/holdings.cjs
node tests/metals.cjs
```

界面测试使用独立的无头 Chrome 会话和示例数据。默认浏览器位置是 `C:\Program Files\Google\Chrome\Application\chrome.exe`。如果安装位置不同，可修改 `tests/ui.mjs` 的启动路径。

```powershell
node tests/ui.mjs
node tests/ui.mjs --surface
node tests/ui.mjs --savings
node tests/ui.mjs --banks
node tests/ui.mjs --market
node tests/ui.mjs --metals
```

第一组覆盖语言切换、记账、报表、订阅与提醒等流程。第二组检查材质、取色器、货币图标、弹层拖动、大字号及部分前景和背景颜色的对比度。其余四组分别检查资产汇总、银行搜索与恢复、持仓行情、首页贵金属报价。行情测试使用模拟数据和模拟的 Android 接口，可离线执行。测试截图保存在本地的 `测试截图/` 中。

提醒日期逻辑可用 JDK 单独验证。

```powershell
New-Item -ItemType Directory -Force build/test-classes | Out-Null
& "$env:JAVA_HOME/bin/javac.exe" --release 11 -encoding UTF-8 -d build/test-classes src/ReminderTime.java tests/ReminderTimeTest.java
& "$env:JAVA_HOME/bin/java.exe" -cp build/test-classes cn.xiaoqianbao.pocket.ReminderTimeTest
```

浏览器测试无法验证厂商后台限制、系统权限对话框、锁屏通知和实际触感。发布前建议在目标设备上检查这些行为。
