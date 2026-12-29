"""Keeps the live website in step with the admin (Sanity).

AWS runs this once a minute. It asks Sanity which published entries there are and in which version. When that differs from
last time, it hands the saved copy of the website's code (site.zip) to Amplify, which builds and shows the site with the new words.
It has no web address and holds no password. Set up and updated by publish/release.sh.
"""
import base64, hashlib, json, os, urllib.error, urllib.parse, urllib.request

import boto3
from botocore.auth import SigV4Auth
from botocore.awsrequest import AWSRequest

REGION = os.environ["AWS_REGION"]
APP, ENV, BUCKET, PROJECT = (os.environ[k] for k in ("APP", "SITE_ENV", "BUCKET", "SANITY_PROJECT_ID"))
QUERY = '*[!(_id in path("drafts.**")) && !(_id in path("versions.**")) && !(_type match "sanity.*") && !(_type match "system.*")] | order(_id) {"k": _id + ":" + _rev}.k'
session = boto3.Session()
s3 = session.client("s3")


def published():
    """A short mark for everything that is published; it changes with every Publish."""
    url = f"https://{PROJECT}.apicdn.sanity.io/v2025-02-19/data/query/production?" + urllib.parse.urlencode({"query": QUERY})
    with urllib.request.urlopen(url, timeout=10) as res:
        entries = json.load(res)["result"]
    # Nothing at all means that something is wrong at Sanity, not that everything was deleted.
    if not entries:
        raise RuntimeError("Sanity returned no entries")
    return hashlib.sha256("\n".join(entries).encode()).hexdigest()


def amplify(method, path, body=None):
    data = json.dumps(body).encode() if body else b""
    request = AWSRequest(method, f"https://amplifygen3.{REGION}.api.aws{path}", data=data, headers={"Content-Type": "application/json"})
    SigV4Auth(session.get_credentials().get_frozen_credentials(), "amplifygen3", REGION).add_auth(request)
    try:
        with urllib.request.urlopen(urllib.request.Request(request.url, data or None, dict(request.headers), method=method), timeout=20) as res:
            return json.load(res)
    except urllib.error.HTTPError as error:
        raise RuntimeError(f"Amplify answered {error.code}: {error.read()[:300]}") from None


def rebuild():
    code = s3.get_object(Bucket=BUCKET, Key="site.zip")["Body"].read()
    digest = base64.b64encode(hashlib.sha256(code).digest()).decode()
    upload = amplify("POST", "/source-uploads", {"ZipUpload": {"Digest": digest}})
    urllib.request.urlopen(urllib.request.Request(upload["ZipUpload"]["UploadUrl"], code, {"Content-Type": "application/zip", "x-amz-checksum-sha256": digest}, method="PUT"), timeout=60).close()
    source = {"ManualUploadSource": {"SourceUploadId": upload["SourceUploadId"], "SourceType": "SOURCE_CODE"}}
    return amplify("POST", f"/apps/{APP}/environments/{ENV}/deployments", {"SourceConfig": source, "Description": "Published in the admin"})["DeploymentId"]


def handler(event, context):
    try:
        last = json.loads(s3.get_object(Bucket=BUCKET, Key="last.json")["Body"].read())
    except s3.exceptions.NoSuchKey:
        last = {}
    now, tries = published(), 1
    if now == last.get("mark"):
        if last.get("done"):
            return "nothing new"
        status = amplify("GET", f"/apps/{APP}/environments/{ENV}/deployments/{last['id']}")["Status"]
        if status in ("QUEUED", "IN_PROGRESS"):
            return "still building"
        # CANCELLED: a newer version was sent meanwhile, and it has the same words.
        if status in ("SUCCEEDED", "CANCELLED") or last["tries"] >= 3:
            if status not in ("SUCCEEDED", "CANCELLED"):
                print(f"GAVE UP after {last['tries']} tries; the site keeps its earlier version. Deployment {last['id']}: {status}")
            s3.put_object(Bucket=BUCKET, Key="last.json", Body=json.dumps({**last, "done": True}))
            return status
        tries = last["tries"] + 1
    deployment = rebuild()
    s3.put_object(Bucket=BUCKET, Key="last.json", Body=json.dumps({"mark": now, "id": deployment, "tries": tries, "done": False}))
    print(f"Rebuilding: {deployment}, try {tries}")
    return deployment
