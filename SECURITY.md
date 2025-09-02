# Security Hardening Guide for Supabase OIDC SSO

## Overview
This document outlines security best practices and hardening measures for the Supabase OIDC SSO implementation across all applications.

## Security Checklist

### ✅ HTTPS Everywhere
- [ ] **Production**: All applications must use HTTPS
- [ ] **Local Development**: Use HTTP for local development only
- [ ] **Redirects**: Ensure all OIDC redirects use HTTPS in production
- [ ] **Cookies**: Set Secure flag for all cookies in production

### ✅ Secure Cookie Configuration
```javascript
// Example secure cookie configuration
res.cookie('session', token, {
  httpOnly: true,           // Prevent XSS attacks
  secure: true,             // HTTPS only in production
  sameSite: 'lax',          // CSRF protection
  maxAge: 15 * 60 * 1000,   // 15 minutes
  path: '/'
});
```

### ✅ JWT Token Security
- [ ] **Short-lived Access Tokens**: 15-30 minutes maximum
- [ ] **Refresh Token Rotation**: Implement refresh token rotation
- [ ] **JWT Secret**: Use strong, unique secrets for each environment
- [ ] **Algorithm**: Use HS256 or RS256 only
- [ ] **Audience Validation**: Validate JWT audience claims
- [ ] **Issuer Validation**: Validate JWT issuer claims

### ✅ Rate Limiting
```javascript
// Example rate limiting configuration
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,                  // 100 requests per window
  message: 'Too many requests',
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: false,
  skipFailedRequests: false
});
```

### ✅ CORS Configuration
```javascript
// Example CORS configuration
app.use(cors({
  origin: process.env.CORS_ORIGIN?.split(',') || [
    'http://localhost:4000',
    'http://localhost:3000',
    'http://localhost:1337',
    'http://localhost:4567'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
```

### ✅ Security Headers
```javascript
// Example security headers using Helmet.js
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "https://[PROJECT_REF].supabase.co"]
    }
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
}));
```

### ✅ Input Validation & Sanitization
- [ ] **JWT Validation**: Validate all JWT claims
- [ ] **User Input**: Sanitize all user inputs
- [ ] **SQL Injection**: Use parameterized queries
- [ ] **XSS Prevention**: Escape HTML output
- [ ] **CSRF Protection**: Implement CSRF tokens

### ✅ Role-Based Access Control (RBAC)
```javascript
// Example RBAC middleware
const requireRole = (requiredRole) => {
  return (req, res, next) => {
    if (!req.user || req.user.role !== requiredRole) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    next();
  };
};

// Usage
app.get('/admin', requireRole('admin'), adminController);
```

### ✅ Group-Based Access Control
```javascript
// Example group-based access control
const requireGroup = (requiredGroup) => {
  return (req, res, next) => {
    if (!req.user || !req.user.groups.includes(requiredGroup)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    next();
  };
};
```

### ✅ Audit Logging
```javascript
// Example audit logging middleware
const auditLogger = (req, res, next) => {
  const logData = {
    timestamp: new Date().toISOString(),
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    method: req.method,
    path: req.path,
    userId: req.user?.id || 'anonymous',
    action: 'auth_event'
  };
  
  console.log('AUDIT:', JSON.stringify(logData));
  next();
};
```

### ✅ Environment Security
```bash
# Required environment variables
SUPABASE_URL=https://[PROJECT_REF].supabase.co
SUPABASE_JWT_SECRET=your-strong-jwt-secret
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# JWT Configuration
JWT_ALGORITHM=HS256
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Security Configuration
NODE_ENV=production
SESSION_SECRET=your-strong-session-secret
COOKIE_SECRET=your-strong-cookie-secret
```

## Application-Specific Security

### Angular Frontend
- [ ] **Token Storage**: Use HttpOnly cookies or secure storage
- [ ] **XSS Prevention**: Sanitize user inputs
- [ ] **CSRF Protection**: Include CSRF tokens in requests
- [ ] **Content Security Policy**: Implement strict CSP

### Node.js BFF
- [ ] **JWT Verification**: Verify all JWT tokens
- [ ] **Rate Limiting**: Implement per-endpoint rate limiting
- [ ] **Input Validation**: Validate all request inputs
- [ ] **Error Handling**: Don't expose sensitive information in errors

### Strapi CMS
- [ ] **OIDC Plugin**: Use official OIDC plugin
- [ ] **Role Mapping**: Map Supabase roles to Strapi roles
- [ ] **User Creation**: Control automatic user creation
- [ ] **API Security**: Secure API endpoints

### NodeBB Forum
- [ ] **OIDC Plugin**: Use nodebb-plugin-sso-oidc
- [ ] **User Mapping**: Map Supabase claims to NodeBB fields
- [ ] **Permission Control**: Implement proper permission checks
- [ ] **Session Management**: Secure session handling

## Monitoring & Alerting

### Security Events to Monitor
- [ ] **Failed Authentication Attempts**
- [ ] **JWT Validation Failures**
- [ ] **Rate Limit Violations**
- [ ] **Unauthorized Access Attempts**
- [ ] **Suspicious IP Addresses**

### Logging Requirements
```javascript
// Example security event logging
const logSecurityEvent = (event, details) => {
  const logEntry = {
    timestamp: new Date().toISOString(),
    event: event,
    details: details,
    severity: 'high',
    source: 'auth_system'
  };
  
  // Log to security monitoring system
  securityLogger.log(logEntry);
  
  // Alert security team if needed
  if (event === 'auth_failure' || event === 'jwt_tampering') {
    alertSecurityTeam(logEntry);
  }
};
```

## Incident Response

### Security Incident Response Plan
1. **Detection**: Monitor logs and alerts
2. **Assessment**: Evaluate impact and scope
3. **Containment**: Isolate affected systems
4. **Eradication**: Remove security threats
5. **Recovery**: Restore normal operations
6. **Post-Incident**: Document lessons learned

### Contact Information
- **Security Team**: security@yourcompany.com
- **Emergency**: +1-XXX-XXX-XXXX
- **Escalation**: On-call engineer rotation

## Compliance & Standards

### Standards Compliance
- [ ] **OWASP Top 10**: Address all OWASP vulnerabilities
- [ ] **NIST Cybersecurity Framework**: Implement NIST guidelines
- [ ] **GDPR Compliance**: Handle user data according to GDPR
- [ ] **SOC 2**: Maintain SOC 2 compliance requirements

### Regular Security Reviews
- [ ] **Monthly**: Security configuration review
- [ ] **Quarterly**: Penetration testing
- [ ] **Annually**: Security audit and compliance review
- [ ] **Continuous**: Automated security scanning

## Testing & Validation

### Security Testing
- [ ] **Static Analysis**: Use tools like SonarQube, ESLint
- [ ] **Dynamic Analysis**: Use tools like OWASP ZAP
- [ ] **Dependency Scanning**: Regular npm audit, Snyk
- [ ] **Penetration Testing**: Regular security assessments

### Test Environment Security
- [ ] **Isolation**: Separate test and production environments
- [ ] **Data Sanitization**: Use fake data in test environments
- [ ] **Access Control**: Limit test environment access
- [ ] **Monitoring**: Monitor test environment for security issues

## Maintenance & Updates

### Regular Maintenance Tasks
- [ ] **Weekly**: Update dependencies and security patches
- [ ] **Monthly**: Review and rotate secrets
- [ ] **Quarterly**: Update security configurations
- [ ] **Annually**: Comprehensive security review

### Update Procedures
1. **Test**: Test updates in staging environment
2. **Backup**: Backup production data before updates
3. **Deploy**: Deploy updates during maintenance window
4. **Verify**: Verify security after updates
5. **Monitor**: Monitor for issues post-update

## Conclusion

This security hardening guide provides a comprehensive framework for securing your Supabase OIDC SSO implementation. Regular review and updates of these security measures are essential to maintain a secure environment.

Remember: Security is an ongoing process, not a one-time implementation.
