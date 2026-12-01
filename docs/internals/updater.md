# Обновлятор: как устроен

Что делают мост и панель - `bridge.md` и `dock.md`, правила PowerShell - `.claude/rules/windows/powershell.md`.

- **`installer/updater/Update-Widget.ps1`**, функции - `installer/updater/UpdateWidget/` (`download/`, `versions/`, `rollback/`). Входит в выпуск и лежит в `versions/<версия>/updater`, поэтому обновляется вместе с программой. Папку установки и `minisign.exe` находит от своего положения.
- **`minisign.exe` - только в `updater` папки установки**, его кладёт установщик или он уже лежит в портативном архиве (`installer.md`): скачанные обновлятором программы не запускаем (решение пользователя).
- **Записи в «Приложениях» может не быть** (портативная установка, стенд): `Set-UninstallDisplayVersion` тогда ничего не пишет, остальное идёт как обычно.
- **Запуск - из моста**: `-Version X.Y.Z` (кнопка «Обновить») или `-Auto` (фоновая проверка). Остальные параметры - по умолчанию: адреса выпусков, публичный ключ строкой (тест сверяет его с `minisign.pub`), файл статуса `%LOCALAPPDATA%\streamoscope\update-status.json`.
- **`-Auto` (`Invoke-AutoUpdate`)** с пониженным приоритетом, не чаще раза в `AutoCheckMinIntervalHours` по метке `update-check.stamp` (неудачный запрос меткой не считается):
  - поправляет `DisplayVersion` в «Приложениях» (после отката он отстаёт);
  - берёт из API GitHub тег и дату последнего выпуска и решает (`Get-AutoUpdateAction`): не новее - `upToDate`, другая major-версия - `manualOnly`, не новее откаченной - `rolledBack`, моложе `AutoInstallDelayHours` (48 ч, чтобы успеть отозвать плохой выпуск) - `tooFresh`, иначе ставит.
- **Порядок установки (`Invoke-UpdateWidget`)**:
  1. Блокировка `update-status.json.lock` (второй запуск - `busy`).
  2. Версия вида `X.Y.Z` и новее текущей из `current-version.js` (та же - сразу `done`, старше - `notNewer`).
  3. Скачать `compatibility.json`, проверить подпись, сверить в нём версию и минимальную версию OBS с `obs64.exe` (`Get-ObsVersion` через `Find-ObsDirectory` из `ConfigureObs` своей версии, `versions\<версия>\ConfigureObs`; в версиях, собранных до 0.7.0, его там нет - тогда из `{app}\ConfigureObs`).
  4. Скачать `streamoscope-<версия>.zip` с процентами, проверить подпись.
  5. Распаковать в `versions/staging-<версия>`, проверить состав (`RequiredPackageFiles`) и версию внутри, переместить в `versions/<версия>` (`Expand-UpdatePackage`).
  6. Записать `update-trial.txt` (`Write-UpdateTrial`).
  7. Атомарно заменить `current-version.js` (`Set-CurrentVersion` через `Write-Utf8File`): всё до этого шага текущую версию не трогает.
  8. Стереть `rolled-back-version.txt`, оставить три новые версии и версию для отката (`Remove-OldVersions`), обновить `DisplayVersion` -> `done`.

<details>
<summary>Схема</summary>

```mermaid
flowchart TB
  lock{"Блокировка<br>свободна?"} -- "нет" --> busy(["busy"])
  lock -- "да" --> version{"Версия?"}
  version -- "не X.Y.Z" --> invalidVersion(["invalidVersion"])
  version -- "старше текущей" --> notNewer(["notNewer"])
  version -- "та же" --> same(["done"])
  version -- "новее" --> compatibility["compatibility.json:<br>скачать, подпись,<br>версия в файле,<br>OBS не старше minObsVersion"]
  compatibility -- "не прошло" --> compatibilityFailed(["network, signature,<br>incompatible"])
  compatibility -- "прошло" --> package["streamoscope-X.Y.Z.zip:<br>скачать с процентами,<br>подпись"]
  package -- "не прошло" --> packageFailed(["network, signature"])
  package -- "прошло" --> prepare["staging-X.Y.Z:<br>проверка состава,<br>перенос в versions/X.Y.Z,<br>update-trial.txt"]
  prepare -- "всё выше текущую<br>версию не трогает" --> switch["current-version.js:<br>атомарная замена"]
  prepare & switch -. "сбой" .-> install(["install"])
  switch --> cleanup["Стереть<br>rolled-back-version.txt,<br>старые версии,<br>DisplayVersion"]
  cleanup --> done(["done"])
```

</details>
- **Любое скачивание - `Get-UpdateFile`**: `DownloadTimeoutMilliseconds` (30 с) на ответ и на каждое чтение, целиком не дольше `DownloadDeadlineMilliseconds` (10 минут), длина должна совпасть с `Content-Length`; иначе ошибка `network`, а не `signature`.
- **Файлы обновлятора (`update-trial.txt`, `current-version.js`, статус) пишет `Write-Utf8File`**: UTF-8 без BOM во временный `<файл>.tmp`, затем `File.Replace` поверх старого, а если файла ещё нет - перенос.
- **Номер процесса OBS** для пробы (`Get-ObsProcessId`) ищется по `ObsProcessNames` (`obs64`, `obs32`) - тем же именам, что у `Test-ObsRunning` в `ConfigureObs`; списки лежат в `consts.ps1` каждой части, потому что части поставляются по отдельности.
- **Статус** - JSON `{version, stage, percent, error, updated}`. Этапы: `preparing`, `downloading`, `verifying`, `installing`, `done`, `failed`. Коды ошибок: `invalidVersion`, `notNewer`, `network`, `signature`, `incompatible`, `install`, `unexpected`.
- **Временные файлы** - `%TEMP%\streamoscope-update-<версия>`, удаляются всегда.
- **Тесты (`Update-Widget.Tests.ps1`)** - на поддельном выпуске в `TestDrive` по `file:///` с временными ключами, версия OBS и запись в реестр подменяются `Mock`. `npm run test:installer` сначала достаёт `minisign.exe` (`scripts/buildInstaller/fetchMinisign.ts`).
