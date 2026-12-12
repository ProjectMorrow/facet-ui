# Security policy

## Reporting a vulnerability

Please do not open a public issue for a security problem.

1. Go to the **Security** tab of this repository.
2. Click **Report a vulnerability**.
3. Include the version or commit, your operating system, the steps to
   reproduce, and the impact you observed.

## Scope

This project is in the design stage and has no executable code. Once there is a
renderer, reports that matter most will be:

- any way for a document to run script, read data it was not given, or escape the
  renderer;
- any way for viewer context to leak information one viewer should not see;
- crashes or hangs caused by a malformed document.

## Status

This project is in the design stage and ships no executable code yet. This page
will be updated before the first release.
