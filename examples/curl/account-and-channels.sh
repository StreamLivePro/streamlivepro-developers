#!/usr/bin/env bash
# Account, plan and usage, then the connected channels with their destination ids.
set -eu
: "${SLP_API_KEY:?set SLP_API_KEY to your StreamLive Pro API key}"
API=https://streamlivepro.io/api/v1
curl -sS "$API/me" -H "Authorization: Bearer $SLP_API_KEY"; echo
curl -sS "$API/connections" -H "Authorization: Bearer $SLP_API_KEY"; echo
