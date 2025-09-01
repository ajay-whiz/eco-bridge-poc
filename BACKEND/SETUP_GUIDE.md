# EPAM Application - Setup Guide

This guide provides detailed step-by-step instructions for setting up the EPAM application on your local development environment.

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [System Requirements](#system-requirements)
3. [Installation Steps](#installation-steps)
4. [Configuration](#configuration)
5. [Database Setup](#database-setup)
6. [Running the Application](#running-the-application)
7. [Development Tools](#development-tools)
8. [Troubleshooting](#troubleshooting)

## Prerequisites

Before starting the setup, ensure you have the following installed on your system:

### Required Software

1. **Node.js** (v16.13.1 or higher)
   ```bash
   # Check Node.js version
   node --version
   
   # If not installed, download from https://nodejs.org/
   # or use a version manager like nvm
   ```

2. **MongoDB** (v4.0.3 or higher)
   ```bash
   # Check MongoDB version
   mongod --version
   
   # Install MongoDB Community Edition
   # https://docs.mongodb.com/manual/installation/
   ```

3. **Redis** (for caching and sessions)
   ```bash
   # Check Redis version
   redis-server --version
   
   # Install Redis
   # https://redis.io/download
   ```

4. **Git** (for version control)
   ```bash
   # Check Git version
   git --version
   ```

### Optional Software

- **PM2** (for production process management)
- **Nginx** (for reverse proxy in production)
- **Docker** (for containerized development)

## System Requirements

### Minimum Requirements
- **OS**: Windows 10, macOS 10.14+, or Ubuntu 18.04+
- **RAM**: 4GB
- **Storage**: 10GB free space
- **CPU**: 2 cores

### Recommended Requirements
- **OS**: Ubuntu 20.04+ or macOS 11+
- **RAM**: 8GB
- **Storage**: 20GB free space
- **CPU**: 4 cores

## Installation Steps

### Step 1: Clone the Repository

```bash
# Clone the repository
git clone <repository-url>
cd epam

# Verify the project structure
ls -la
```

### Step 2: Install Dependencies

```bash
# Install Node.js dependencies
npm install

# Verify installation
npm list --depth=0
```

### Step 3: Environment Configuration

Create a `.env` file in the root directory:

```bash
# Create .env file
touch .env
```

Add the following configuration to `.env`:

```env
# ===========================================
# EPAM Application Environment Configuration
# ===========================================

# Server Configuration
PORT=3000
NODE_ENV=development
DEBUG=email-templates

# Database Configuration
MONGO_URI=mongodb://localhost:27017/epam
MONGO_OPTIONS={"useNewUrlParser":true,"useUnifiedTopology":true,"useFindAndModify":false}

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=24h

# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
EMAIL_FROM=noreply@epam.com
EMAIL_FROM_NAME=EPAM Application

# AWS Configuration (optional)
AWS_ACCESS_KEY_ID=your-aws-access-key
AWS_SECRET_ACCESS_KEY=your-aws-secret-key
AWS_REGION=us-east-1
AWS_S3_BUCKET=your-s3-bucket

# Redis Configuration
REDIS_URL=redis://localhost:6379
REDIS_PASSWORD=

# External APIs
WP_API_URL=https://your-wordpress-api.com
BB_API_URL=https://your-business-api.com

# File Upload Configuration
MAX_FILE_SIZE=10485760
UPLOAD_PATH=./public/uploads
ALLOWED_FILE_TYPES=image/jpeg,image/png,image/gif,image/webp

# SSL Configuration (optional)
SSL=false
SSL_KEY=path/to/ssl/key
SSL_CERT=path/to/ssl/cert
SSL_CA=path/to/ssl/ca

# Logging Configuration
LOG_LEVEL=info
LOG_FILE=./logs/app.log

# Session Configuration
SESSION_SECRET=your-session-secret-key
SESSION_MAX_AGE=86400000

# Rate Limiting
RATE_LIMIT_WINDOW=900000
RATE_LIMIT_MAX=100
```

### Step 4: Database Setup

#### MongoDB Setup

1. **Start MongoDB Service**
   ```bash
   # Ubuntu/Debian
   sudo systemctl start mongod
   sudo systemctl enable mongod
   
   # macOS (if installed via Homebrew)
   brew services start mongodb-community
   
   # Windows
   # Start MongoDB service from Services
   ```

2. **Verify MongoDB Connection**
   ```bash
   # Connect to MongoDB shell
   mongo
   
   # Create database
   use epam
   
   # Verify database creation
   show dbs
   ```

3. **Create Database User** (optional for development)
   ```javascript
   // In MongoDB shell
   use epam
   db.createUser({
     user: "epam_user",
     pwd: "your_password",
     roles: ["readWrite"]
   })
   ```

#### Redis Setup

1. **Start Redis Service**
   ```bash
   # Ubuntu/Debian
   sudo systemctl start redis-server
   sudo systemctl enable redis-server
   
   # macOS
   brew services start redis
   
   # Windows
   # Start Redis service
   ```

2. **Verify Redis Connection**
   ```bash
   # Test Redis connection
   redis-cli ping
   # Should return: PONG
   ```

### Step 5: Create Required Directories

```bash
# Create upload directories
mkdir -p public/uploads/images
mkdir -p public/uploads/documents
mkdir -p public/uploads/temp

# Create log directories
mkdir -p logs

# Create backup directories
mkdir -p backups

# Set proper permissions
chmod 755 public/uploads
chmod 755 logs
chmod 755 backups
```

### Step 6: Run Database Seeds

```bash
# Run business seeds
node scripts/ewo-business-seeds.js

# Run zipcode seeds
node scripts/zipcode-seeds.js

# Verify data insertion
mongo epam --eval "db.businesses.count()"
mongo epam --eval "db.zips.count()"
```

## Configuration

### Application Configuration

The application uses several configuration files:

1. **`config/common.js`** - Common application settings
2. **`process.config.json`** - PM2 process configuration
3. **`.env`** - Environment variables

### Development Configuration

For development, you may want to modify these settings:

```javascript
// config/common.js
module.exports = {
  // Development-specific settings
  development: {
    debug: true,
    logLevel: 'debug',
    uploadPath: './public/uploads',
    maxFileSize: 10485760 // 10MB
  }
}
```

## Running the Application

### Development Mode

```bash
# Start the application in development mode
npm start

# Or with nodemon for auto-restart
npm run startmon
```

### Production Mode

```bash
# Install PM2 globally
npm install -g pm2

# Start with PM2
pm2 start process.config.json

# Monitor the application
pm2 monit

# View logs
pm2 logs epam
```

### Verification

1. **Check Application Status**
   ```bash
   # Check if the application is running
   curl http://localhost:3000
   
   # Or visit in browser
   http://localhost:3000
   ```

2. **Check Database Connection**
   ```bash
   # Verify MongoDB connection
   mongo epam --eval "db.stats()"
   ```

3. **Check Redis Connection**
   ```bash
   # Verify Redis connection
   redis-cli ping
   ```

## Development Tools

### Code Quality Tools

1. **ESLint** (for code linting)
   ```bash
   # Install ESLint
   npm install -g eslint
   
   # Create ESLint config
   eslint --init
   ```

2. **Prettier** (for code formatting)
   ```bash
   # Install Prettier
   npm install --save-dev prettier
   
   # Create Prettier config
   echo '{"semi": true, "singleQuote": true}' > .prettierrc
   ```

### Database Management

1. **MongoDB Compass** (GUI for MongoDB)
   - Download from: https://www.mongodb.com/products/compass
   - Connect to: `mongodb://localhost:27017/epam`

2. **Redis Commander** (GUI for Redis)
   ```bash
   # Install Redis Commander
   npm install -g redis-commander
   
   # Start Redis Commander
   redis-commander
   ```

### API Testing

1. **Postman** (API testing)
   - Download from: https://www.postman.com/
   - Import API collections

2. **Insomnia** (Alternative API client)
   - Download from: https://insomnia.rest/

## Troubleshooting

### Common Issues and Solutions

#### 1. Port Already in Use
```bash
# Check what's using port 3000
lsof -i :3000

# Kill the process
kill -9 <PID>

# Or change port in .env
PORT=3001
```

#### 2. MongoDB Connection Issues
```bash
# Check MongoDB status
sudo systemctl status mongod

# Restart MongoDB
sudo systemctl restart mongod

# Check MongoDB logs
sudo journalctl -u mongod
```

#### 3. Redis Connection Issues
```bash
# Check Redis status
sudo systemctl status redis-server

# Restart Redis
sudo systemctl restart redis-server

# Check Redis logs
sudo journalctl -u redis-server
```

#### 4. Permission Issues
```bash
# Fix upload directory permissions
sudo chown -R $USER:$USER public/uploads
chmod -R 755 public/uploads

# Fix log directory permissions
sudo chown -R $USER:$USER logs
chmod -R 755 logs
```

#### 5. Node.js Version Issues
```bash
# Check Node.js version
node --version

# If version is incorrect, use nvm
nvm install 16.13.1
nvm use 16.13.1
```

#### 6. Dependency Issues
```bash
# Clear npm cache
npm cache clean --force

# Remove node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Debug Mode

Enable debug mode for detailed logging:

```bash
# Set debug environment variable
export DEBUG=email-templates,express:*

# Start application with debug
DEBUG=email-templates npm start
```

### Log Files

Check application logs for errors:

```bash
# View application logs
tail -f logs/app.log

# View PM2 logs (if using PM2)
pm2 logs epam

# View system logs
sudo journalctl -f
```

### Performance Issues

1. **Database Performance**
   ```bash
   # Check MongoDB performance
   mongo epam --eval "db.stats()"
   
   # Check slow queries
   mongo epam --eval "db.getProfilingStatus()"
   ```

2. **Memory Usage**
   ```bash
   # Check Node.js memory usage
   ps aux | grep node
   
   # Monitor with PM2
   pm2 monit
   ```

3. **File System**
   ```bash
   # Check disk space
   df -h
   
   # Check upload directory size
   du -sh public/uploads
   ```

## Next Steps

After successful setup:

1. **Explore the Application**
   - Visit `http://localhost:3000`
   - Test user registration and login
   - Explore business management features

2. **Review Documentation**
   - Read `TECHNICAL_DOCUMENTATION.md`
   - Review API documentation in route files
   - Check model schemas in `/models`

3. **Development Workflow**
   - Set up your IDE/editor
   - Configure debugging
   - Set up version control

4. **Testing**
   - Write unit tests
   - Set up integration tests
   - Configure CI/CD pipeline

## Support

For additional support:

1. Check the application logs
2. Review the technical documentation
3. Check GitHub issues (if applicable)
4. Contact the development team

## License

This setup guide is part of the EPAM application and is licensed under the MIT License. 