$script:JsonWhitespace = [regex]::new('\G[ \t\r\n]*', 'Compiled')
$script:JsonString = [regex]::new('\G"(?:[^"\\\x00-\x1F]|\\["\\/bfnrt]|\\u[0-9a-fA-F]{4})*"', 'Compiled')
$script:JsonNumber = [regex]::new('\G-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?', 'Compiled')
$script:JsonLiteral = [regex]::new('\G(?:true|false|null)', 'Compiled')
$script:JsonContainer = [regex]::new('\G[{\[](?>"(?:[^"\\\x00-\x1F]|\\["\\/bfnrt]|\\u[0-9a-fA-F]{4})*"|[-+.:,0-9eEtrufalsn \t\r\n]+|(?<depth>[{\[])|(?<-depth>[}\]]))*[}\]](?(depth)(?!))', 'Compiled')
$script:StrictUtf8 = [System.Text.UTF8Encoding]::new($false, $true)
$script:Utf8WithoutBom = [System.Text.UTF8Encoding]::new($false)
$script:KeptBackups = 5
$script:ConfigureLockName = 'Local\streamoscope-configure-obs'
$script:ConfigureLockTimeout = [TimeSpan]::FromSeconds(60)
$script:DockTitle = 'StreamoScope'
$script:ObsProcessNames = @('obs64', 'obs32')
$script:BridgeProfileSections = @('StreamoScope', 'ObsStatsDock')
$script:PortableMarkers = @(
    'portable_mode',
    'obs_portable_mode',
    'portable_mode.txt',
    'obs_portable_mode.txt'
)
$script:LogHiddenFolderVariables = @(
    'LOCALAPPDATA',
    'APPDATA',
    'USERPROFILE'
)
$script:RemovedDataItems = @(
    'logs',
    'journal.txt',
    'auto-update.txt',
    'update-status.json',
    'update-status.json.lock',
    'update-check.stamp'
)
