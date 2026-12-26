#!/bin/bash
# cases.sh <folder on the small disk, or a normal folder for the limit> <space|limit|room> <lib>...
d=$1; how=$2; shift 2; here=$(cd "$(dirname "$0")" && pwd)
for lib in "$@"; do for api in callback promise sync; do for kind in string multibyte buffer; do
  rm -f "$d"/fill "$d"/file "$d"/file.*
  head -c 1000 /dev/zero | tr '\0' o > "$d/file"; sync -f "$d"
  if [ $how = space ]; then
    # fill everything, then give one 4096-byte block back
    dd if=/dev/zero of="$d/fill" bs=4096 status=none 2>/dev/null; sync -f "$d"
    s=$(stat -c %s "$d/fill"); s=$((s / 4096 * 4096)); truncate -s $((s - 4096)) "$d/fill"; sync -f "$d"
    printf 'free %s | ' "$(df -B1 --output=avail "$d" | tail -1 | tr -d ' ')"
  fi
  [ $how = limit ] && printf 'limit 5120 | '
  printf '%s | ' "$(basename "$(dirname "$lib")")"
  out=$( [ $how = limit ] && ulimit -f 5; exec node "$here/one.cjs" "$lib" $api $kind "$d" 2>/dev/null ); rc=$?
  if [ -z "$out" ]; then # the process was killed before it could report
    n=$(stat -c %s "$d/file"); out="$api | $kind | process ended by signal | $([ "$(tr -d o < "$d/file" | wc -c)" = 0 ] && [ $n = 1000 ] && echo OLD intact || echo "file $n bytes") | left over: $(ls "$d" | grep -c '^file\.')"
  fi
  echo "$out | exit $rc"
done; done; done
