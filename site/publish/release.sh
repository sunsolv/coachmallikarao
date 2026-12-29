#!/bin/bash
# Puts the website's code as it is in this folder on the live site: bash publish/release.sh
# The updater (function.py) keeps this copy and uses it for every later Publish in the admin, so always release this way.
set -euo pipefail
cd "$(dirname "$0")/.."
export AWS_PROFILE=mallikarao AWS_REGION=ap-south-1
BUCKET=mallikarao-site-code-$(aws sts get-caller-identity --query Account --output text)
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
# Only files that belong to the site: nothing from .gitignore (.env, .secrets), and none of the admin or these scripts.
git ls-files -co --exclude-standard . | grep -vE '^(sanity|google|publish)/' | while read -r f; do [ -e "$f" ] && echo "$f"; done | zip -q -X "$T/site.zip" -@
(cd publish && zip -q -X "$T/function.zip" function.py)
aws lambda update-function-code --function-name mallikarao-publish --zip-file "fileb://$T/function.zip" --query LastUpdateStatus --output text
aws lambda wait function-updated --function-name mallikarao-publish
aws s3 cp --only-show-errors "$T/site.zip" "s3://$BUCKET/site.zip"
# Forgetting what was last built makes the updater build again.
aws s3 rm --only-show-errors "s3://$BUCKET/last.json"
aws lambda invoke --function-name mallikarao-publish --cli-read-timeout 90 "$T/out.json" --query FunctionError --output text
cat "$T/out.json"; echo
