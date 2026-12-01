# School API Console

School API Console is a lightweight browser-based frontend for exercising the
School Management REST API. It provides a request builder for listing,
retrieving, creating, and deleting student records, then displays the HTTP
status, route, response time, and JSON response in a dedicated results panel.

The frontend is built with plain HTML, CSS, and JavaScript, and is served by
NGINX in a small Alpine Linux container. It has no build step or application
framework dependencies.

## Features

- List all students
- Retrieve one student by ID
- Create a student with a JSON request body
- Delete a student by ID
- Load a sample POST request body
- Execute requests with the button or `Ctrl`/`Cmd` + `Enter`
- View HTTP status, elapsed time, and formatted JSON responses
- Test connectivity through each API service health endpoint

## API endpoints

The frontend determines the API host from the browser's current hostname and
uses separate ports for each operation:

| Operation | Browser URL | Request |
| --- | --- | --- |
| Get all students | `http://<hostname>:5002` | `GET /students` |
| Get one student | `http://<hostname>:5001` | `GET /students/:id` |
| Create a student | `http://<hostname>:5003` | `POST /students` |
| Delete a student | `http://<hostname>:5004` | `DELETE /students/:id` |

The create operation accepts JSON in this form:

```json
{
  "name": "Amina Yusuf",
  "email": "amina@example.com",
  "grade": 8
}
```

The API services must be running and accessible from the browser. The frontend
also assumes that they allow browser requests from the frontend origin.

## Run locally

Serve the files with any static web server, for example:

```sh
python3 -m http.server 8080 --directory app
```

Then open <http://localhost:8080>. Serving the app through HTTP is required
when making browser requests to the API services; opening `index.html`
directly as a local file may not work consistently.

## Run with Docker

Build the image from the repository root:

```sh
docker build -t school-api-console ./app
```

Start the web server:

```sh
docker run --rm -p 8080:80 school-api-console
```

Open <http://localhost:8080>. The container exposes the frontend on port `80`
inside the container and maps it to port `8080` on the host.

## Project structure

```text
app/
├── Dockerfile    # NGINX container image
├── index.html    # Console layout and controls
├── app.js        # API routing and request handling
└── styles.css    # Responsive application styling
```

## Development notes

- The frontend uses the HTTPS protocol for API calls when it itself is loaded
  over HTTPS; otherwise it uses HTTP.
- API hostnames are resolved to `window.location.hostname`, so local Docker or
  VM deployments should be opened on a hostname that can reach ports 5001–5004.
- This repository contains the frontend only. The backend services and their
  health, validation, and data persistence behavior must be provided separately.