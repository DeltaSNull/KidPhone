#!/usr/bin/env bash
# Installs one Playwright browser on a CI machine: install-browser.sh chromium|webkit
# It takes under a minute, but the download can hang: on 2026-12-22 one did until its job timed out, and that alone kept a
# finished version from being published. So each try gets three minutes, and there are three.
for try in 1 2 3; do
  timeout --kill-after=10 180 npx playwright install --with-deps "$1" && exit 0
  echo "::warning::Installing $1 failed or hung (try $try of 3)"
  sudo -n pkill apt-get || true
  sleep 5
done
exit 1
