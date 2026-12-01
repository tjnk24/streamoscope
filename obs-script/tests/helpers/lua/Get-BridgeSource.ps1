function Get-BridgeSource {
    param(
        [Parameter(Mandatory)][string]$InstallRoot,
        [Parameter(Mandatory)][string]$ScenarioFileName
    )

    $harnessDirectory = Join-Path $PSScriptRoot '..\..\harness'
    $utf8 = [System.Text.Encoding]::UTF8
    $prelude = foreach ($fileName in $script:HarnessPreludeFileNames) {
        [System.IO.File]::ReadAllText((Join-Path $harnessDirectory "prelude\$fileName"), $utf8)
    }
    $scenario = [System.IO.File]::ReadAllText((Join-Path $harnessDirectory $ScenarioFileName), $utf8)
    $loader = [System.IO.File]::ReadAllText((Join-Path $InstallRoot 'streamoscope-bridge.lua'), $utf8)

    return (($prelude -join "`n") + "`n" + $scenario).Replace('__ROOT__', $InstallRoot.Replace('\', '/') + '/').Replace('__LOADER__', $loader)
}
