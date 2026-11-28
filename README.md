# deploy-demo

A minimal, zero-build static website for testing static hosting and deployment workflows.

## Project Structure

- `index.html` — Landing page with runtime checks (CSS/JS loading, host, path, protocol, interactive test)
- `about.html` — Secondary page to verify multi-page relative navigation
- `404.html` — Self-contained custom 404 error page
- `styles.css` — Responsive light/dark stylesheet
- `script.js` — Client-side diagnostics and UI controls
- `favicon.svg` — Vector site icon
- `robots.txt` — Search crawler rules
- `.nojekyll` — Tells GitHub Pages to serve files directly without Jekyll processing
- `Dockerfile` — Lightweight `nginx:stable-alpine` container image exposing port `80`
- `nginx.conf` — Nginx server config with custom `404.html` routing, `/health` check, and gzip
- `.dockerignore` — Excludes repo metadata and docs from the Docker build context

## Local Preview

Serve the repository folder over HTTP bound to `127.0.0.1` (use another port such as `5500` if `8080` is already in use):

```bash
python -m http.server 8080 -b 127.0.0.1
```

Then open `http://127.0.0.1:8080` (or `http://localhost:8080`) in your browser—avoid opening `http://[::]:8080/` directly, as `::` is a listen-only address.

## Running with Docker

Build and run the container locally (maps container port `80` to host port `8080`):

```bash
docker build -t deploy-demo .
docker run -d --name deploy-demo -p 8080:80 deploy-demo
```

Verify in your browser or terminal:
- Site: `http://127.0.0.1:8080`
- Health check: `http://127.0.0.1:8080/health` (returns `200 OK`)
- Custom 404: `http://127.0.0.1:8080/non-existent-page` (returns HTTP `404` with `404.html`)

## Deploying on AWS (Free Tier)

### Option 1: EC2 Free Tier (`t2.micro` / `t3.micro`) — Recommended for Docker Free Tier

1. Launch an **Amazon Linux 2023** EC2 instance using a Free Tier eligible instance type (`t2.micro` or `t3.micro`, keeping EBS storage at or below `30 GB`).
2. In the instance **Security Group**, allow inbound **SSH (22)** from your IP and **HTTP (80)** from `0.0.0.0/0`.
3. SSH into the instance, install Docker & Git, clone your repo, and run the container on port `80`:

```bash
sudo dnf update -y
sudo dnf install -y docker git
sudo systemctl enable --now docker
sudo usermod -aG docker ec2-user
# Log out and back in (or run: newgrp docker)

git clone https://github.com/Abhi23ram/deploy-demo.git
cd deploy-demo
docker build -t deploy-demo .
docker run -d --name deploy-demo --restart unless-stopped -p 80:80 deploy-demo
```

4. Open `http://<EC2_PUBLIC_IP>` in your browser.
5. Set a **$0 / low-threshold AWS Billing Budget** alert in the AWS console, and terminate/stop the instance when you are finished testing.

> **Note on other AWS container services:** Amazon **ECR** offers 500 MB/month free private storage for 12 months, whereas **ECS Fargate** and **AWS App Runner** are billed per vCPU/memory usage (not covered by the standard 12-month EC2 Free Tier unless you have promotional credits).

### Option 2: Static Hosts (Zero Server Management)

Because all assets use relative paths and require no build step, push this repository to GitHub and connect it to any static host:

- **GitHub Pages**: Repository **Settings → Pages → Build and deployment → Deploy from a branch** (`main` / `/(root)`).
- **Cloudflare Pages / Netlify / Vercel**: Import the GitHub repository with an empty build command and `/` (root) as the publish/output directory.
