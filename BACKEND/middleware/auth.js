const { jwtVerify } = require('jose');
const rateLimit = require('express-rate-limit');

// Rate limiting for authentication endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many authentication attempts, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

// JWT verification middleware
const requireAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ 
        error: 'No token provided',
        message: 'Authorization header must start with Bearer'
      });
    }

    const token = authHeader.substring(7);
    
    // Get JWT secret from environment
    const secret = process.env.SUPABASE_JWT_SECRET;
    if (!secret) {
      console.error('SUPABASE_JWT_SECRET not configured');
      return res.status(500).json({ error: 'Server configuration error' });
    }

    // Verify JWT using jose library
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret), {
      algorithms: ['HS256'],
      issuer: process.env.SUPABASE_URL,
      audience: 'authenticated'
    });

    // Check if token is expired
    if (payload.exp && Date.now() >= payload.exp * 1000) {
      return res.status(401).json({ error: 'Token expired' });
    }

    // Extract user information from JWT payload
    req.user = {
      id: payload.sub,
      email: payload.email,
      role: payload.role || 'user',
      groups: payload.app_metadata?.groups || [],
      provider: payload.app_metadata?.provider || 'supabase'
    };

    next();
  } catch (error) {
    console.error('JWT verification error:', error);
    
    if (error.code === 'ERR_JWT_EXPIRED') {
      return res.status(401).json({ error: 'Token expired' });
    }
    
    if (error.code === 'ERR_JWT_INVALID') {
      return res.status(401).json({ error: 'Invalid token' });
    }
    
    return res.status(401).json({ error: 'Invalid token' });
  }
};

// Role-based access control middleware
const requireRole = (requiredRole) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    
    if (req.user.role !== requiredRole && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    
    next();
  };
};

// Group-based access control middleware
const requireGroup = (requiredGroup) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    
    if (!req.user.groups.includes(requiredGroup)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    
    next();
  };
};

// Optional authentication middleware (doesn't fail if no token)
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const secret = process.env.SUPABASE_JWT_SECRET;
      
      if (secret) {
        const { payload } = await jwtVerify(token, new TextEncoder().encode(secret), {
          algorithms: ['HS256'],
          issuer: process.env.SUPABASE_URL,
          audience: 'authenticated'
        });
        
        if (payload.exp && Date.now() < payload.exp * 1000) {
          req.user = {
            id: payload.sub,
            email: payload.email,
            role: payload.role || 'user',
            groups: payload.app_metadata?.groups || [],
            provider: payload.app_metadata?.provider || 'supabase'
          };
        }
      }
    }
    
    next();
  } catch (error) {
    // Don't fail on JWT errors for optional auth
    console.warn('Optional auth JWT error:', error);
    next();
  }
};

module.exports = {
  requireAuth,
  requireRole,
  requireGroup,
  optionalAuth,
  authLimiter
};
