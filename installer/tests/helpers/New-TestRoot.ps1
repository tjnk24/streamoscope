function New-TestRoot {
    $root = Join-Path $TestDrive ([guid]::NewGuid().ToString('N'))

    New-Item -ItemType Directory -Path $root -Force | Out-Null

    return $root
}
