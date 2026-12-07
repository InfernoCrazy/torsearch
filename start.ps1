$env:Path = "C:\Program Files\nodejs;" + $env:Path
Set-Location "F:\!Test AI\Torsearch"
Start-Process -FilePath "C:\Program Files\nodejs\node.exe" -ArgumentList "node_modules\vite\bin\vite.js" -WindowStyle Hidden
Start-Sleep -Seconds 4
$env:ELECTRON_RENDERER_URL = "http://localhost:5173"
Start-Process -FilePath "F:\!Test AI\Torsearch\node_modules\electron\dist\electron.exe" -ArgumentList "." -WindowStyle Hidden