#!/usr/bin/env bash
# SOURCE_TREES:
# Source-only shell portability for Git Bash on Windows.
#
# Windows Python writes CRLF to a pipe, so `read` in these scripts would keep a
# trailing CR on every line Python prints. On Windows only, `python3` becomes a
# function that drops CR at line endings and keeps its exit status; `export -f`
# carries it into child bash scripts. Repository text is LF (.gitattributes).
case "${OSTYPE:-}" in
  msys* | cygwin* | win32*)
    export PYTHONUTF8=1
    python3() {
      command python "$@" | sed 's/\r$//'
      return "${PIPESTATUS[0]}"
    }
    export -f python3
    ;;
esac
