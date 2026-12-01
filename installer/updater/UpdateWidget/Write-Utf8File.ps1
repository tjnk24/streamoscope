function Write-Utf8File {
    param(
        [Parameter(Mandatory)][string]$Path,
        [Parameter(Mandatory)][AllowEmptyString()][string]$Text
    )

    $temporaryPath = "$Path.tmp"

    [System.IO.File]::WriteAllText($temporaryPath, $Text, $script:Utf8WithoutBom)

    if (Test-Path -LiteralPath $Path) {
        [System.IO.File]::Replace($temporaryPath, $Path, [NullString]::Value)
    } else {
        [System.IO.File]::Move($temporaryPath, $Path)
    }
}
