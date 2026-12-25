# Publishes the website and its API (encrypted backup and AI Ask) to Azure (free tier). Run `az login` first.
# Usage: ./infra/deploy.ps1 [-Subscription <id>] [-ResourceGroup rg-nakshatra] [-Location eastasia] [-Domain www.example.in]
# -Domain connects your own domain (add a CNAME record to the site's azurestaticapps.net address first).
# Once connected it is picked up automatically, so search pages, sitemap and share links use it.
# AI answers need free keys once: ./infra/set-ai-keys.ps1
param(
  [string]$Subscription = (az account show --query id --output tsv),
  [string]$ResourceGroup = 'rg-nakshatra',
  [string]$Location = 'eastasia',
  # Region of the website and API. Groq refuses requests from East Asia (Hong Kong).
  [string]$SiteLocation = 'eastus2',
  [string]$Name = 'nakshatra',
  [string]$Domain,
  # The Android app's origin; the website's own addresses are added.
  [string]$AllowedOrigins = 'https://localhost'
)
$ErrorActionPreference = 'Stop'
Set-Location (Join-Path $PSScriptRoot '..')
function Assert-Ok([string]$step) { if ($LASTEXITCODE -ne 0) { throw "$step failed" } }

az group create --subscription $Subscription --name $ResourceGroup --location $Location --tags app=nakshatra --output none
Assert-Ok 'Creating the resource group'

# The cost alert is created once; its start date cannot change afterwards.
az rest --method get --output none 2>$null --url "https://management.azure.com/subscriptions/$Subscription/resourceGroups/$ResourceGroup/providers/Microsoft.Consumption/budgets/$Name-budget?api-version=2023-05-01"
$alertEmail = if ($LASTEXITCODE -eq 0) { '' } else { az account show --subscription $Subscription --query user.name --output tsv }

$outputs = az deployment group create --subscription $Subscription --resource-group $ResourceGroup --template-file infra/main.bicep `
  --parameters name=$Name location=$Location siteLocation=$SiteLocation alertEmail=$alertEmail --query properties.outputs --output json | ConvertFrom-Json
Assert-Ok 'Creating Azure resources'

$site = $outputs.siteName.value
if ($Domain) {
  az staticwebapp hostname set --subscription $Subscription --resource-group $ResourceGroup --name $site --hostname $Domain --output none
  Assert-Ok "Connecting $Domain (is its CNAME record in place?)"
}
$hostname = if ($Domain) { $Domain } else {
  az staticwebapp hostname list --subscription $Subscription --resource-group $ResourceGroup --name $site --query "[?status=='Ready'].name | [0]" --output tsv
}
$siteUrl = if ($hostname) { "https://$hostname" } else { $outputs.url.value }

# Added to the existing settings, so AI keys set by set-ai-keys.ps1 stay in place. The API turns away other websites.
$connection = az storage account show-connection-string --subscription $Subscription --resource-group $ResourceGroup --name $outputs.storageAccount.value --query connectionString --output tsv
Assert-Ok 'Reading the storage connection'
$origins = ($AllowedOrigins, $outputs.url.value, $siteUrl | Select-Object -Unique) -join ','
az staticwebapp appsettings set --subscription $Subscription --resource-group $ResourceGroup --name $site --setting-names "BACKUP_STORAGE_CONNECTION=$connection" "ALLOWED_ORIGINS=$origins" --output none
Assert-Ok 'Setting up the API'

$env:VITE_SITE_URL = $siteUrl
$env:VITE_SYNC_ENDPOINT = '/api'
$env:VITE_AI_ENDPOINT = '/api'
npm run build; Assert-Ok 'Building the website'
npm --prefix api install --omit=dev; Assert-Ok 'Installing API packages'
$env:SWA_CLI_DEPLOYMENT_TOKEN = az staticwebapp secrets list --subscription $Subscription --name $site --resource-group $ResourceGroup --query properties.apiKey --output tsv
Assert-Ok 'Reading the deployment token'
npx --yes @azure/static-web-apps-cli@2 deploy dist --api-location api --api-language node --api-version 22 --env production
Assert-Ok 'Uploading'
$env:SWA_CLI_DEPLOYMENT_TOKEN = $null
$env:VITE_SITE_URL = $null
$env:VITE_SYNC_ENDPOINT = $null
$env:VITE_AI_ENDPOINT = $null

$url = $outputs.url.value
Write-Host "Website: $siteUrl"
Write-Host "Build the Android app: `$env:VITE_SITE_URL = '$siteUrl'; `$env:VITE_SYNC_ENDPOINT = '$url/api'; `$env:VITE_AI_ENDPOINT = '$url/api'; npm run android:aab; node scripts/gradle.mjs assembleRelease"
