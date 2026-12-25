// Website + API (encrypted backup and AI Ask): a Free Static Web App (managed Functions) and a locally redundant
// storage account. App settings are set by deploy.ps1 and set-ai-keys.ps1, which keep the others in place.
@minLength(3)
@maxLength(16)
param name string = 'nakshatra'
param location string = 'eastasia'
@description('Region of the website and its API. Groq refuses requests from East Asia (Hong Kong); West Europe is closed to new sites.')
param siteLocation string = 'eastus2'
@description('Gets an email if this resource group costs even 1 unit of your billing currency. Empty skips it.')
param alertEmail string = ''
param budgetStart string = utcNow('yyyy-MM-01')

var suffix = uniqueString(resourceGroup().id)

resource budget 'Microsoft.Consumption/budgets@2023-05-01' = if (!empty(alertEmail)) {
  name: '${name}-budget'
  properties: {
    category: 'Cost'
    amount: 1
    timeGrain: 'Monthly'
    timePeriod: { startDate: budgetStart }
    notifications: {
      reached: { enabled: true, operator: 'GreaterThanOrEqualTo', threshold: 100, contactEmails: [ alertEmail ] }
    }
  }
}

resource storage 'Microsoft.Storage/storageAccounts@2023-05-01' = {
  name: take('st${toLower(name)}${suffix}', 24)
  location: location
  sku: { name: 'Standard_LRS' }
  kind: 'StorageV2'
  properties: {
    minimumTlsVersion: 'TLS1_2'
    supportsHttpsTrafficOnly: true
    allowBlobPublicAccess: false
  }

  resource blobs 'blobServices' = {
    name: 'default'
    properties: {
      // No soft delete: when a user deletes a backup, it must really be gone.
      deleteRetentionPolicy: { enabled: false }
    }

    resource backups 'containers' = {
      name: 'backups'
    }
  }

  // Reported AI answers are reviewed, then deleted after six months.
  resource lifecycle 'managementPolicies' = {
    name: 'default'
    properties: {
      policy: {
        rules: [
          {
            name: 'expire-reports'
            type: 'Lifecycle'
            enabled: true
            definition: {
              filters: { blobTypes: [ 'blockBlob' ], prefixMatch: [ 'reports/' ] }
              actions: { baseBlob: { delete: { daysAfterModificationGreaterThan: 180 } } }
            }
          }
        ]
      }
    }
  }
}

resource site 'Microsoft.Web/staticSites@2024-04-01' = {
  name: '${name}-${siteLocation}'
  location: siteLocation
  sku: { name: 'Free', tier: 'Free' }
  properties: {}
}

output siteName string = site.name
output url string = 'https://${site.properties.defaultHostname}'
output storageAccount string = storage.name
