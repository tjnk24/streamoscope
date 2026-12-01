function Test-ObsRunning {
    return $null -ne (Get-Process -Name $script:ObsProcessNames -ErrorAction SilentlyContinue | Select-Object -First 1)
}
