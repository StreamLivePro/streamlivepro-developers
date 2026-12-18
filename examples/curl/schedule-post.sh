#!/usr/bin/env bash
# Schedule a ready clip (clip_...) on several channels (dest_... ids from /connections).
# usage: schedule-post.sh clip_... dest_a,dest_b "Title" 2026-12-24T18:00:00+02:00
set -eu
: "${SLP_API_KEY:?set SLP_API_KEY to your StreamLive Pro API key}"
CLIP=$1; DESTS=$2; TITLE=$3; AT=$4
JSON_DESTS=$(printf '%s' "$DESTS" | awk -F, '{for(i=1;i<=NF;i++) printf "%s\"%s\"", (i>1?",":""), $i}')
curl -sS -X POST https://streamlivepro.io/api/v1/posts \
  -H "Authorization: Bearer $SLP_API_KEY" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: post-$CLIP-$AT" \
  -d "{\"clip_id\":\"$CLIP\",\"destination_ids\":[$JSON_DESTS],\"title\":\"$TITLE\",\"publish_at\":\"$AT\"}"
echo
