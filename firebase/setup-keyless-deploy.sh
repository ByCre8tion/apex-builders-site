#!/usr/bin/env bash
# One time setup, run in Cloud Shell on Jason's account.
# Lets GitHub Actions in ByCre8tion/apex-builders-site deploy Firebase Hosting with no key file.
set -u
P=apex-builders-website
R=ByCre8tion/apex-builders-site
SA=github-deploy@$P.iam.gserviceaccount.com
PN=$(gcloud projects describe $P --format='value(projectNumber)')
gcloud services enable iamcredentials.googleapis.com sts.googleapis.com firebasehosting.googleapis.com cloudresourcemanager.googleapis.com --project $P
gcloud iam service-accounts describe $SA --project $P >/dev/null 2>&1 || \
  gcloud iam service-accounts create github-deploy --display-name="GitHub deploy" --project $P
gcloud iam workload-identity-pools describe github --location=global --project $P >/dev/null 2>&1 || \
  gcloud iam workload-identity-pools create github --location=global --display-name=GitHub --project $P
gcloud iam workload-identity-pools providers describe apex-site --location=global --workload-identity-pool=github --project $P >/dev/null 2>&1 || \
  gcloud iam workload-identity-pools providers create-oidc apex-site --location=global --workload-identity-pool=github \
    --issuer-uri=https://token.actions.githubusercontent.com \
    --attribute-mapping="google.subject=assertion.sub,attribute.repository=assertion.repository" \
    --attribute-condition="assertion.repository=='$R'" --project $P
sleep 5
for r in roles/firebasehosting.admin roles/serviceusage.serviceUsageConsumer; do
  gcloud projects add-iam-policy-binding $P --member=serviceAccount:$SA --role=$r --condition=None --quiet >/dev/null && echo "granted $r"
done
gcloud iam service-accounts add-iam-policy-binding $SA --role=roles/iam.workloadIdentityUser \
  --member="principalSet://iam.googleapis.com/projects/$PN/locations/global/workloadIdentityPools/github/attribute.repository/$R" \
  --project $P >/dev/null && echo "bound repo"
echo "SETUP DONE provider=projects/$PN/locations/global/workloadIdentityPools/github/providers/apex-site"
