param(
    [string]$Target,
    [string]$Expected,
    [string]$BetaUrl,
    [string]$Output,
    [string]$Claims,
    [string]$Fixture,
    [ValidateSet(20,24,30)][int]$Board,
    [switch]$Smoke,
    [switch]$AuditOnly,
    [switch]$NonInteractiveRun
)
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding=[System.Text.UTF8Encoding]::new()
$env:PYTHONUTF8='1'
if(!$Target){
    if($NonInteractiveRun){throw '로컬 베타 복제본 경로가 필요합니다.'}
    $Target=(Read-Host '로컬 베타 복제본 폴더 또는 index.html').Trim('"')
    $Expected=Read-Host '기대 버전 (예 v105d)'
    $choice=Read-Host '전체는 Enter, 짧은 검사는 S, 보안·권리만은 A'
    if($choice -eq 'S'){$Smoke=$true}
    if($choice -eq 'A'){$AuditOnly=$true}
}
$game=(Resolve-Path -LiteralPath $Target).Path
if(Test-Path -LiteralPath $game -PathType Leaf){
    if((Split-Path -Leaf $game) -ne 'index.html'){throw 'index.html 또는 게임 폴더를 지정하세요.'}
    $game=Split-Path -Parent $game
}
if(!(Test-Path -LiteralPath (Join-Path $game 'index.html'))){throw 'index.html이 없습니다.'}
if(!$Output){$Output=Join-Path $PSScriptRoot ('results\'+(Get-Date -Format 'yyyyMMdd-HHmmss-fff'))}
$destination=[IO.Path]::GetFullPath($ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($Output))
$gameFull=[IO.Path]::GetFullPath($game).TrimEnd('\')
if($destination.TrimEnd('\').Equals($gameFull,[StringComparison]::OrdinalIgnoreCase) -or $destination.StartsWith($gameFull+'\',[StringComparison]::OrdinalIgnoreCase)){throw '결과 폴더는 게임 사본 밖에 지정하세요.'}
function Assert-OrdinaryParent([string]$path){
    $full=[IO.Path]::GetFullPath($path)
    while($full){
        if(Test-Path -LiteralPath $full){
            $entry=Get-Item -LiteralPath $full -Force
            if($entry.Attributes -band [IO.FileAttributes]::ReparsePoint){throw '게임 또는 결과 경로에 연결 폴더가 있습니다. 실제 경로를 지정하세요.'}
        }
        $parent=Split-Path -Parent $full
        if(!$parent -or $parent -eq $full){break}
        $full=$parent
    }
}
Assert-OrdinaryParent $game
Assert-OrdinaryParent $destination
if(Test-Path -LiteralPath $destination){throw '새로운 결과 폴더를 지정하세요.'}
New-Item -ItemType Directory -Path $destination | Out-Null
if((Get-Item -LiteralPath $destination).Attributes -band [IO.FileAttributes]::ReparsePoint){throw '결과 폴더는 일반 폴더여야 합니다.'}
$manifest=Join-Path $destination 'summary.json'
function Parse-Version([string]$text){
    $m=[regex]::Match($text,'nyamdef-(v[0-9]+[a-z]?(?:[-._][a-z0-9]+)*)(?=[''"])','IgnoreCase')
    if($m.Success){return $m.Groups[1].Value}
}
$actual=$null
$localSW=Join-Path $game 'sw.js'
if(Test-Path -LiteralPath $localSW){$actual=Parse-Version (Get-Content -LiteralPath $localSW -Raw)}
$summary=[ordered]@{localVersion=$actual;expectedVersion=$Expected;publishedVersion=$null;warnings=@();mode='audit';security='not_run';rights='not_run';mobile='not_run';releaseCheck='blocked';game=$game}
if($BetaUrl){
    try{
        $uri=[uri]$BetaUrl
        if(!$uri.IsAbsoluteUri -or $uri.Scheme -ne 'https' -or $uri.UserInfo){throw 'HTTPS 공개 베타 주소를 지정하세요.'}
        if(!$uri.AbsolutePath.EndsWith('/sw.js')){$uri=[uri]($uri.AbsoluteUri.TrimEnd('/')+'/sw.js')}
        $summary.publishedVersion=Parse-Version (Invoke-WebRequest -Uri $uri -UseBasicParsing -TimeoutSec 12).Content
        if(!$summary.publishedVersion){$summary.warnings+= '원격 베타 버전 문자열 미확인'}
        elseif($actual -ne $summary.publishedVersion){$summary.warnings+= '원격 베타와 로컬 복제본의 버전이 다릅니다.';if(!$Expected){$Expected=$summary.publishedVersion;$summary.expectedVersion=$Expected}}
    }catch{$summary.warnings+= '원격 베타 확인 불가 · 로컬 복제본만 검사'}
}
function Save-Summary{
    $summary|ConvertTo-Json -Depth 7|Set-Content -LiteralPath $manifest -Encoding UTF8
    foreach($warn in $summary.warnings){Write-Warning $warn}
    Write-Host "결과 요약 $manifest"
}
if(!$actual -or ($Expected -and $Expected -ne $actual)){
    $summary.warnings+= "기대 버전 $Expected / 실제 $actual · 버전 불일치로 검사 보류"
    Save-Summary;exit 3
}
$node=(Get-Command node.exe -ErrorAction SilentlyContinue | Select-Object -First 1).Source
if(!$node){
    $rt=Get-AppxPackage -Name 'OpenAI.CodexPrimaryRuntime*' | Select-Object -First 1
    if($rt){$node=Join-Path $rt.InstallLocation 'dependencies\node\bin\node.exe'}
}
$python=Join-Path $env:USERPROFILE 'Documents\Codex\YumYumAssetLab\runtime\ComfyUI_windows_portable\python_embeded\python.exe'
if(!(Test-Path -LiteralPath $python)){$python=(Get-Command python.exe -ErrorAction SilentlyContinue | Select-Object -First 1).Source}
if(!$node -or !$python){$summary.warnings+='기존 Node.js 또는 Python 실행 파일을 찾지 못했습니다.';Save-Summary;exit 2}
$env:PATH=(Split-Path -Parent $node)+[IO.Path]::PathSeparator+$env:PATH
$outSec=Join-Path $destination 'security'
$outRights=Join-Path $destination 'rights.json'
$release=Join-Path $PSScriptRoot 'reuse\release\release_tool.py'
$runner=Join-Path $PSScriptRoot 'regression-entry.cjs'
if($Fixture){$env:NYAM_WORKBENCH_LOCAL_FIXTURE=(Resolve-Path -LiteralPath $Fixture).Path}else{Remove-Item Env:NYAM_WORKBENCH_LOCAL_FIXTURE -ErrorAction SilentlyContinue}
& $node (Join-Path $PSScriptRoot 'reuse\security\verify.cjs') $game $outSec
$secExit=$LASTEXITCODE
if($secExit){$summary.security='fail'}else{$summary.security='review'}
$argsRights=@($release,'audit','--game',$game,'--output',$outRights)
if($Claims){$argsRights+=@('--claims',(Resolve-Path -LiteralPath $Claims).Path)}
& $python @argsRights
$rightsExit=$LASTEXITCODE
if($rightsExit){$summary.rights='fail'}else{
    $rights=Get-Content -LiteralPath $outRights -Raw -Encoding UTF8|ConvertFrom-Json
    $unknown=$rights.rights.PSObject.Properties['권리 미확인']
    $summary.rights=if($unknown -and $unknown.Value){'blocked'}else{'pass'}
    if($unknown){$summary.unverifiedRights=$unknown.Value}
}
if(!$AuditOnly){
    $summary.mode=if($Smoke){'smoke'}else{'full'}
    $q=Join-Path $destination 'mobile'
    $qa=@($release,'qa','--game',$game,'--runner',$runner,'--output',$q)
    if($Smoke){$qa+='--smoke'}
    if($Board){$qa+=@('--expect-board',[string]$Board)}
    & $python @qa
    $qaExit=$LASTEXITCODE
    $qaPath=Join-Path $q 'release-qa.json'
    if(Test-Path -LiteralPath $qaPath){
        $e=Get-Content -LiteralPath $qaPath -Raw -Encoding UTF8|ConvertFrom-Json
        $browser=Join-Path $q $e.evidence
        if(Test-Path -LiteralPath $browser){
            $rows=(Get-Content -LiteralPath $browser -Raw -Encoding UTF8|ConvertFrom-Json).rows
            $summary.mobile=if($rows.status -contains 'fail'){'fail'}elseif($Smoke){'smoke_only'}elseif($qaExit){'blocked'}else{'pass'}
            $summary.mobileGate=$e.errors
        }else{$summary.mobile='fail'}
    }else{$summary.mobile='fail'}
}
if($summary.mobile -eq 'pass' -and $summary.rights -eq 'pass' -and $summary.security -ne 'fail'){$summary.releaseCheck='manual_security_review'}
Save-Summary
if($summary.security -eq 'fail' -or $summary.rights -eq 'fail' -or $summary.mobile -in @('fail','blocked')){exit 1}


