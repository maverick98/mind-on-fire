$ErrorActionPreference = 'Stop'
$courseUrl = 'http://127.0.0.1:8792'
$courseReady = $false
try {
    $courseHealth = Invoke-RestMethod -Uri "$courseUrl/__course_health" -TimeoutSec 2
    if ($courseHealth.course -ne 'mind-on-fire') {
        throw 'Port 8792 is occupied by another service.'
    }
    $courseReady = $true
} catch {
    if ($_.Exception.Message -like '*occupied*') { throw }
}
if (-not $courseReady) {
    $courseNode = (Get-Command node -ErrorAction Stop).Source
    $courseServer = Join-Path $PSScriptRoot 'serve.mjs'
    Start-Process -FilePath $courseNode -ArgumentList @(('"' + $courseServer + '"')) -WorkingDirectory (Split-Path $PSScriptRoot -Parent) -WindowStyle Hidden
    for ($courseTry = 0; $courseTry -lt 30; $courseTry++) {
        Start-Sleep -Milliseconds 200
        try {
            $courseHealth = Invoke-RestMethod -Uri "$courseUrl/__course_health" -TimeoutSec 1
            if ($courseHealth.course -eq 'mind-on-fire') {
                $courseReady = $true
                break
            }
        } catch {}
    }
}
if (-not $courseReady) { throw 'The course server did not start. Run node app/serve.mjs from the repository root to inspect the error.' }
Start-Process "$courseUrl/study-account.html?start=1"
