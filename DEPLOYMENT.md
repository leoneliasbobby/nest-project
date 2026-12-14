# Deployment: GitHub Actions -> Amazon ECR -> EC2

Every push to `main` (or a manual **Run workflow**) runs [.github/workflows/deploy.yml](.github/workflows/deploy.yml):

1. **build**: builds `client/` and `server/` images in parallel and pushes them to ECR as
   `habit-tracker-frontend` / `habit-tracker-backend`, tagged with the commit SHA and `latest`.
   The ECR repositories are created automatically if they don't exist.
2. **deploy**: copies [docker-compose.prod.yml](docker-compose.prod.yml) to the EC2 instance over SSH,
   logs Docker in to ECR with a short-lived token, pulls the SHA-tagged images, restarts the stack,
   waits for healthchecks and smoke-tests `/api/health`.

```text
Browser --:80--> host Nginx --> 127.0.0.1:3000 frontend container (React app, proxies /api)
                                    --> backend :5000 --> mongodb :27017 (private Docker network)
```

## One-time setup

### 1. IAM user for GitHub Actions

Create an IAM user (programmatic access only) with this policy:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow", "Action": ["ecr:GetAuthorizationToken", "sts:GetCallerIdentity"], "Resource": "*" },
    {
      "Effect": "Allow",
      "Action": [
        "ecr:DescribeRepositories", "ecr:CreateRepository",
        "ecr:BatchCheckLayerAvailability", "ecr:BatchGetImage", "ecr:GetDownloadUrlForLayer",
        "ecr:InitiateLayerUpload", "ecr:UploadLayerPart", "ecr:CompleteLayerUpload", "ecr:PutImage"
      ],
      "Resource": "arn:aws:ecr:*:*:repository/habit-tracker-*"
    }
  ]
}
```

The EC2 instance needs **no** IAM role or AWS keys: the workflow passes it a 12-hour ECR login token.

### 2. EC2 instance

- **AMI:** Ubuntu 22.04 or 24.04 (`t3.small` or larger recommended).
- **Security group inbound:** `22` (SSH) and `80` (HTTP) from anywhere (plus `443` if enabling HTTPS).
  Do **not** open `5000` or `27017`.
- Use an **Elastic IP** so the address doesn't change on reboot.
- **Host Nginx** (port 80) proxies to the frontend container on `127.0.0.1:3000`. Create `/etc/nginx/sites-available/habit-tracker`:

  ```nginx
  server {
      listen 80 default_server;
      listen [::]:80 default_server;
      server_name _;

      client_max_body_size 1m;

      location / {
          proxy_pass http://127.0.0.1:3000;
          proxy_http_version 1.1;
          proxy_set_header Host $host;
          proxy_set_header X-Real-IP $remote_addr;
          proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
          proxy_set_header X-Forwarded-Proto $scheme;
      }
  }
  ```

  ```bash
  sudo rm -f /etc/nginx/sites-enabled/default
  sudo ln -s /etc/nginx/sites-available/habit-tracker /etc/nginx/sites-enabled/habit-tracker
  sudo nginx -t && sudo systemctl reload nginx
  ```

### 3. GitHub repository secrets

*Settings -> Secrets and variables -> Actions -> New repository secret*

| Secret | Value |
| --- | --- |
| `AWS_ACCESS_KEY_ID` | IAM user access key |
| `AWS_SECRET_ACCESS_KEY` | IAM user secret key |
| `AWS_REGION` | e.g. `ap-south-1` |
| `EC2_HOST` | EC2 public IP / DNS (Elastic IP) |
| `EC2_SSH_KEY` | Full contents of the instance's `.pem` private key |
| `EC2_USERNAME` | *(optional)* defaults to `ubuntu` |
| `CLIENT_URL` | Exact URL users open, e.g. `http://<Elastic IP>` (comma-separate several) |
| `MONGODB_URI` | *(optional)* defaults to `mongodb://mongodb:27017/daily-habit-tracker`; set a MongoDB Atlas URI to use a managed DB |

## Operations

```bash
cd ~/habit-tracker
sudo docker compose -f docker-compose.prod.yml ps
sudo docker compose -f docker-compose.prod.yml logs -f backend
```

**Data:** MongoDB data lives in the `habit-tracker-fullstack_mongo_data` Docker volume on the instance (unless `MONGODB_URI` points to Atlas).

**HTTPS:** Point a domain at the Elastic IP, set `server_name` in the host Nginx config, run `sudo apt install -y certbot python3-certbot-nginx && sudo certbot --nginx -d your.domain`, open port `443`, update `CLIENT_URL` to `https://your.domain`, and re-run the workflow.
