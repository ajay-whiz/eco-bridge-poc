# EPAM Application - Developer Quick Reference

A quick reference guide for developers working on the EPAM application.

## Table of Contents
1. [Quick Start](#quick-start)
2. [Common Commands](#common-commands)
3. [File Structure](#file-structure)
4. [Database Operations](#database-operations)
5. [API Endpoints](#api-endpoints)
6. [Development Tips](#development-tips)
7. [Debugging](#debugging)
8. [Testing](#testing)

## Quick Start

### 1. Start Development Environment
```bash
# Install dependencies
npm install

# Set up environment
cp .env.example .env
# Edit .env with your configuration

# Start MongoDB and Redis
sudo systemctl start mongod
sudo systemctl start redis-server

# Start application
npm run startmon
```

### 2. Access Application
- **Application**: http://localhost:3000
- **MongoDB**: mongodb://localhost:27017/epam
- **Redis**: redis://localhost:6379

## Common Commands

### Application Management
```bash
# Start application
npm start                    # Production mode
npm run startmon            # Development mode with nodemon

# Stop application
Ctrl + C                    # Stop development server
pm2 stop epam              # Stop production server

# Restart application
pm2 restart epam           # Restart production server
```

### Database Operations
```bash
# MongoDB shell
mongo epam

# Run database seeds
node scripts/ewo-business-seeds.js
node scripts/zipcode-seeds.js

# Database backup
mongodump --db epam --out ./backups

# Database restore
mongorestore --db epam ./backups/epam
```

### Logs and Monitoring
```bash
# View application logs
tail -f logs/app.log

# View PM2 logs
pm2 logs epam

# Monitor with PM2
pm2 monit

# Check process status
pm2 status
```

### Package Management
```bash
# Install new package
npm install package-name

# Install dev dependency
npm install --save-dev package-name

# Update packages
npm update

# Check outdated packages
npm outdated
```

## File Structure

### Key Directories
```
epam/
├── app.js                 # Main application file
├── bin/www               # Server startup script
├── routes/               # API route definitions
├── controllers/          # Business logic
├── models/              # Database schemas
├── views/               # EJS templates
├── public/              # Static assets
├── config/              # Configuration files
├── functions/           # Utility functions
├── socket/              # Real-time communication
├── scripts/             # Database seeds
└── logs/                # Application logs
```

### Important Files
- **`app.js`** - Main application configuration
- **`package.json`** - Dependencies and scripts
- **`.env`** - Environment variables
- **`process.config.json`** - PM2 configuration
- **`config/common.js`** - Application settings

### Model Files
- **`models/User.js`** - User schema and methods
- **`models/Business.js`** - Business schema
- **`models/Image.js`** - Image metadata
- **`models/Review.js`** - Review system
- **`models/Mediabook.js`** - Media organization

### Controller Files
- **`controllers/users.js`** - User management
- **`controllers/images.js`** - Image processing
- **`controllers/mediabook.js`** - Media management
- **`controllers/search.js`** - Search functionality
- **`controllers/category.js`** - Category management

## Database Operations

### MongoDB Queries
```javascript
// Connect to database
mongo epam

// Find all users
db.users.find()

// Find user by email
db.users.findOne({email: "user@example.com"})

// Find businesses with pagination
db.businesses.find().skip(0).limit(10)

// Count documents
db.users.countDocuments()

// Update document
db.users.updateOne(
  {email: "user@example.com"},
  {$set: {status: true}}
)

// Delete document
db.users.deleteOne({email: "user@example.com"})
```

### Common Collections
- **users** - User accounts and profiles
- **businesses** - Business listings
- **images** - Image metadata
- **reviews** - Business reviews
- **mediabooks** - Media organization
- **categories** - Business categories
- **industries** - Industry classifications

### Indexes
```javascript
// Create index on email
db.users.createIndex({email: 1}, {unique: true})

// Create compound index
db.businesses.createIndex({user: 1, status: 1})

// Create text index for search
db.businesses.createIndex({name: "text", description: "text"})
```

## API Endpoints

### Authentication
```bash
POST /login              # User login
POST /register           # User registration
POST /logout             # User logout
POST /forgot-password    # Password reset request
POST /reset-password     # Password reset
```

### Users
```bash
GET /users               # Get user list
GET /users/:id           # Get user profile
PUT /users/:id           # Update user
DELETE /users/:id        # Delete user
POST /users/:id/verify   # Verify email
```

### Businesses
```bash
GET /businesses          # Get business list
POST /businesses         # Create business
GET /businesses/:id      # Get business details
PUT /businesses/:id      # Update business
DELETE /businesses/:id   # Delete business
```

### Images
```bash
POST /images/upload      # Upload image
GET /images              # Get image list
GET /images/:id          # Get image details
DELETE /images/:id       # Delete image
```

### Media Books
```bash
GET /mediabook           # Get media books
POST /mediabook          # Create media book
GET /mediabook/:id       # Get media book details
PUT /mediabook/:id       # Update media book
DELETE /mediabook/:id    # Delete media book
```

### Search
```bash
GET /search              # General search
GET /search/businesses   # Business search
GET /search/users        # User search
```

## Development Tips

### Code Organization
1. **Routes** - Define API endpoints
2. **Controllers** - Handle business logic
3. **Models** - Define data structure
4. **Views** - Render templates
5. **Functions** - Reusable utilities

### Best Practices
1. **Error Handling** - Always use try-catch blocks
2. **Validation** - Validate input data
3. **Logging** - Log important events
4. **Security** - Sanitize user input
5. **Performance** - Use indexes and caching

### Environment Variables
```bash
# Required variables
MONGO_URI=mongodb://localhost:27017/epam
JWT_SECRET=your-secret-key
PORT=3000

# Optional variables
REDIS_URL=redis://localhost:6379
AWS_ACCESS_KEY_ID=your-aws-key
SMTP_HOST=smtp.gmail.com
```

### File Upload
```javascript
// Allowed file types
const allowedTypes = ['image/jpeg', 'image/png', 'image/gif'];

// File size limit (10MB)
const maxFileSize = 10 * 1024 * 1024;

// Upload path
const uploadPath = './public/uploads/images';
```

## Debugging

### Enable Debug Mode
```bash
# Set debug environment variable
export DEBUG=email-templates,express:*

# Start with debug
DEBUG=email-templates npm start
```

### Common Debug Points
1. **Database Connection** - Check MongoDB status
2. **File Uploads** - Check permissions and disk space
3. **Email Sending** - Verify SMTP configuration
4. **Authentication** - Check JWT token
5. **Redis Connection** - Verify Redis service

### Log Analysis
```bash
# View real-time logs
tail -f logs/app.log

# Search for errors
grep "ERROR" logs/app.log

# Search for specific user
grep "user@example.com" logs/app.log
```

### Database Debugging
```javascript
// Enable MongoDB query logging
mongoose.set('debug', true);

// Check slow queries
db.setProfilingLevel(1, {slowms: 100});

// View query plan
db.businesses.find({name: "Test"}).explain("executionStats");
```

## Testing

### Manual Testing
1. **User Registration** - Test signup flow
2. **Login/Logout** - Test authentication
3. **Business Creation** - Test business management
4. **Image Upload** - Test file uploads
5. **Search Function** - Test search capabilities

### API Testing
```bash
# Test login endpoint
curl -X POST http://localhost:3000/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password"}'

# Test protected endpoint
curl -X GET http://localhost:3000/users \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Database Testing
```javascript
// Test database connection
mongoose.connection.on('connected', () => {
  console.log('MongoDB connected');
});

// Test query performance
const start = Date.now();
const result = await User.find();
console.log(`Query took ${Date.now() - start}ms`);
```

## Performance Optimization

### Database Optimization
```javascript
// Use indexes
db.users.createIndex({email: 1});

// Use projection to limit fields
db.users.find({}, {email: 1, first_name: 1});

// Use pagination
db.users.find().skip(0).limit(10);
```

### Caching Strategy
```javascript
// Cache frequently accessed data
const cachedData = await redis.get('key');
if (!cachedData) {
  const data = await fetchFromDatabase();
  await redis.setex('key', 3600, JSON.stringify(data));
}
```

### Image Optimization
```javascript
// Use Sharp for image processing
const sharp = require('sharp');
const optimized = await sharp(input)
  .resize(800, 600)
  .jpeg({quality: 80})
  .toBuffer();
```

## Security Checklist

### Input Validation
- [ ] Validate all user inputs
- [ ] Sanitize HTML content
- [ ] Check file uploads
- [ ] Validate email formats

### Authentication
- [ ] Use strong JWT secrets
- [ ] Implement rate limiting
- [ ] Use HTTPS in production
- [ ] Validate tokens

### Database Security
- [ ] Use parameterized queries
- [ ] Limit database permissions
- [ ] Encrypt sensitive data
- [ ] Regular backups

## Deployment Checklist

### Pre-deployment
- [ ] Update environment variables
- [ ] Set production database
- [ ] Configure SSL certificates
- [ ] Set up monitoring

### Post-deployment
- [ ] Test all functionality
- [ ] Monitor application logs
- [ ] Check database performance
- [ ] Verify backup systems

## Useful Commands

### System Monitoring
```bash
# Check system resources
htop

# Check disk usage
df -h

# Check memory usage
free -h

# Check network connections
netstat -tulpn
```

### Process Management
```bash
# List Node.js processes
ps aux | grep node

# Kill process by PID
kill -9 <PID>

# Monitor specific process
strace -p <PID>
```

### File Operations
```bash
# Find files by name
find . -name "*.js"

# Search in files
grep -r "function" .

# Count lines of code
find . -name "*.js" | xargs wc -l
```

## Support Resources

### Documentation
- [Technical Documentation](TECHNICAL_DOCUMENTATION.md)
- [Setup Guide](SETUP_GUIDE.md)
- [API Documentation](routes/)

### External Resources
- [Express.js Documentation](https://expressjs.com/)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [Socket.io Documentation](https://socket.io/docs/)
- [Node.js Documentation](https://nodejs.org/docs/)

### Community
- Stack Overflow
- GitHub Issues
- Development Team
- Code Reviews 