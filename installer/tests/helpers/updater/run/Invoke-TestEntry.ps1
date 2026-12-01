function Invoke-TestEntry {
    param([string]$EntryPath, [string[]]$EntryArguments)

    $arguments = $script:TestEntryArguments + @("`"$EntryPath`"") + $EntryArguments

    return (Start-Process powershell.exe -ArgumentList $arguments -Wait -PassThru -WindowStyle Hidden).ExitCode
}
