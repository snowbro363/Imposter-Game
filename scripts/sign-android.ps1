# Windows release signing. Keep .android-signing private and back it up securely.
$ErrorActionPreference = 'Stop'
Set-Location (Split-Path -Parent $PSScriptRoot)
$local = Join-Path $PWD '.android-tools'
if (Test-Path "$local\jdk\bin\java.exe") { $env:JAVA_HOME = "$local\jdk" }
if (Test-Path "$local\sdk\build-tools") { $env:ANDROID_HOME = "$local\sdk" }
$tools = Join-Path $env:ANDROID_HOME 'build-tools\37.0.0'
$keytool = Join-Path $env:JAVA_HOME 'bin\keytool.exe'
$signer = Join-Path $tools 'apksigner.bat'
$unsigned = 'android\app\build\outputs\apk\release\app-release-unsigned.apk'
$destination = Join-Path $PWD 'Party-Games.apk'
$folder = Join-Path $PWD '.android-signing'
$store = Join-Path $folder 'party-games.p12'
$password = Join-Path $folder 'password.txt'
$staged = Join-Path $folder 'verified.apk'
if (!(Test-Path $unsigned)) { throw 'Run assembleRelease first.' }
if (!(Test-Path $store)) {
    if ((Test-Path $destination) -or (Test-Path $password)) {
        throw 'Restore the original .android-signing folder. A new key cannot update the existing app.'
    }
    New-Item -ItemType Directory -Force -Path $folder | Out-Null
    $sid = [System.Security.Principal.WindowsIdentity]::GetCurrent().User.Value
    icacls.exe $folder /inheritance:r /grant:r ("*" + $sid + ':(OI)(CI)F') | Out-Null
    if ($LASTEXITCODE) { throw 'Could not restrict signing key access.' }
    $bytes = New-Object byte[] 32
    $random = [Security.Cryptography.RandomNumberGenerator]::Create()
    $random.GetBytes($bytes)
    $random.Dispose()
    [IO.File]::WriteAllText($password, [Convert]::ToBase64String($bytes))
    & $keytool -genkeypair -keystore $store -storetype PKCS12 -alias partygames -keyalg RSA -keysize 3072 -validity 10000 -storepass:file $password -keypass:file $password -dname 'CN=Party Games'
    if ($LASTEXITCODE) { throw 'Could not create Android signing identity.' }
}
& "$tools\zipalign.exe" -c 4 $unsigned
if ($LASTEXITCODE) { throw 'APK is not aligned.' }
& $signer sign --ks $store --ks-key-alias partygames --ks-pass "file:$password" --v4-signing-enabled false --out $staged $unsigned
if ($LASTEXITCODE) { throw 'APK signing failed.' }
& $signer verify --verbose --print-certs $staged
if ($LASTEXITCODE) { throw 'Signed APK verification failed.' }
if (Test-Path $destination) {
    $old = & $signer verify --print-certs $destination | Select-String 'certificate SHA-256 digest'
    $new = & $signer verify --print-certs $staged | Select-String 'certificate SHA-256 digest'
    if (!$old -or !$new -or $old.Line -ne $new.Line) { throw 'The existing APK has a different signature.' }
}
Copy-Item -LiteralPath $staged -Destination $destination -Force
Get-FileHash $destination -Algorithm SHA256
