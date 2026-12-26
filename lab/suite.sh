#!/bin/bash
# in lib/: the suite of main, the new tests against the old code, the suite of the fix
cd lib || exit 1; node --version
echo "::group::1 main as it is"; git checkout -q origin/main -- lib test; npx tap; echo "RESULT main: exit $?"; echo "::endgroup::"
echo "::group::2 new tests, old code"; git checkout -q origin/fix-short-write -- test; npx tap --no-check-coverage test/integration.js; echo "RESULT new tests with old code: exit $?"; echo "::endgroup::"
echo "::group::3 the fix"; git checkout -q origin/fix-short-write -- lib test; npx tap; rc=$?; echo "RESULT fix: exit $rc"; echo "::endgroup::"
if [ "$RUNNER_OS" = Windows ]; then # main's integration tests stop half way on Windows, so run the new ones alone
  git checkout -q origin/main -- lib; npx tap --no-check-coverage -g '/setup|short writes|half way/' test/integration.js; echo "RESULT windows, new tests alone, old code: exit $?"
  git checkout -q origin/fix-short-write -- lib; npx tap --no-check-coverage -g '/setup|short writes|half way/' test/integration.js; echo "RESULT windows, new tests alone, fix: exit $?"
fi
exit $rc
