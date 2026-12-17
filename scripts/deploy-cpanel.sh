#!/usr/bin/env bash
set -euo pipefail
umask 022
repo=${1:?Repositorio}
sha=${2:?Revisión}
[[ "$sha" =~ ^[a-f0-9]{40}$ ]]
target="$HOME/public_html"
[[ -d "$target" && ! -L "$target" ]]
command -v git >/dev/null || export PATH="/usr/local/cpanel/3rdparty/bin:$PATH"
exec 9>"$HOME/.colmenero-deploy.lock"
flock 9
paths=()
for item in index.html aviso-de-privacidad.html terminos-y-condiciones.html robots.txt sitemap.xml apps assets css estrategia favicon js los-amigos media mogoove obra proyectos sobre-jorge tienda; do
  if git -C "$repo" cat-file -e "$sha:$item"; then paths+=("$item"); fi
done
git -C "$repo" cat-file -e "$sha:index.html"
git -C "$repo" cat-file -e "$sha:obra/index.html"
git -C "$repo" ls-tree -r "$sha" -- "${paths[@]}" | awk '$1 == 120000 || $1 == 160000 { print "Ruta no publicable: " $0 > "/dev/stderr"; bad=1 } END { exit bad }'
files=()
while IFS= read -r -d '' file; do
  case "$file" in .*|*/.*) continue ;; esac
  files+=("$file")
done < <(git -C "$repo" ls-tree -r --name-only -z "$sha" -- "${paths[@]}")
(( ${#files[@]} > 0 ))
tmp=$(mktemp)
marker=$(mktemp "$target/.colmenero-release.XXXXXXXX")
trap 'rm -f -- "$tmp" "$marker"' EXIT
git -C "$repo" archive --format=tar --output="$tmp" "$sha" -- "${files[@]}"
tar --extract --file="$tmp" --directory="$target" --no-same-owner --no-overwrite-dir
printf '%s\n' "$sha" > "$marker"
chmod 0644 "$marker"
mv -f -- "$marker" "$target/colmenero-release.txt"
