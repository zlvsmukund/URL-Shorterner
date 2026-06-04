param(
  [string]$SubscriptionId = "c2fa40f5-6ea4-4b62-9dd9-820aa857dd6a",
  [string]$ResourceGroupName = "tinylink-rg",
  [string]$Location = "eastus2",
  [string]$EnvironmentName = "prod"
)

Write-Host "Tinylink Azure Deployment Script"
Write-Host "=================================="

# Ensure Azure CLI is in PATH
$env:PATH += ";C:\Program Files\Microsoft SDKs\Azure\CLI2\wbin"

# Step 1: Set subscription
Write-Host "`nStep 1: Setting Azure subscription..."
az account set --subscription $SubscriptionId
if ($LASTEXITCODE -ne 0) {
  Write-Host "Error: Failed to set subscription"
  exit 1
}
Write-Host "✓ Subscription set to $SubscriptionId"

# Step 2: Create resource group
Write-Host "`nStep 2: Creating resource group..."
az group create --name $ResourceGroupName --location $Location
if ($LASTEXITCODE -ne 0) {
  Write-Host "Error: Failed to create resource group"
  exit 1
}
Write-Host "✓ Resource group created: $ResourceGroupName"

# Step 3: Validate bicep
Write-Host "`nStep 3: Validating Bicep template..."
az bicep build --file "main.bicep"
if ($LASTEXITCODE -ne 0) {
  Write-Host "Error: Bicep validation failed"
  exit 1
}
Write-Host "✓ Bicep template is valid"

# Step 4: Deploy infrastructure
Write-Host "`nStep 4: Deploying Azure infrastructure..."
az deployment group create --resource-group $ResourceGroupName --template-file "main.bicep" --parameters "main.parameters.json" --parameters location=$Location environmentName=$EnvironmentName subscriptionId=$SubscriptionId resourceGroupName=$ResourceGroupName
if ($LASTEXITCODE -ne 0) {
  Write-Host "Error: Infrastructure deployment failed"
  exit 1
}
Write-Host "✓ Infrastructure deployed successfully"

# Step 5: Get deployment outputs
Write-Host "`nStep 5: Retrieving deployment outputs..."
$outputs = az deployment group show --resource-group $ResourceGroupName --name "main" --query "properties.outputs" -o json | ConvertFrom-Json

$appServiceName = $outputs.appServiceName.value
$appServiceUrl = $outputs.appServiceUrl.value

Write-Host "`nDeployment Complete!"
Write-Host "=================================="
Write-Host "App Service Name: $appServiceName"
Write-Host "App Service URL: $appServiceUrl"
Write-Host "=================================="
