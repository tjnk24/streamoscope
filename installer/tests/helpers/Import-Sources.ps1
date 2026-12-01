param(
    [Parameter(Mandatory)][string[]]$SourcePaths
)

foreach ($sourceFile in @(Get-ChildItem -LiteralPath $PSScriptRoot -Filter '*.ps1' -File | Where-Object { $_.FullName -ne $PSCommandPath }) + @(Get-ChildItem -LiteralPath $SourcePaths -Filter '*.ps1' -File -Recurse)) {
    . $sourceFile.FullName
}
