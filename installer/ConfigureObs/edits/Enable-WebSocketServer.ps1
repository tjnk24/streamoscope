function Enable-WebSocketServer {
    param(
        [Parameter(Mandatory)][string]$ConfigText
    )

    $root = Read-JsonDocument -Text $ConfigText

    if ($root.Kind -ne 'object') {
        throw 'The obs-websocket config is not a JSON object'
    }

    $enabled = Get-JsonMember -Node $root -Key 'server_enabled'

    if ($null -eq $enabled) {
        return New-EditResult -Text (Add-JsonMember -Text $ConfigText -Object $root -Member '"server_enabled": true') -Changed
    }

    if ($enabled.Value -eq 'true') {
        return New-EditResult -Text $ConfigText
    }

    return New-EditResult -Text ($ConfigText.Remove($enabled.Start, $enabled.End - $enabled.Start).Insert($enabled.Start, 'true')) -Changed
}
