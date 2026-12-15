#!/usr/bin/env bash
set -euo pipefail

# 사용법:
#   ./deploy-images/build.sh <image_name> [tag] [output_tar]
#
# 예)
#   ./deploy-images/build.sh gitsop-web v1.2.3
#   ./deploy-images/build.sh gitsop-web v1.2.3 ./deploy-images/gitsop-web_v1.2.3_amd64.tar
#
# 기본값:
#   tag: latest
#   output_tar: ./deploy-images/<image>_<tag>_amd64.tar

IMAGE_NAME="${1:-}"
TAG="${2:-latest}"

if [[ -z "${IMAGE_NAME}" ]]; then
  echo "Usage: $0 <image_name> [tag] [output_tar]"
  exit 1
fi

OUTPUT_TAR="${3:-./${IMAGE_NAME}_${TAG}_amd64.tar}"

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
CONTEXT_DIR="${PROJECT_ROOT}"

PLATFORM="linux/amd64"

# base image 설정 (루트 Dockerfile이 FROM solgit-node20-alpine 을 사용 중)
BASE_IMAGE_NAME="gitsop-node20-alpine"
BASE_IMAGE_TAG="latest"
BASE_FULL_TAG="${BASE_IMAGE_NAME}:${BASE_IMAGE_TAG}"
BASE_DOCKERFILE_PATH="${PROJECT_ROOT}/deploy-images/Dockerfile.base"
OUTPUT_BASE_TAR="gitsop-node20-alpine_amd64.tar"

# 실제 앱 Dockerfile (현 디렉토리 = 프로젝트 루트의 Dockerfile)
APP_DOCKERFILE_PATH="${PROJECT_ROOT}/deploy-images/Dockerfile"

mkdir -p "$(dirname "${OUTPUT_TAR}")"
FULL_TAG="${IMAGE_NAME}:${TAG}"

echo "==> Step 1) Ensure base image exists: ${BASE_FULL_TAG}"
if ! docker image inspect "${BASE_FULL_TAG}" >/dev/null 2>&1; then
  echo "Base image not found locally. Building base image (${PLATFORM}) ..."
  docker build \
    --platform "${PLATFORM}" \
    -f "${BASE_DOCKERFILE_PATH}" \
    -t "${BASE_FULL_TAG}" \
    "${CONTEXT_DIR}"

    docker save -o "${OUTPUT_BASE_TAR}" "${BASE_FULL_TAG}"
else
  echo "Base image already exists locally."
fi

echo
echo "==> Step 2) Build app image using ${APP_DOCKERFILE_PATH}"
echo "Building (${PLATFORM}) -> ${FULL_TAG}"
docker build \
  --platform "${PLATFORM}" \
  -f "${APP_DOCKERFILE_PATH}" \
  -t "${FULL_TAG}" \
  "${CONTEXT_DIR}"

echo
echo "==> Step 3) Export image to tar -> ${OUTPUT_TAR}"
docker save -o "${OUTPUT_TAR}" "${FULL_TAG}"

echo "Done."
echo "Load later with:"
echo "  docker load -i ${OUTPUT_TAR}"
