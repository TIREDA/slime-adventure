# LIAPP ADB 检查结果

设备：emulator-5554，雷电 LDPlayer14，Android 14，x86_64。
游戏：com.loadcomplete.slimeidle，5.1.0（1346），安装来源 com.android.vending，APK 签名方案 v3。

## 已确认

- 原始日志 16:06:48 出现 LIAPP COMMON Start v5.1.1.226。
- 16:07:07 游戏报 Exception: Liapp: L1, 1，调用位置 IntroScene.ErrorLiapp / IntroScene.StartCo。
- 16:07:08 进程执行 System.exit，status 0；下一次启动 16:07:50 也主动退出。
- com.bfnhtumwdxor 版本 102.1（16158）已安装。拉取 APK 后，AndroidManifest.xml、resources.arsc、classes.dex 中存在 GameGuardian 名称及 gameguardian.net/help/，确认它是 GameGuardian。
- 检查时 ps 未发现 GG、Frida、Magisk、Xposed 对应名称的进程；这不能排除其他名称或历史影响。
- shell 为 uid 2000；command -v su 未返回路径；ro.debuggable=0、ro.secure=1、user/release-keys。
- getenforce 返回 Permissive。它证明当前 SELinux 非强制模式，不证明第三方应用具有 root 权限。
- FirebaseCrashlytics 存在 SSLHandshakeException: connection closed；此条来自崩溃上报组件，无法证明它引起 LIAPP 拒绝。

## 结论与边界

可以确认游戏启动阶段发生 LIAPP 安全检查失败。GG 安装和模拟器安全环境均为需要对照排查的因素，但现有日志没有输出具体检测项，无法证明唯一原因是 GG、root、模拟器，或 APK/内存被修改。安装来源和签名方案也不足以证明 APK 内容与官方完全一致。没有查到错误码 5200AD70-5DF2 / L1, 1 的可靠公开映射，不对其作强行解码。

本次额外调用 am start 后没有观察到新的游戏进程，停留在启动窗口；uiautomator 未获得有效窗口，因此未能重新捕获同样弹窗。

检查仅收集日志、系统/包信息和复制可疑工具 APK，并尝试启动游戏。未卸载应用、清除数据、修改游戏或改变安全配置。

下一步建议：在无 GG、无修改工具的官方默认模拟器实例，或无 root 的实体设备，用官方渠道游戏进行对照；若仍报错，把截图中的完整错误码提供给游戏客服确认其内部检测分类。

日志中的已识别认证及账号相关行已脱敏。设备日志时间保留设备原值，不等于本机时区。
