# DevOps-Project

## Run the frontend in Docker

Build the image from the repository root:

```sh
docker build -t school-api-console ./app
```

Start the web server on port 8080:

```sh
docker run --rm -p 8080:80 school-api-console
```

Open <http://localhost:8080>. The image serves only the frontend; the API
services must also be running and reachable by the browser on ports 5001-5004.