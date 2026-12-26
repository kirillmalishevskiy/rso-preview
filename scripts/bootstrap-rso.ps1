<#
.SYNOPSIS
  Единый bootstrap/sync рабочего каталога rso-preview для Host A (Kirill) и Host B (kiril, sv5-worker).
.DESCRIPTION
  Создаёт или обновляет локальный checkout репозитория rso-preview в стандартной папке текущего пользователя,
  автоматически выбирает рабочий транспорт GitHub (SSH deploy-ключ на 443 порту на Host B или HTTPS на Host A),
  настраивает repo-local git author и прогоняет node scripts/verify-canon.js.
#>
$ErrorActionPreference = "Stop"

$httpsUrl = "https://github.com/kirillmalishevskiy/rso-preview.git"
$sshUrl   = "ssh://git@ssh.github.com:443/kirillmalishevskiy/rso-preview.git"

# Автоопределение deploy SSH-ключа (Host B: kiril / sv5-worker)
$sshKey = $null
foreach ($k in @(
  (Join-Path $env:USERPROFILE ".ssh\id_ed25519_rso_preview_kiril"),
  (Join-Path $env:USERPROFILE ".ssh\id_ed25519_rso_preview")
)) {
  if (Test-Path $k) { $sshKey = $k; break }
}

if ($env:COMPUTERNAME -eq "DESKTOP-9KLFSO6" -and (Test-Path "C:\WORK\2. APPS")) {
  $target = "C:\WORK\2. APPS\rso-preview"
} else {
  $target = Join-Path $env:USERPROFILE "rso-preview"
}

$transport = if ($sshKey) { "SSH:443 ($(Split-Path $sshKey -Leaf))" } else { "HTTPS" }
Write-Output "Host: $env:COMPUTERNAME | User: $env:USERNAME | Target: $target | Git: $transport"

if (-not (Test-Path (Join-Path $target ".git"))) {
  if ($sshKey) {
    $keyPosix = $sshKey -replace '\\', '/'
    git -c "core.sshCommand=ssh -i `"$keyPosix`" -o IdentitiesOnly=yes" clone $sshUrl $target
  } else {
    git clone $httpsUrl $target
  }
}

# Привязываем правильный транспорт локально в репозитории (идемпотентно)
if ($sshKey) {
  $keyPosix = $sshKey -replace '\\', '/'
  git -C $target remote set-url origin $sshUrl
  git -C $target config core.sshCommand "ssh -i `"$keyPosix`" -o IdentitiesOnly=yes"
} else {
  git -C $target remote set-url origin $httpsUrl
  git -C $target config --unset core.sshCommand 2>$null
  $global:LASTEXITCODE = 0
}

git -C $target config user.name "kirillmalishevskiy"
git -C $target config user.email "kirillmalishevskiy@users.noreply.github.com"

git -C $target fetch origin
$dirty = git -C $target status --porcelain
if ($dirty) {
  Write-Output "WARN: working tree has uncommitted changes; skipping pull --rebase:"
  Write-Output $dirty
} else {
  git -C $target pull --rebase origin main
}

$sha = git -C $target rev-parse --short HEAD
Write-Output "HEAD: $sha"
node (Join-Path $target "scripts\verify-canon.js")
