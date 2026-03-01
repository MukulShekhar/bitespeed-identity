# Test script for /identify endpoint

Write-Host "=== Testing Bitespeed Identity API ===" -ForegroundColor Cyan
Write-Host ""

# Test 1: Basic test with email and phone
Write-Host "Test 1: Creating new contact with email and phone" -ForegroundColor Yellow
$body1 = @{
    email = "alice@example.com"
    phoneNumber = "+1111111111"
} | ConvertTo-Json

try {
    $response1 = Invoke-WebRequest -Uri "http://localhost:3000/identify" -Method POST -ContentType "application/json" -Body $body1 -UseBasicParsing
    Write-Host "✅ Success!" -ForegroundColor Green
    Write-Host ($response1.Content | ConvertFrom-Json | ConvertTo-Json -Depth 10)
} catch {
    Write-Host "❌ Error: $($_.Exception.Message)" -ForegroundColor Red
}
Write-Host ""

# Test 2: Same email, different phone (should link)
Write-Host "Test 2: Same email, different phone (should create secondary contact)" -ForegroundColor Yellow
$body2 = @{
    email = "alice@example.com"
    phoneNumber = "+2222222222"
} | ConvertTo-Json

try {
    $response2 = Invoke-WebRequest -Uri "http://localhost:3000/identify" -Method POST -ContentType "application/json" -Body $body2 -UseBasicParsing
    Write-Host "✅ Success!" -ForegroundColor Green
    Write-Host ($response2.Content | ConvertFrom-Json | ConvertTo-Json -Depth 10)
} catch {
    Write-Host "❌ Error: $($_.Exception.Message)" -ForegroundColor Red
}
Write-Host ""

# Test 3: Only email
Write-Host "Test 3: Only email (no phone)" -ForegroundColor Yellow
$body3 = @{
    email = "bob@example.com"
} | ConvertTo-Json

try {
    $response3 = Invoke-WebRequest -Uri "http://localhost:3000/identify" -Method POST -ContentType "application/json" -Body $body3 -UseBasicParsing
    Write-Host "✅ Success!" -ForegroundColor Green
    Write-Host ($response3.Content | ConvertFrom-Json | ConvertTo-Json -Depth 10)
} catch {
    Write-Host "❌ Error: $($_.Exception.Message)" -ForegroundColor Red
}
Write-Host ""

# Test 4: Only phone
Write-Host "Test 4: Only phone (no email)" -ForegroundColor Yellow
$body4 = @{
    phoneNumber = "+3333333333"
} | ConvertTo-Json

try {
    $response4 = Invoke-WebRequest -Uri "http://localhost:3000/identify" -Method POST -ContentType "application/json" -Body $body4 -UseBasicParsing
    Write-Host "✅ Success!" -ForegroundColor Green
    Write-Host ($response4.Content | ConvertFrom-Json | ConvertTo-Json -Depth 10)
} catch {
    Write-Host "❌ Error: $($_.Exception.Message)" -ForegroundColor Red
}
Write-Host ""

Write-Host "=== Testing Complete ===" -ForegroundColor Cyan
