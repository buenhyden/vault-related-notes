#!/usr/bin/env bash
# SOURCE_TREES:
# Source-only shell portability for Git Bash on Windows.
#
# Windows Python writes CRLF to a pipe, so `read` in these scripts would keep a
# trailing CR on every line Python prints. On Windows only, `python3` becomes a
# function that drops CR from its stdout and keeps its exit status; `export -f`
# carries it into child bash scripts. Repository text is LF (.gitattributes).
case "${OSTYPE:-}" in
  msys* | cygwin* | win32*)
    python3() {
      command python3 "$@" | tr -d '\r'
      return "${PIPESTATUS[0]}"
    }
    export -f python3
    ;;
esac
