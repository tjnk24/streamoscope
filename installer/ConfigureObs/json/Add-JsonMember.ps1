function Add-JsonMember {
    param(
        [Parameter(Mandatory)][string]$Text,
        [Parameter(Mandatory)]$Object,
        [Parameter(Mandatory)][string]$Member
    )

    $separator = if ($Object.Members.Count -gt 0) { ', ' } else { '' }

    return $Text.Insert($Object.Start + 1, $Member + $separator)
}
