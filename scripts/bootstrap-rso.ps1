<#
.SYNOPSIS
  Единый bootstrap/sync рабочего каталога rso-preview для Host A (Kirill) и Host B (kiril, sv5-worker).
.DESCRIPTION
  Создаёт или обновляет локальный checkout репозитория rso-preview в стандартной папке текущего пользователя,
  настраивает repo-local git author и прогоняет node scripts/verify-canon.js.
#>
$ErrorActionPreference = "Stop"

$repoUrl = "https://github.com/kirillmalishevskiy/rso-preview.git"
if ($env:COMPUTERNAME -eq "DESKTOP-9KLFSO6" -and (Test-Path "C:\WORK\2. APPS")) {
  $target = "C:\WORK\2. APPS\rso-preview"
} else {
  $target = Join-Path $env:USERPROFILE "rso-preview"
}

Write-Output "Host: $env:COMPUTERNAME | User: $env:USERNAME | Target: $target"

if (-not (Test-Path (Join-Path $target ".git"))) {
  git clone $repoUrl $target
} else {
  git -C $target fetch origin
  $dirty = git -C $target status --porcelain
  if ($dirty) {
    Write-Output "WARN: working tree has uncommitted changes; skipping pull --rebase:"
    Write-Output $dirty
  } else {
    git -C $target pull --rebase origin main
  }
}

git -C $target config user.name "kirillmalishevskiy"
git -C $target config user.email "kirillmalishevskiy@users.noreply.github.com"

$sha = git -C $target rev-parse --short HEAD
Write-Output "HEAD: $sha"
node (Join-Path $target "scripts\verify-canon.js")
