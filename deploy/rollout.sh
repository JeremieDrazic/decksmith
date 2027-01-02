#!/usr/bin/env bash
# Deploys the images tagged IMAGE_TAG (read from .env by compose) with no cut.
#
# Runs on the server, in ~/apps/decksmith, next to compose.yml and .env. The deploy workflow copies
# both files there and calls this script; it can be rehearsed on any machine with Docker.
#
# `docker compose up -d` alone replaces a container by stopping it first: the API was unreachable
# for the whole migration plus its first health check. Here, for each service a browser reaches:
#
#   1. a container of the new version starts next to the running one;
#   2. the script waits until Docker reports it healthy (Traefik routes to it from then on);
#   3. the old container is drained: marked unhealthy while it still answers, so Traefik stops
#      sending it requests;
#   4. only then is it stopped.
#
# If the new container never becomes healthy it is removed, the old one keeps serving, and the
# deploy fails: a version that does not start never takes traffic.
set -euo pipefail

# Services routed by Traefik that must not be cut, in the order they are replaced: the API first,
# so the new web server never meets an older API.
readonly ROLLED_SERVICES=(api web)
readonly HEALTH_TIMEOUT_S=120
# The file the health checks of compose.yml look for (see `x-rollout-health` there).
readonly DRAIN_FLAG=/tmp/draining
readonly DRAIN_TIMEOUT_S=60
# Traefik applies a change it hears from Docker within 2 s (its default throttle). Waited after a
# container turns unhealthy, before stopping it.
readonly PROXY_SETTLE_S=5

# Waits until Docker reports the container healthy. Fails after HEALTH_TIMEOUT_S, or at once if the
# container stopped.
wait_healthy() {
  local container=$1 waited=0 state
  while true; do
    state=$(docker inspect --format '{{.State.Status}}/{{.State.Health.Status}}' "$container")
    case "$state" in
      running/healthy) return 0 ;;
      running/*) ;;
      *) echo "rollout: $container is $state" >&2 && return 1 ;;
    esac
    if [ "$waited" -ge "$HEALTH_TIMEOUT_S" ]; then
      echo "rollout: $container is not healthy after ${HEALTH_TIMEOUT_S}s" >&2
      return 1
    fi
    sleep 1
    waited=$((waited + 1))
  done
}

# Takes a container out of Traefik's rotation while it still answers. A container started before
# the drain flag existed cannot be drained: it is stopped as before, with a cut of a second or two.
drain() {
  local container=$1 waited=0 health_check
  health_check=$(docker inspect --format '{{json .Config.Healthcheck}}' "$container")
  if [[ "$health_check" != *"$DRAIN_FLAG"* ]]; then
    echo "rollout: $container predates the drain flag, stopped without draining"
    return
  fi
  if ! docker exec "$container" touch "$DRAIN_FLAG"; then
    echo "rollout: $container cannot be drained (not running?), stopped without draining" >&2
    return
  fi
  until [ "$(docker inspect --format '{{.State.Health.Status}}' "$container")" = unhealthy ]; do
    if [ "$waited" -ge "$DRAIN_TIMEOUT_S" ]; then
      echo "rollout: $container is still healthy after ${DRAIN_TIMEOUT_S}s, stopped without draining" >&2
      return
    fi
    sleep 1
    waited=$((waited + 1))
  done
  sleep "$PROXY_SETTLE_S"
}

# Replaces the containers of one service with the new version, with no moment without a healthy one.
roll() {
  local service=$1 old new old_count
  old=$(docker compose ps --quiet "$service")
  if [ -z "$old" ]; then
    # Nothing is serving (first deploy, or the service was down): there is nothing to keep up.
    docker compose up --detach --no-deps "$service"
    return
  fi

  old_count=$(wc -l <<<"$old")
  docker compose up --detach --no-deps --no-recreate --scale "$service=$((old_count + 1))" "$service"
  new=$(docker compose ps --quiet "$service" | grep --invert-match --line-regexp --fixed-strings "$old" || true)
  if [ -z "$new" ]; then
    echo "rollout: no new $service container appeared" >&2
    exit 1
  fi

  if ! wait_healthy "$new"; then
    docker logs --tail 40 "$new" >&2 || true
    docker rm --force "$new" >/dev/null
    echo "rollout: the new $service did not start; the previous version keeps serving" >&2
    exit 1
  fi

  # Traefik hears of the new container within its throttle too: give it that before the old one
  # starts to leave.
  sleep "$PROXY_SETTLE_S"
  local container
  for container in $old; do
    drain "$container"
    docker stop "$container" >/dev/null
    docker rm "$container" >/dev/null
  done
  echo "rollout: $service replaced"
}

docker compose pull --quiet

# Migrations first, while the previous version still serves: a migration must therefore stay
# compatible with the version it replaces (add first, remove in a later deploy). A failed
# migration stops here, before anything is replaced.
docker compose up --no-deps --exit-code-from migrate migrate

for service in "${ROLLED_SERVICES[@]}"; do
  roll "$service"
done

# Everything else (worker, static sites, Redis): replaced in place. None of them is on the path of
# a page of the app. For the rolled services this is a no-op: they already run the new version.
docker compose up --detach --remove-orphans

# The web server must reach OUR API, at the version just deployed. On 2027-01-02 it was talking to
# another project's API and nothing failed: this is the check that would have.
expected=$(docker compose exec -T api node -e 'process.stdout.write(process.env.APP_VERSION ?? "")')
seen=$(docker compose exec -T web node -e '
  fetch(process.env.API_URL + "/api/version")
    .then(async (response) => process.stdout.write(response.status + " " + (await response.json()).version))
    .catch((error) => process.stdout.write("unreachable: " + error.message));
')
if [ "$seen" != "200 $expected" ]; then
  echo "rollout: the web server does not reach its API (expected \"200 $expected\", got \"$seen\")" >&2
  exit 1
fi
# And it must render a page: its health check only fetches a static file.
if ! docker compose exec -T web sh -c 'wget -qO /dev/null "http://127.0.0.1:$PORT/login"'; then
  echo "rollout: the web server does not render /login" >&2
  exit 1
fi
echo "rollout: done, web reaches API $expected"
