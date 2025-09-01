# EPAM Application - Technical Documentation

## Table of Contents
1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Technology Stack](#technology-stack)
4. [Project Structure](#project-structure)
5. [Key Modules](#key-modules)
6. [Database Models](#database-models)
7. [API Routes](#api-routes)
8. [Controllers](#controllers)
9. [Services & Utilities](#services--utilities)
10. [Setup Instructions](#setup-instructions)
11. [Configuration](#configuration)
12. [Deployment](#deployment)

## Overview

EPAM is a Node.js/Express.js application that appears to be a business directory and review platform. The application provides functionality for user management, business listings, reviews, media management, and communication features.

### Key Features
- User authentication and authorization
- Business profile management
- Review and rating system
- Media book functionality
- Real-time messaging
- Image upload and management
- Search functionality
- Campaign management

## Architecture

The application follows a traditional MVC (Model-View-Controller) architecture:

```
├── app.js                 # Main application entry point
├── bin/www               # Server startup script
├── routes/               # API route definitions
├── controllers/          # Business logic handlers
├── models/              # Database schemas and models
├── views/               # EJS templates
├── public/              # Static assets
├── config/              # Configuration files
├── functions/           # Utility functions
└── socket/              # Real-time communication
```

## Technology Stack

### Backend
- **Runtime**: Node.js (v16.13.1)
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: Passport.js with JWT
- **Real-time**: Socket.io
- **File Upload**: Multer, Express-fileupload
- **Image Processing**: Sharp
- **Email**: Nodemailer with Email-templates
- **Validation**: Validator.js
- **Logging**: Winston

### Frontend
- **Template Engine**: EJS
- **CSS Framework**: Bootstrap 4.5.2
- **JavaScript Libraries**: 
  - jQuery 3.3.1
  - Angular.js components
  - ng-recaptcha
  - ngx-google-places-autocomplete
  - ngx-mask
  - ngx-spellchecker

### Additional Dependencies
- **AWS SDK**: For cloud services
- **Redis**: For caching and sessions
- **Moment.js**: Date/time handling
- **Lodash**: Utility functions
- **CORS**: Cross-origin resource sharing
- **Compression**: Response compression

## Project Structure

### Core Directories

#### `/routes`
Contains all API route definitions:
- `index.js` - Main routes and middleware
- `users.js` - User management routes
- `images.js` - Image upload and management
- `gallery.js` - Gallery functionality
- `mediabook.js` - Media book operations
- `campaign.js` - Campaign management
- `topics.js` - Topic management
- `messageEvent.js` - Messaging events
- `wpApi.js` - WordPress API integration

#### `/controllers`
Business logic implementation:
- `users.js` - User management logic
- `images.js` - Image processing logic
- `mediabook.js` - Media book operations
- `search.js` - Search functionality
- `category.js` - Category management
- `campaign.js` - Campaign operations

#### `/models`
MongoDB schemas and models:
- `User.js` - User schema (669 lines)
- `Business.js` - Business profile schema (916 lines)
- `Image.js` - Image metadata schema
- `Mediabook.js` - Media book schema
- `Review.js` - Review and rating schema
- `Campaign.js` - Campaign schema
- `Messages.js` - Messaging schema

#### `/views`
EJS template files:
- User management templates
- Business profile templates
- Gallery and media templates
- Error pages
- Layout templates

#### `/public`
Static assets:
- CSS stylesheets
- JavaScript files
- Images and media
- Fonts and icons
- Upload directories

## Key Modules

### 1. User Management Module
**Files**: `models/User.js`, `controllers/users.js`, `routes/users.js`

**Features**:
- User registration and authentication
- Profile management
- Role-based access control
- Email verification
- Password reset functionality
- User preferences

**Key Components**:
- JWT-based authentication
- Password hashing with bcrypt
- Email verification system
- User role management (admin, user, provider)

### 2. Business Management Module
**Files**: `models/Business.js`, `controllers/category.js`, `routes/index.js`

**Features**:
- Business profile creation and management
- Category and subcategory management
- Location-based business search
- Business verification system
- Plan and subscription management

**Key Components**:
- Business location management
- Industry categorization
- Office type classification (physical/virtual/all)
- Business notes and reviews

### 3. Media Management Module
**Files**: `models/Image.js`, `models/Mediabook.js`, `controllers/mediabook.js`

**Features**:
- Image upload and processing
- Media book organization
- Image gallery management
- File type validation
- Image optimization with Sharp

**Key Components**:
- Multi-format image support
- Image metadata extraction
- Gallery categorization
- Upload quota management

### 4. Review System Module
**Files**: `models/Review.js`, `controllers/feedback.js`

**Features**:
- Business review system
- Rating calculation
- Review moderation
- Keyword-based scoring
- Review analytics

**Key Components**:
- Multi-criteria rating system
- Review keyword scoring
- Review moderation workflow
- Rating aggregation

### 5. Messaging Module
**Files**: `models/Messages.js`, `models/Messages-thread.js`, `socket/`

**Features**:
- Real-time messaging
- Message threading
- User status tracking
- Chat room management

**Key Components**:
- Socket.io integration
- Message persistence
- User online/offline status
- Message encryption

### 6. Search Module
**Files**: `controllers/search.js`, `routes/search.js`

**Features**:
- Advanced search functionality
- Business search
- User search
- Content search
- Search analytics

**Key Components**:
- Full-text search
- Location-based search
- Search result ranking
- Search log tracking

## Database Models

### User Model (`models/User.js`)
```javascript
Key Fields:
- email, password, first_name, last_name
- role (admin, user, provider)
- status, email_verify, is_deleted
- location fields (country, state, city, zip)
- profile fields (picture, bio, preferences)
- timestamps (created, updated)
```

### Business Model (`models/Business.js`)
```javascript
Key Fields:
- user (reference to User)
- name, industry, category, subcategory
- office_type (physical, virtual, all)
- locations array with default flags
- plan and subscription details
- notes and reviews
- status and verification flags
```

### Image Model (`models/Image.js`)
```javascript
Key Fields:
- user_id, business_id
- file metadata (name, size, type)
- image dimensions and properties
- gallery and category associations
- upload timestamps
```

### Review Model (`models/Review.js`)
```javascript
Key Fields:
- user_id, business_id
- rating scores for different criteria
- review text and keywords
- moderation status
- helpful votes
```

## API Routes

### Authentication Routes
- `POST /login` - User login
- `POST /register` - User registration
- `POST /logout` - User logout
- `POST /forgot-password` - Password reset
- `POST /reset-password` - Password reset confirmation

### User Management Routes
- `GET /users` - Get user list
- `GET /users/:id` - Get user profile
- `PUT /users/:id` - Update user profile
- `DELETE /users/:id` - Delete user

### Business Routes
- `GET /businesses` - Get business list
- `POST /businesses` - Create business
- `GET /businesses/:id` - Get business details
- `PUT /businesses/:id` - Update business
- `DELETE /businesses/:id` - Delete business

### Media Routes
- `POST /images/upload` - Upload image
- `GET /images` - Get image list
- `DELETE /images/:id` - Delete image
- `POST /mediabook` - Create media book
- `GET /mediabook` - Get media books

### Search Routes
- `GET /search` - General search
- `GET /search/businesses` - Business search
- `GET /search/users` - User search

## Controllers

### Users Controller (`controllers/users.js`)
- User CRUD operations
- Authentication logic
- Profile management
- Email verification
- Password management

### Images Controller (`controllers/images.js`)
- Image upload processing
- Image validation
- File type checking
- Image optimization
- Gallery management

### Mediabook Controller (`controllers/mediabook.js`)
- Media book CRUD operations
- Item organization
- Access control
- Sharing functionality

### Search Controller (`controllers/search.js`)
- Search query processing
- Result ranking
- Filter application
- Search analytics

## Services & Utilities

### Functions (`functions/functions.js`)
- Common utility functions
- Data validation helpers
- Format conversion utilities
- Business logic helpers

### Socket Services (`socket/`)
- Real-time communication
- Message broadcasting
- User status management
- Room management

### Email Services
- Email template system
- Nodemailer integration
- Template rendering
- Email queue management

## Setup Instructions

### Prerequisites

1. **Node.js** (v16.13.1 or higher)
2. **MongoDB** (v4.0.3 or higher)
3. **Redis** (for caching and sessions)
4. **Git** (for version control)

### Installation Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd epam
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   Create a `.env` file in the root directory:
   ```env
   # Database Configuration
   MONGO_URI=mongodb://localhost:27017/epam
   
   # Server Configuration
   PORT=3000
   NODE_ENV=development
   
   # JWT Configuration
   JWT_SECRET=your-jwt-secret-key
   JWT_EXPIRES_IN=24h
   
   # Email Configuration
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=your-email-password
   
   # AWS Configuration (if using AWS services)
   AWS_ACCESS_KEY_ID=your-aws-access-key
   AWS_SECRET_ACCESS_KEY=your-aws-secret-key
   AWS_REGION=us-east-1
   AWS_S3_BUCKET=your-s3-bucket
   
   # Redis Configuration
   REDIS_URL=redis://localhost:6379
   
   # External APIs
   WP_API_URL=https://your-wordpress-api.com
   BB_API_URL=https://your-business-api.com
   
   # SSL Configuration (optional)
   SSL=false
   SSL_KEY=path/to/ssl/key
   SSL_CERT=path/to/ssl/cert
   SSL_CA=path/to/ssl/ca
   ```

4. **Database Setup**
   ```bash
   # Start MongoDB service
   sudo systemctl start mongod
   
   # Create database
   mongo
   use epam
   ```

5. **Run database seeds** (if available)
   ```bash
   node scripts/ewo-business-seeds.js
   node scripts/zipcode-seeds.js
   ```

6. **Start the application**
   ```bash
   # Development mode
   npm start
   
   # With nodemon (auto-restart on changes)
   npm run startmon
   ```

### Development Setup

1. **Install development dependencies**
   ```bash
   npm install -g nodemon
   ```

2. **Configure IDE/Editor**
   - Set up ESLint for code linting
   - Configure Prettier for code formatting
   - Set up debugging configuration

3. **Database Management**
   ```bash
   # Access MongoDB shell
   mongo epam
   
   # View collections
   show collections
   
   # Query data
   db.users.find()
   ```

## Configuration

### Application Configuration (`config/common.js`)
- Issue types and categories
- Default media book settings
- Upload quotas and limits
- Review scoring system
- User field configurations

### Process Configuration (`process.config.json`)
- PM2 process management
- Log file configuration
- Cluster mode settings
- Watch mode configuration

### Environment Variables
The application uses environment variables for configuration:
- Database connection strings
- API keys and secrets
- Service endpoints
- Feature flags

## Deployment

### Production Deployment

1. **Server Requirements**
   - Ubuntu 14.04.1 or higher
   - Node.js v16.13.1
   - MongoDB v4.0.3
   - Redis server
   - Nginx (for reverse proxy)

2. **PM2 Configuration**
   ```bash
   # Install PM2 globally
   npm install -g pm2
   
   # Start application with PM2
   pm2 start process.config.json
   
   # Monitor application
   pm2 monit
   
   # View logs
   pm2 logs epam
   ```

3. **Nginx Configuration**
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;
       
       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

4. **SSL Configuration**
   - Install SSL certificates
   - Configure HTTPS redirect
   - Update environment variables

### Monitoring and Logging

1. **Application Logs**
   - Winston logging configuration
   - Error tracking and monitoring
   - Performance metrics

2. **Database Monitoring**
   - MongoDB performance monitoring
   - Query optimization
   - Index management

3. **Server Monitoring**
   - System resource monitoring
   - Process monitoring with PM2
   - Uptime monitoring

### Backup and Recovery

1. **Database Backup**
   ```bash
   # MongoDB backup
   mongodump --db epam --out /backup/path
   
   # Restore database
   mongorestore --db epam /backup/path/epam
   ```

2. **File Backup**
   - Upload directory backup
   - Configuration file backup
   - Log file rotation

## Security Considerations

1. **Authentication**
   - JWT token management
   - Password hashing with bcrypt
   - Session management

2. **Input Validation**
   - Request validation
   - SQL injection prevention
   - XSS protection

3. **File Upload Security**
   - File type validation
   - File size limits
   - Malware scanning

4. **API Security**
   - Rate limiting
   - CORS configuration
   - Request sanitization

## Performance Optimization

1. **Database Optimization**
   - Index creation
   - Query optimization
   - Connection pooling

2. **Caching Strategy**
   - Redis caching
   - Response caching
   - Static asset caching

3. **Image Optimization**
   - Sharp image processing
   - Multiple format support
   - Compression optimization

## Troubleshooting

### Common Issues

1. **Database Connection Issues**
   - Check MongoDB service status
   - Verify connection string
   - Check network connectivity

2. **File Upload Issues**
   - Check file permissions
   - Verify disk space
   - Check file size limits

3. **Email Issues**
   - Verify SMTP configuration
   - Check email credentials
   - Test email templates

4. **Performance Issues**
   - Monitor database queries
   - Check memory usage
   - Review log files

### Debug Mode
```bash
# Enable debug mode
DEBUG=email-templates npm start

# View detailed logs
npm run startmon
```

## API Documentation

For detailed API documentation, refer to the individual route files in the `/routes` directory. Each route file contains the endpoint definitions and expected request/response formats.

## Contributing

1. Follow the existing code style
2. Add appropriate tests for new features
3. Update documentation for API changes
4. Follow the Git workflow
5. Review and test changes before submission

## License

This project is licensed under the MIT License. 