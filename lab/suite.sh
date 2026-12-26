#!/bin/bash
# in lib/: the suite of main, the new tests against the old code, the suite of the fix
cd lib || exit 1; node --version
echo "::group::1 main as it is"; git checkout -q origin/main -- lib test; npx tap; echo "RESULT main: exit $?"; echo "::endgroup::"
echo "::group::2 new tests, old code"; git checkout -q origin/fix-short-write -- test; npx tap --no-check-coverage test/integration.js; echo "RESULT new tests with old code: exit $?"; echo "::endgroup::"
echo "::group::3 the fix"; git checkout -q origin/fix-short-write -- lib test; npx tap; rc=$?; echo "RESULT fix: exit $rc"; echo "::endgroup::"
exit $rc
