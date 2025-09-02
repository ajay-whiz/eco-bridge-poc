module.exports = {
  'strapi-plugin-sso': {
    config: {
      // Enable SSO plugin
      enabled: true,
      
      // SSO configuration
      sso: {
        // Supabase OIDC configuration
        supabase: {
          enabled: true,
          name: 'Supabase SSO',
          icon: '🔐',
          
          // OIDC endpoints
          authorizationURL: process.env.SUPABASE_OIDC_AUTH_URL || 'https://[PROJECT_REF].supabase.co/auth/v1/authorize',
          tokenURL: process.env.SUPABASE_OIDC_TOKEN_URL || 'https://[PROJECT_REF].supabase.co/auth/v1/token',
          userInfoURL: process.env.SUPABASE_OIDC_USERINFO_URL || 'https://[PROJECT_REF].supabase.co/auth/v1/user',
          
          // Client credentials
          clientID: process.env.SUPABASE_OIDC_CLIENT_ID || 'strapi-cms',
          clientSecret: process.env.SUPABASE_OIDC_CLIENT_SECRET || 'your-client-secret',
          
          // OIDC configuration
          scope: 'openid email profile',
          responseType: 'code',
          grantType: 'authorization_code',
          
          // Redirect URLs
          redirectURI: process.env.STRAPI_OIDC_REDIRECT_URL || 'http://localhost:1337/admin/auth/callback',
          
          // User mapping configuration
          userMapping: {
            // Map Supabase user fields to Strapi user fields
            username: 'preferred_username',
            email: 'email',
            firstname: 'given_name',
            lastname: 'family_name',
            groups: 'app_metadata.groups',
            role: 'role'
          },
          
          // Role mapping
          roleMapping: {
            // Map Supabase roles to Strapi roles
            'admin': 'Administrator',
            'moderator': 'Editor',
            'user': 'Author'
          },
          
          // Group mapping
          groupMapping: {
            // Map Supabase groups to Strapi roles
            'developers': 'Administrator',
            'marketing': 'Editor',
            'support': 'Author'
          },
          
          // Auto-create users
          autoCreateUsers: true,
          
          // Default role for new users
          defaultRole: 'Author',
          
          // JWT verification
          jwtSecret: process.env.SUPABASE_JWT_SECRET || 'your-jwt-secret',
          
          // Additional OIDC parameters
          additionalParams: {
            prompt: 'login',
            access_type: 'offline'
          }
        }
      }
    }
  }
};
