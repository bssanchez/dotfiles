#!/bin/bash
# Interferencia de TV vieja mientras hyprlock está abierto.
# Uso: lock-glitch.sh <pid de hyprlock>   (lo lanza lockscreen.sh)
#
# Enciende un shader de Hyprland en ráfagas cortas. No recargar el fondo de
# hyprlock con SIGUSR2 para esto: hyprlock 0.9.8 se cae si se repite.

PID=$1
SRC="$HOME/.config/hypr/shaders/lock-glitch.frag"
TMP="$XDG_RUNTIME_DIR/lock-glitch.frag"
MIN=${MIN:-15} MAX=${MAX:-40}   # segundos entre ráfagas
active=

locked() { [ "$(cat "/proc/$PID/comm" 2>/dev/null)" = hyprlock ]; }
# Espera interrumpible, para cortar la ráfaga al instante al desbloquear
pause() { sleep "$1" & wait $!; }
shader() {
    hyprctl eval "hl.config({ decoration = { screen_shader = '$1' }, debug = { damage_tracking = $2 } })" >/dev/null
}
on() { active=1; shader "$TMP" 0; }   # "time" en un shader exige damage_tracking = 0
off() { [ -n "$active" ] && shader "" 2; active=; }

trap 'off; kill $(jobs -p) 2>/dev/null; rm -f "$TMP"' EXIT
trap 'exit 0' TERM INT HUP

while :; do
    pause $((RANDOM % (MAX - MIN + 1) + MIN))
    locked || exit 0
    hyprctl monitors | grep -q 'dpmsStatus: 1' || continue

    # 1 de cada 4 es fuerte; SEED cambia el patrón de cada ráfaga
    if [ $((RANDOM % 4)) -eq 0 ]; then
        power=1.0 len=0.9
    else
        power=0.5 len=0.$((RANDOM % 4 + 4))
    fi
    sed "s/STRENGTH/$power/; s/SEED/$((RANDOM % 400 + 1)).0/" "$SRC" > "$TMP"
    on
    pause "$len"
    off
done
