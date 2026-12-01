function New-EditResult {
    param(
        [Parameter(Mandatory)][AllowEmptyString()][string]$Text,
        [switch]$Changed
    )

    return [pscustomobject]@{
        Text = $Text
        Changed = [bool]$Changed
    }
}
