# Sauvegarde du portfolio sur un PC Windows : base Cloudflare D1 (demandes, forum, brouillons, statistiques) et code GitHub.
#
#   Première fois :  npx wrangler@4 login          (ouvre le navigateur, à faire une seule fois)
#                    .\sauvegarde.ps1 -Installer   (sauvegarde maintenant, puis chaque lundi à 12 h, ou au démarrage suivant)
#   À la main     :  .\sauvegarde.ps1
#
# Les fichiers contiennent des données personnelles : dossier local seulement, jamais dans OneDrive ni dans un dépôt Git.
# Seules les 8 dernières sauvegardes sont gardées. Un échec laisse un fichier d'alerte sur le Bureau.
# Pour remettre une base en état : npx wrangler@4 d1 execute NOUVELLE_BASE --remote --file=base-AAAA-MM-JJ.sql
param(
  [string]$Dossier = (Join-Path $env:USERPROFILE "Sauvegardes-portfolio"),
  [switch]$Installer
)
$ErrorActionPreference = "Stop"
$env:CLOUDFLARE_ACCOUNT_ID = "6ebe1bb93965e4d80c26e3094e4f326b" # identifiant public, déjà dans wrangler.jsonc
$garder = 8
$jour = Get-Date -Format "yyyy-MM-dd"
$alerte = Join-Path ([Environment]::GetFolderPath("Desktop")) "Sauvegarde du portfolio en échec.txt"

function Verifier([string]$etape) { if ($LASTEXITCODE -ne 0) { throw "$etape : code $LASTEXITCODE" } }

try {
  if ($Dossier -match "OneDrive") { throw "Choisir un dossier hors de OneDrive : $Dossier" }
  New-Item -ItemType Directory -Force $Dossier | Out-Null
  Set-Location $Dossier

  # Écrit d'abord sous un autre nom : une sauvegarde coupée au milieu ne passe jamais pour une bonne
  $base = "base-$jour.sql"
  & npx.cmd --yes wrangler@4 d1 export portfolio-contact --remote --skip-confirmation --output "$base.partiel"
  Verifier "Export de la base (si la connexion a expiré : npx wrangler@4 login)"
  if (-not (Select-String -Path "$base.partiel" -Pattern "CREATE TABLE.*requests" -Quiet)) { throw "L'export de la base est incomplet." }
  Move-Item -Force "$base.partiel" $base

  # Un fichier par semaine avec tout l'historique : il survit même si le dépôt GitHub est effacé ou réécrit
  if (-not (Test-Path "depot.git")) { & git clone --quiet --mirror https://github.com/Lucas-tsl/portfolio-lucas.git depot.git }
  else { & git -C depot.git fetch --quiet origin }
  Verifier "Copie du code"
  & git -C depot.git bundle create "../code-$jour.bundle.partiel" --branches --tags
  Verifier "Archive du code"
  Move-Item -Force "code-$jour.bundle.partiel" "code-$jour.bundle"

  foreach ($modele in "base-????-??-??.sql", "code-????-??-??.bundle") {
    Get-ChildItem -File -Filter $modele | Sort-Object Name -Descending | Select-Object -Skip $garder | Remove-Item
  }

  if ($Installer) {
    $script = Join-Path $Dossier "sauvegarde.ps1"
    if ($PSCommandPath -ne $script) { Copy-Item -Force $PSCommandPath $script }
    $action = New-ScheduledTaskAction -Execute "powershell.exe" -Argument "-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$script`" -Dossier `"$Dossier`""
    $quand = New-ScheduledTaskTrigger -Weekly -DaysOfWeek Monday -At "12:00"
    # StartWhenAvailable : PC éteint le lundi, la sauvegarde part au prochain démarrage
    $reglages = New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit (New-TimeSpan -Minutes 30)
    Register-ScheduledTask -Force -TaskName "Sauvegarde portfolio" -Action $action -Trigger $quand -Settings $reglages | Out-Null
    Write-Host "Tâche programmée : chaque lundi à 12 h."
  }

  if (Test-Path $alerte) { Remove-Item $alerte }
  Write-Host "Sauvegarde du $jour terminée dans $Dossier"
} catch {
  "La sauvegarde du $jour a échoué.`r`n$($_.Exception.Message)`r`nPour réessayer : $Dossier\sauvegarde.ps1" | Set-Content -Encoding UTF8 $alerte
  Write-Error $_ -ErrorAction Continue
  exit 1
}
