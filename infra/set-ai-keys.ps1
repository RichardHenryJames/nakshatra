# Gives Ask its free AI keys. You type them here (they stay hidden); each is sent only to its own provider and saved
# in your Static Web App's settings, never to a file. Press Enter to skip one. Run after deploy.ps1, with `az login`.
#   Groq: https://console.groq.com/keys (also turn on Zero Data Retention under Settings > Data Controls)
#   Cloudflare: https://dash.cloudflare.com > AI > Workers AI > Use REST API (copy the Account ID, create a token)
# Leave billing off with both and they stay free.
param(
  [string]$Subscription = (az account show --query id --output tsv),
  [string]$ResourceGroup = 'rg-nakshatra',
  [string]$Name = 'nakshatra',
  [string]$SiteLocation = 'eastus2'
)
$ErrorActionPreference = 'Stop'

function Read-Secret([string]$prompt) {
  $secure = Read-Host -Prompt "$prompt (Enter to skip)" -AsSecureString
  [System.Net.NetworkCredential]::new('', $secure).Password.Trim()
}

function Test-Key([string]$provider, [string]$url, [string]$key, [string]$body) {
  try {
    Invoke-RestMethod -Method Post -Uri $url -Headers @{ Authorization = "Bearer $key" } -ContentType 'application/json' -Body $body -TimeoutSec 60 | Out-Null
    Write-Host "  $provider accepted it." -ForegroundColor Green
    return $true
  } catch {
    Write-Host "  $provider refused it, so it is not saved: $($_.Exception.Message)" -ForegroundColor Red
    return $false
  }
}

$app = az staticwebapp show --subscription $Subscription --resource-group $ResourceGroup --name "$Name-$SiteLocation" --output json | ConvertFrom-Json
if (-not $app) { throw "No website $Name-$SiteLocation in $ResourceGroup. Run ./infra/deploy.ps1 first." }

$settings = @()
$groq = Read-Secret 'Groq API key'
if ($groq -and (Test-Key 'Groq' 'https://api.groq.com/openai/v1/chat/completions' $groq `
      '{"model":"openai/gpt-oss-20b","messages":[{"role":"user","content":"Say OK"}],"max_completion_tokens":50,"reasoning_effort":"low"}')) {
  $settings += "GROQ_API_KEY=$groq"
}
$account = Read-Secret 'Cloudflare Account ID'
$token = if ($account) { Read-Secret 'Cloudflare Workers AI API token' }
if ($token -and (Test-Key 'Cloudflare' "https://api.cloudflare.com/client/v4/accounts/$account/ai/v1/chat/completions" $token `
      '{"model":"@cf/openai/gpt-oss-120b","messages":[{"role":"user","content":"Say OK"}],"max_tokens":50}')) {
  $settings += "CLOUDFLARE_ACCOUNT_ID=$account", "CLOUDFLARE_API_TOKEN=$token"
}
if (-not $settings) { Write-Host 'Nothing saved.'; return }

az staticwebapp appsettings set --subscription $Subscription --resource-group $ResourceGroup --name $app.name --setting-names @settings --output none
if ($LASTEXITCODE -ne 0) { throw 'Saving the keys failed' }

# Ask the live site one sample question, so you see a real answer.
$api = "https://$($app.defaultHostname)/api/ask"
Write-Host 'Saved. Waiting for the website to use them...'
foreach ($try in 1..24) {
  try { if ((Invoke-RestMethod -Uri $api -TimeoutSec 30).ready) { break } } catch { Write-Verbose $_.Exception.Message }
  Start-Sleep -Seconds 5
}
$sample = '{"question":"What does my chart say about my career?","lang":"en","device":"key-check","history":[],"context":{"today":"' + (Get-Date -Format yyyy-MM-dd) + '",' +
  '"birth":{"date":"1990-01-15","time":"10:00","accuracy":"exact","place":"New Delhi, India","age":36},"lagna":{"sign":10,"degree":20.8},"planets":[' +
  '{"planet":"sun","sign":9,"house":12,"degree":1,"nakshatra":20,"pada":2,"dignity":"enemy","retrograde":false,"combust":false},' +
  '{"planet":"moon","sign":4,"house":7,"degree":19.9,"nakshatra":10,"pada":2,"dignity":"friend","retrograde":false,"combust":false},' +
  '{"planet":"mars","sign":7,"house":10,"degree":26,"nakshatra":17,"pada":3,"dignity":"own","retrograde":false,"combust":false},' +
  '{"planet":"mercury","sign":8,"house":11,"degree":17.9,"nakshatra":19,"pada":2,"dignity":"neutral","retrograde":true,"combust":false},' +
  '{"planet":"jupiter","sign":2,"house":5,"degree":9.7,"nakshatra":5,"pada":1,"dignity":"enemy","retrograde":true,"combust":false},' +
  '{"planet":"venus","sign":9,"house":12,"degree":7.2,"nakshatra":20,"pada":4,"dignity":"friend","retrograde":true,"combust":true},' +
  '{"planet":"saturn","sign":8,"house":11,"degree":23.6,"nakshatra":19,"pada":4,"dignity":"neutral","retrograde":false,"combust":true},' +
  '{"planet":"rahu","sign":9,"house":12,"degree":24,"nakshatra":22,"pada":1,"dignity":"friend","retrograde":true,"combust":false},' +
  '{"planet":"ketu","sign":3,"house":6,"degree":24,"nakshatra":8,"pada":3,"dignity":"enemy","retrograde":true,"combust":false}],' +
  '"manglik":"mild","kaalSarp":false,"yogas":["ruchaka"],"dasha":{"maha":{"lord":"rahu","until":"2041-03-31"},"antar":{"lord":"jupiter","until":"2028-05-06"},' +
  '"pratyantar":{"lord":"ketu","until":"2027-02-16"}},"upcoming":[],"saturn":{"phase":"ashtama","from":"2034-07","to":"2041-09"},' +
  '"transits":[{"planet":"saturn","sign":11,"moonHouse":8,"lagnaHouse":2}],"focus":{"topic":"career","verdict":"strong","windows":[]},"day":null}}'
try {
  $reply = Invoke-RestMethod -Method Post -Uri $api -ContentType 'application/json' -Body $sample -TimeoutSec 40
  if ($reply.answer) { Write-Host "`nSample answer from $($reply.model):`n$($reply.answer)" -ForegroundColor Cyan }
  else { Write-Host "Unexpected reply: $($reply | ConvertTo-Json -Compress)" -ForegroundColor Yellow }
} catch {
  Write-Host "The sample question failed: $($_.Exception.Message). Try again in a minute." -ForegroundColor Yellow
}
