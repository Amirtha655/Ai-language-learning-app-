# Deployment Guide

This guide covers different deployment options for the AI Language Learning App.

## Prerequisites

- Docker and Docker Compose
- Node.js 18+ and Python 3.11+
- PostgreSQL and Redis (or use Docker containers)

## Local Development

### Quick Start

1. **Clone and setup:**
   ```bash
   git clone <repository-url>
   cd ai-language-learning-app
   python setup.py
   ```

2. **Start development environment:**
   ```bash
   # Windows
   scripts\start-dev.bat
   
   # Linux/Mac
   chmod +x scripts/start-dev.sh
   ./scripts/start-dev.sh
   ```

3. **Access the application:**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - API Documentation: http://localhost:8000/docs

### Manual Setup

1. **Backend setup:**
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate  # Windows: venv\Scripts\activate
   pip install -r requirements.txt
   cp .env.example .env
   # Edit .env with your configuration
   python main.py
   ```

2. **Frontend setup:**
   ```bash
   cd frontend
   npm install
   npm start
   ```

3. **Database setup:**
   ```bash
   docker-compose up -d postgres redis
   ```

## Production Deployment

### Docker Compose (Recommended)

1. **Configure environment:**
   ```bash
   cp backend/.env.example backend/.env
   # Update .env with production values
   ```

2. **Deploy:**
   ```bash
   docker-compose up -d
   ```

3. **Scale services (optional):**
   ```bash
   docker-compose up -d --scale backend=3
   ```

### Cloud Deployment

#### AWS Deployment

1. **ECS with Fargate:**
   - Use the provided Dockerfiles
   - Set up RDS for PostgreSQL
   - Use ElastiCache for Redis
   - Configure ALB for load balancing

2. **Environment variables:**
   ```
   DATABASE_URL=postgresql://user:pass@rds-endpoint:5432/db
   REDIS_URL=redis://elasticache-endpoint:6379
   SECRET_KEY=your-production-secret
   ```

#### Heroku Deployment

1. **Backend (Heroku):**
   ```bash
   cd backend
   heroku create your-app-backend
   heroku addons:create heroku-postgresql:hobby-dev
   heroku addons:create heroku-redis:hobby-dev
   git push heroku main
   ```

2. **Frontend (Netlify/Vercel):**
   ```bash
   cd frontend
   npm run build
   # Deploy build/ folder to Netlify or Vercel
   ```

#### DigitalOcean App Platform

1. **Create app.yaml:**
   ```yaml
   name: ai-language-learning
   services:
   - name: backend
     source_dir: backend
     github:
       repo: your-repo
       branch: main
     run_command: uvicorn main:app --host 0.0.0.0 --port 8080
     environment_slug: python
     instance_count: 1
     instance_size_slug: basic-xxs
   - name: frontend
     source_dir: frontend
     github:
       repo: your-repo
       branch: main
     build_command: npm run build
     run_command: serve -s build -l 3000
     environment_slug: node-js
   databases:
   - name: postgres
     engine: PG
     version: "13"
   - name: redis
     engine: REDIS
     version: "6"
   ```

### Environment Configuration

#### Production Environment Variables

**Backend (.env):**
```env
DATABASE_URL=postgresql://user:password@host:5432/database
REDIS_URL=redis://host:6379
SECRET_KEY=your-very-secure-secret-key
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
ENVIRONMENT=production
DEBUG=false
```

**Frontend:**
```env
REACT_APP_API_URL=https://your-backend-domain.com
REACT_APP_WS_URL=wss://your-backend-domain.com
```

### SSL/HTTPS Setup

1. **Using Let's Encrypt with Nginx:**
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;
       return 301 https://$server_name$request_uri;
   }
   
   server {
       listen 443 ssl;
       server_name your-domain.com;
       
       ssl_certificate /path/to/cert.pem;
       ssl_certificate_key /path/to/key.pem;
       
       location / {
           proxy_pass http://localhost:3000;
       }
       
       location /api {
           proxy_pass http://localhost:8000;
       }
       
       location /ws {
           proxy_pass http://localhost:8000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection "upgrade";
       }
   }
   ```

### Monitoring and Logging

1. **Application monitoring:**
   - Use Sentry for error tracking
   - Implement health checks
   - Set up log aggregation

2. **Performance monitoring:**
   - Monitor RL model performance
   - Track user engagement metrics
   - Database query optimization

### Backup Strategy

1. **Database backups:**
   ```bash
   # Automated PostgreSQL backup
   pg_dump $DATABASE_URL > backup_$(date +%Y%m%d_%H%M%S).sql
   ```

2. **Model backups:**
   - Regular RL model checkpoints
   - Version control for model updates

### Security Considerations

1. **API Security:**
   - Rate limiting
   - CORS configuration
   - Input validation
   - JWT token security

2. **Database Security:**
   - Connection encryption
   - Regular security updates
   - Access control

3. **Infrastructure Security:**
   - VPC configuration
   - Security groups
   - Regular vulnerability scans

### Scaling Considerations

1. **Horizontal scaling:**
   - Load balancer configuration
   - Stateless application design
   - Database connection pooling

2. **Performance optimization:**
   - CDN for static assets
   - Redis caching
   - Database indexing

### Troubleshooting

#### Common Issues

1. **Database connection errors:**
   ```bash
   # Check database connectivity
   psql $DATABASE_URL -c "SELECT 1;"
   ```

2. **Redis connection errors:**
   ```bash
   # Test Redis connection
   redis-cli -u $REDIS_URL ping
   ```

3. **WebSocket connection issues:**
   - Check firewall settings
   - Verify proxy configuration
   - Test WebSocket endpoint

#### Health Checks

```bash
# Backend health
curl http://localhost:8000/health

# Frontend health
curl http://localhost:3000

# Database health
docker-compose exec postgres pg_isready
```

### Maintenance

1. **Regular updates:**
   - Security patches
   - Dependency updates
   - Model retraining

2. **Performance monitoring:**
   - Response time tracking
   - Error rate monitoring
   - Resource utilization

3. **Data maintenance:**
   - Log rotation
   - Database cleanup
   - Model optimization
