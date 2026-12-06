[CmdletBinding()]
param([switch]$Small)

$ErrorActionPreference = 'Stop'
$runtime = Join-Path (Split-Path $PSScriptRoot -Parent) '.course-tutor'
New-Item -ItemType Directory -Path $runtime -Force | Out-Null

function Get-VerifiedDownload([string]$Name, [string]$Url, [string]$Sha256) {
  $target = Join-Path $runtime $Name
  if ((Test-Path -LiteralPath $target) -and (Get-FileHash -LiteralPath $target).Hash -eq $Sha256) { return $target }
  $partial = "$target.download"
  & curl.exe --location --fail --retry 3 --connect-timeout 20 --output $partial $Url
  if ($LASTEXITCODE -ne 0) { throw "Could not download $Name." }
  if ((Get-FileHash -LiteralPath $partial).Hash -ne $Sha256) { throw "Checksum mismatch for $Name." }
  Move-Item -LiteralPath $partial -Destination $target -Force
  return $target
}

$release = 'https://github.com/ggml-org/llama.cpp/releases/download/b13024'
$zipName = 'llama-b13024-bin-win-cpu-x64.zip'
$zip = Get-VerifiedDownload $zipName "$release/$zipName" 'd081e58e8c7428774e6bb512cc0c68f35bb274c145e49186369edb1ddba7364a'
Expand-Archive -LiteralPath $zip -DestinationPath $runtime -Force
if (!(Test-Path -LiteralPath (Join-Path $runtime 'llama-server.exe'))) { throw 'llama-server.exe is missing from the extracted runtime.' }

if ($Small) {
  $name = 'qwen2.5-1.5b-instruct-q4_k_m.gguf'
  $source = 'https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF/resolve/91cad51170dc346986eccefdc2dd33a9da36ead9'
  $checksum = '6a1a2eb6d15622bf3c96857206351ba97e1af16c30d7a74ee38970e434e9407e'
} else {
  $name = 'Qwen3.5-4B-Q4_K_M.gguf'
  $source = 'https://huggingface.co/ggml-org/Qwen3.5-4B-GGUF/resolve/8d43d974efc48399cb58957ad49c8b26bf5a109c'
  $checksum = '217002fa8008ef4fc6d548353a3aebef055a96e6ff8e0e2c0953ef8254a89c14'
}
$weights = Get-VerifiedDownload $name "$source/$name" $checksum
Write-Output "Installed $(Split-Path -Leaf $weights). Start or restart the course server to use it."
