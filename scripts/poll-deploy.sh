#!/usr/bin/env bash
set -euo pipefail
umask 077
exec 8>"$HOME/.colmenero-poll.lock"
flock -n 8 || exit 0
repo=$(cd -- "$(dirname -- "$0")/.." && pwd -P)
command -v git >/dev/null || export PATH="/usr/local/cpanel/3rdparty/bin:$PATH"
remote=https://github.com/ColmeneroAsesores/colmenero.co.git
api=https://api.github.com/repos/ColmeneroAsesores/colmenero.co
php=/usr/local/bin/php
git -C "$repo" fetch -q --no-tags "$remote" refs/heads/main
sha=$(git -C "$repo" rev-parse FETCH_HEAD)
[[ "$sha" =~ ^[a-f0-9]{40}$ ]]
if [[ -f "$HOME/public_html/colmenero-release.txt" && "$(cat "$HOME/public_html/colmenero-release.txt")" == "$sha" ]]; then exit 0; fi
curl_gh() { curl --proto '=https' -fsS --max-time 30 -H 'Accept: application/vnd.github+json' -H 'X-GitHub-Api-Version: 2022-11-28' "$1"; }
run=$(curl_gh "$api/actions/workflows/deploy.yml/runs?branch=main&event=push&head_sha=$sha&per_page=1" | "$php" -r '
  $d=json_decode(stream_get_contents(STDIN),true);
  $r=$d["workflow_runs"][0]??[];
  if (($r["head_sha"]??"")===$argv[1] && ($r["event"]??"")==="push" && ($r["head_branch"]??"")==="main") echo (int)$r["id"];
' -- "$sha")
[[ "$run" =~ ^[0-9]+$ ]] || exit 0
ok=$(curl_gh "$api/actions/runs/$run/jobs?per_page=50" | "$php" -r '
  $d=json_decode(stream_get_contents(STDIN),true);
  foreach (($d["jobs"]??[]) as $j) if ($j["name"]==="validar" && $j["conclusion"]==="success") { echo "yes"; break; }
')
[[ "$ok" == yes ]] || exit 0
latest=$(git ls-remote "$remote" refs/heads/main | cut -f1)
[[ "$latest" == "$sha" ]] || exit 0
git -C "$repo" show "$sha:scripts/deploy-cpanel.sh" | bash -s -- "$repo" "$sha"
printf '%s publicado %s\n' "$(date -Is)" "$sha"
