param location string = resourceGroup().location
param environmentName string = 'prod'
param subscriptionId string = subscription().id
param resourceGroupName string = resourceGroup().name

var resourceToken = uniqueString(subscriptionId, resourceGroupName, location, environmentName)
var appServicePlanName = 'asp-${resourceToken}'
var appServiceName = 'app-${resourceToken}'

resource appServicePlan 'Microsoft.Web/serverfarms@2022-03-01' = {
  name: appServicePlanName
  location: location
  kind: 'linux'
  sku: {
    name: 'B1'
    tier: 'Basic'
    capacity: 1
  }
  properties: {
    reserved: true
  }
}

resource appService 'Microsoft.Web/sites@2022-03-01' = {
  name: appServiceName
  location: location
  kind: 'app,linux'
  properties: {
    serverFarmId: appServicePlan.id
    httpsOnly: true
    siteConfig: {
      linuxFxVersion: 'NODE|18-lts'
      alwaysOn: true
      http20Enabled: true
      minTlsVersion: '1.2'
      cors: {
        allowedOrigins: [
          '*'
        ]
        supportCredentials: false
      }
      appSettings: [
        {
          name: 'NEXT_PUBLIC_APP_URL'
          value: 'https://${appServiceName}.azurewebsites.net'
        }
        {
          name: 'NODE_ENV'
          value: 'production'
        }
      ]
    }
  }
}

output appServiceName string = appService.name
output appServiceUrl string = 'https://${appServiceName}.azurewebsites.net'
