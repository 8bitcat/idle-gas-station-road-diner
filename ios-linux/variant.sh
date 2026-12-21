# Varianten för bygget i WSL (kopierat från mobilfabriken/ios-linux, 2026-12-13). Road Diner har bara en variant.
#   . ios-linux/variant.sh [roaddiner]     sätter VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
# APPNAMN = SwiftPM-produkten (körbara filen, modulen, ~/xt/<APPNAMN>, ~/xt/ut/<APPNAMN>.ipa).
# APPID = appens Apple ID i App Store Connect.
VARIANT=${1:-roaddiner}
case "$VARIANT" in
  roaddiner) APPNAMN=RoadDiner; BUNDLE=io.eightbitcat.idlegasstationroaddiner; APPID=6850287089; NAMN="Road Diner"; SCHEMA=roaddiner ;;
  *) echo "okänd variant «$VARIANT» (roaddiner)" >&2; return 1 2>/dev/null || exit 1 ;;
esac
export VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
