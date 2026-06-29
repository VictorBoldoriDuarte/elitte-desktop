; ── Verifica versão anterior antes de instalar ──
!macro customHeader
  !system "echo ''"
!macroend

!macro customInstall
  ; Fecha o app se estiver rodando
  ExecWait `taskkill /F /IM "Elitte Certificados.exe" /T`
!macroend

!macro preInit
  ; Verifica se já existe uma instalação
  ReadRegStr $0 HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\{${APP_ID}}" "DisplayVersion"
  ${If} $0 != ""
    MessageBox MB_YESNO|MB_ICONQUESTION "O sistema Elitte Certificados versão $0 já está instalado.$\n$\nDeseja atualizar para a versão ${VERSION}?$\n$\nSeus dados serão preservados." IDYES continueInstall
      Abort
    continueInstall:
  ${EndIf}

  ; Verifica se o app está rodando
  FindWindow $1 "" "Elitte Certificados"
  ${If} $1 != 0
    MessageBox MB_OKCANCEL|MB_ICONEXCLAMATION "O Elitte Certificados está aberto.$\n$\nClique OK para fechar e continuar a instalação." IDOK closeApp
      Abort
    closeApp:
      ExecWait `taskkill /F /IM "Elitte Certificados.exe" /T`
      Sleep 1000
  ${EndIf}
!macroend

; ── Desinstalação ──
!macro customUnInstall
  ExecWait `taskkill /F /IM "Elitte Certificados.exe" /T`
  Sleep 500
  RMDir /r "$INSTDIR"
!macroend
