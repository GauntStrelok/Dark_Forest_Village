# Dark Forest Village

A turn-based incremental browser game built with plain JavaScript, HTML, and CSS.

## Local server with Docker

Install Docker with Compose support and start its Linux container engine
(for example, Docker Desktop). From the project directory, run:

```sh
docker compose up --build -d
```

Open [http://localhost:8080](http://localhost:8080).

Compose mounts the HTML, JavaScript, CSS, and images read-only into Nginx.
Edit these files locally and refresh the browser to see changes; no rebuild is
needed. Rebuild after changing the Dockerfile or Nginx configuration.
The server is bound to the local machine only.

Use this HTTP URL rather than opening `index.html` directly: helpers and
constants use native ES modules, which require HTTP serving for local use.

Stop the server with:

```sh
docker compose down
```

To inspect server logs:

```sh
docker compose logs game
```

The Docker image also contains the game files, so it can run without source
mounts:

```sh
docker build -t dark-forest-village .
docker run --rm -p 127.0.0.1:8080:80 dark-forest-village
```

Use either Compose or the standalone container at a time on port 8080.
Game saves remain in browser storage, not the container. Keep using the same
browser and URL to retain access to the same saves; saves from another origin
can be transferred using the game's export/import controls.

## Gameplay tests

With Node.js 22 or newer installed locally:

```sh
npm ci
npm test
```

Tests include JavaScript type checking for migrated resource data modules using
a development-only TypeScript dependency. Run `npm run typecheck` for that check
alone. Docker serving requires no Node dependency installation or build step.
See [tests/README.md](tests/README.md) for coverage and test harness limitations.
