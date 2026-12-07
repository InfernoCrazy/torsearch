Set WshShell = CreateObject("WScript.Shell")
WshShell.Run """C:\Program Files\nodejs\node.exe"" ""F:\!Test AI\Torsearch\node_modules\vite\bin\vite.js""", 0, False
WScript.Sleep 4000
WshShell.Run """F:\!Test AI\Torsearch\node_modules\electron\dist\electron.exe"" .", 0, False
