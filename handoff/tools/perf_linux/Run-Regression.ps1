param(
    [string] $Target,
    [string] $Expected,
    [string] $BetaManifest,
    [ValidateSet(20,24,30)] [int] $Board,
    [string] $Compare,
    [string] $DeviceJson,
    [string] $Fixture,
    [string] $Output,
    [int] $Seconds,
    [ValidateSet('low','mid','high')] [string] $Profile,
    [switch] $Smoke,
    [switch] $NoOpen
)
$ErrorActionPreference = 'Stop'
$node = (Get-Command node.exe -ErrorAction SilentlyContinue | Select-Object -First 1).Source
if (!$node) {
    $runtime = Get-AppxPackage -Name 'OpenAI.CodexPrimaryRuntime*' | Select-Object -First 1
    if ($runtime) {
        $candidate = Join-Path $runtime.InstallLocation 'dependencies\node\bin\node.exe'
        if (Test-Path -LiteralPath $candidate) { $node = $candidate }
    }
}
if (!$node) { throw 'Node.js 22 이상의 기존 실행 파일을 PATH에 등록하거나 v101 시험을 실행한 Codex PowerShell에서 실행하세요.' }
if (!$Target -and !$BetaManifest) {
    $mode = Read-Host '로컬 베타의 index.html 선택은 Enter, HTTPS 베타 주소나 폴더를 붙여넣어도 됩니다'
    if (!$mode) {
        Add-Type -AssemblyName System.Windows.Forms
        $dialog = New-Object System.Windows.Forms.OpenFileDialog
        $dialog.Title = '검사할 독립 게임 사본의 index.html'
        $dialog.Filter = '게임 시작 파일 (index.html)|index.html|HTML (*.html)|*.html'
        if ($dialog.ShowDialog() -ne 'OK') { return }
        $Target = $dialog.FileName
    } else { $Target = $mode.Trim('"') }
    $Expected = Read-Host '기대 베타 버전 (예 v105, 비우면 버전만 기록)'
    if (!$Smoke) { $Smoke = (Read-Host '먼저 짧은 검사만 실행할까요? (y/N)') -eq 'y' }
}
if (!$Output) { $Output = Join-Path $env:LOCALAPPDATA 'NyamNyamRegression\runs' }
$params = @((Join-Path $PSScriptRoot 'run.cjs'), '--output', $Output)
$named = @{target=$Target; expected=$Expected; 'beta-manifest'=$BetaManifest; 'expect-board'=$Board;
    compare=$Compare; 'device-json'=$DeviceJson; seconds=$Seconds; profile=$Profile; fixture=$Fixture}
foreach ($k in $named.Keys) {
    if ($named[$k]) { $params += @("--$k", [string]$named[$k]) }
}
if ($Smoke) { $params += '--smoke' }
$report = $null
& $node @params | ForEach-Object {
    Write-Host $_
    if ($_ -match 'index\.html$' -and (Test-Path -LiteralPath $_)) { $report = $_ }
}
$exit = $LASTEXITCODE
if ($report -and !$NoOpen) { Start-Process -FilePath $report }
if ($exit -and !$PSBoundParameters.Count) { Read-Host '결과판을 확인한 뒤 Enter를 눌러 닫습니다' | Out-Null }
exit $exit
