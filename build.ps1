$ErrorActionPreference="Stop"
Set-Location -LiteralPath $PSScriptRoot
$jdk=(Get-ChildItem .toolchain -Directory -Filter "jdk-17*" | Select-Object -First 1).FullName
$java="$jdk\bin\java.exe"
$bt="$PSScriptRoot\.toolchain\android-15"
$sdk=".toolchain\android-37.0\android.jar"
function Invoke-WalletTool($executable) {
    & $executable @args
    if ($LASTEXITCODE -ne 0) {throw "Failed $executable ($LASTEXITCODE)"}
}
$work="build\"+[guid]::NewGuid().ToString("N").Substring(0,8)
New-Item -ItemType Directory -Force -Path "$work\classes","$work\dex",".signing" | Out-Null
Invoke-WalletTool "$bt\aapt2.exe" compile --dir res -o "$work\res.zip"
Invoke-WalletTool "$bt\aapt2.exe" link -o "$work\base.apk" --manifest AndroidManifest.xml -I $sdk --java "$work" "$work\res.zip"
Invoke-WalletTool "$jdk\bin\javac.exe" -encoding UTF-8 --release 11 -classpath $sdk -d "$work\classes" "$work\cn\xiaoqianbao\pocket\R.java" src\MainActivity.java src\ReportWriter.java src\RenewalJob.java src\ReminderReceiver.java src\ReminderTime.java
Invoke-WalletTool "$jdk\bin\jar.exe" cf "$work\classes.jar" -C "$work\classes" .
Invoke-WalletTool $java -cp "$bt\lib\d8.jar" com.android.tools.r8.D8 --min-api 30 --lib $sdk --output "$work\dex" "$work\classes.jar"
# Use jar for nested assets to preserve Android slash paths on Windows.
Invoke-WalletTool "$jdk\bin\jar.exe" uf "$work\base.apk" -C "$work\dex" classes.dex -C . assets
$archive=[IO.Compression.ZipFile]::OpenRead((Resolve-Path "$work\base.apk"))
try {
    foreach($asset in Get-ChildItem assets -File -Recurse){
        $path=[IO.Path]::GetRelativePath($PSScriptRoot,$asset.FullName).Replace('\','/')
        if(!$archive.GetEntry($path)){throw "Missing Android asset $path"}
    }
}finally{$archive.Dispose()}
Invoke-WalletTool "$bt\zipalign.exe" -f 4 "$work\base.apk" "$work\aligned.apk"
$key=".signing\wallet.p12"
$pass=".signing\password"
if(!(Test-Path $key)){
    $buf=New-Object byte[] 32
    [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($buf)
    [IO.File]::WriteAllText((Join-Path $PSScriptRoot $pass),[Convert]::ToBase64String($buf))
    Invoke-WalletTool "$jdk\bin\keytool.exe" -genkeypair -alias wallet -keystore $key -storetype PKCS12 "-storepass:file" $pass -keyalg RSA -keysize 3072 -validity 15000 -dname "CN=Pocket Wallet"
}
$out="Kane-V1.7.4.apk"
Invoke-WalletTool $java -jar "$bt\lib\apksigner.jar" sign --ks $key --ks-pass "file:$pass" --v4-signing-enabled false --out $out "$work\aligned.apk"
Invoke-WalletTool $java -jar "$bt\lib\apksigner.jar" verify --verbose --print-certs $out
Invoke-WalletTool "$bt\zipalign.exe" -c 4 $out
Invoke-WalletTool "$bt\aapt2.exe" dump badging $out
Get-FileHash -LiteralPath $out



