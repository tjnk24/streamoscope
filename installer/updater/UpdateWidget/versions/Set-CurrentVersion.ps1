function Set-CurrentVersion {
    param(
        [Parameter(Mandatory)][string]$InstallDirectory,
        [Parameter(Mandatory)][string]$Version
    )

    Write-Utf8File -Path (Join-Path $InstallDirectory $script:CurrentVersionFileName) -Text ($script:CurrentVersionFileTemplate -f $Version)
}
