; Fecha o app antes de instalar (atualização sobre versão existente)
!macro customInstall
  ExecWait `taskkill /F /IM "Elitte Certificados.exe" /T`
!macroend

; Fecha o app antes de desinstalar e garante remoção completa
!macro customUnInstall
  ExecWait `taskkill /F /IM "Elitte Certificados.exe" /T`
  Sleep 500
  RMDir /r "$INSTDIR"
!macroend
