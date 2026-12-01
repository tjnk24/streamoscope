$script:TestEntryArguments = @(
    '-NoProfile',
    '-NonInteractive',
    '-ExecutionPolicy',
    'Bypass',
    '-File'
)
$script:CyrillicFolder = -join [char[]](0x041F, 0x0440, 0x043E, 0x0433, 0x0440, 0x0430, 0x043C, 0x043C, 0x044B)
$script:CyrillicCollection = (-join [char[]](0x041C, 0x043E, 0x0438, 0x0020, 0x0441, 0x0446, 0x0435, 0x043D, 0x044B)) + '.json'
