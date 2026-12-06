param(
    [Parameter(Mandatory=$true)] [ValidatePattern('^[a-zA-Z0-9_.]+$')] [string] $Package,
    [Parameter(Mandatory=$true)] [string] $Build,
    [string] $Serial,
    [ValidateRange(10,1800)] [int] $Seconds = 60,
    [switch] $IsolatedTestData,
    [string] $Output = 'android-measure.json'
)
$ErrorActionPreference = 'Stop'
if (!$IsolatedTestData) { throw '테스트 전용 브라우저·저장 데이터를 준비하고 -IsolatedTestData를 지정하세요.' }
$adb = Get-Command adb.exe -ErrorAction SilentlyContinue
if (!$adb) { throw '기존 Android ADB 실행 파일을 PATH에서 찾을 수 없습니다.' }
$selector = @()
if ($Serial) { $selector = @('-s',$Serial) }
function Adb([string[]] $Command) {
    $result = & $adb.Source @selector @Command
    if ($LASTEXITCODE) { throw "기기 읽기에 실패했습니다. ADB 연결과 USB 디버깅을 확인하세요." }
    return ($result -join "`n")
}
if ((Adb @('get-state')).Trim() -ne 'device') { throw 'ADB USB 또는 테스트 기기를 확인하세요.' }
$model = Adb @('shell','getprop','ro.product.model')
$api = Adb @('shell','getprop','ro.build.version.sdk')
function Sample($tag) {
    $mem = Adb @('shell','dumpsys','meminfo',$Package)
    $gfx = Adb @('shell','dumpsys','gfxinfo',$Package,'framestats')
    if ($mem -match 'No process found') { throw '테스트 대상 Android 브라우저를 실행하세요.' }
    $pss = $null
    if ($mem -match 'TOTAL PSS:\s+(\d+)') { $pss = [int]$Matches[1] }
    return [ordered]@{phase=$tag;timestamp=(Get-Date).ToString('o');totalPssKiB=$pss;meminfo=$mem;gfxinfo=$gfx}
}
Write-Host '테스트용 브라우저에 베타를 띄워 둡니다. 시작 시점부터 장면을 직접 재생하세요.'
$before = Sample 'before'
for($i=0;$i -lt $Seconds;$i++){Start-Sleep -Seconds 1}
$after = Sample 'after'
$report = [ordered]@{source='android-adb';label='실제 Android 기기 수동 전투 측정 · 앱 프로세스 단위';
    build=$Build;model=$model.Trim();androidSdk=$api.Trim();package=$Package;samples=@($before,$after);
    note='gfxinfo는 Android UI 프레임 기록입니다. 브라우저 Canvas FPS와 직접 비교하지 않습니다.'}
$report | ConvertTo-Json -Depth 7 | Set-Content -LiteralPath $Output -Encoding utf8
Write-Host (Resolve-Path -LiteralPath $Output)
