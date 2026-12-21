#!/bin/bash

# No ejecutar si el idle está deshabilitado
if grep -q "disabled" "$HOME/.cache/idle_enabled"; then
    echo "Screensaver deshabilitado, no se bloqueará"
    exit
fi

# No lanzar si ya está corriendo
pidof hyprlock && exit

hyprlock &
LOCK=$!

# Interferencia de TV vieja sobre el fondo; se apaga al desbloquear
"$HOME/.config/hypr/scripts/lock-glitch.sh" "$LOCK" &
GLITCH=$!

wait "$LOCK"
kill "$GLITCH" 2>/dev/null
wait "$GLITCH" 2>/dev/null
