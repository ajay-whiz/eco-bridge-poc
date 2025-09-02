# Supabase OIDC Setup Guide

## 1. Supabase Project Configuration

### 1.1 Create Supabase Project
1. Go to [https://supabase.com](https://supabase.com)
2. Create new project
3. Note your project reference ID and URL

### 1.2 Enable OIDC Provider
1. Go to Authentication > Settings
2. Enable "OpenID Connect (OIDC)"
3. Note the discovery endpoint: `https://[PROJECT_REF].supabase.co/auth/v1/.well-known/openid_configuration`

### 1.3 OIDC App Registrations

#### Angular App
- **Client ID**: `angular-frontend`
- **Redirect URLs**: 
  - `http://localhost:4000/auth/callback`
  - `https://yourdomain.com/auth/callback`
- **Grant Types**: `authorization_code`, `refresh_token`

#### Node.js BFF
- **Client ID**: `nodejs-bff`
- **Redirect URLs**:
  - `http://localhost:3000/auth/callback`
  - `https://yourdomain.com/api/auth/callback`
- **Grant Types**: `authorization_code`

#### Strapi CMS
- **Client ID**: `strapi-cms`
- **Redirect URLs**:
  - `http://localhost:1337/admin/auth/callback`
  - `https://yourdomain.com/admin/auth/callback`
- **Grant Types**: `authorization_code`

#### NodeBB Forum
- **Client ID**: `nodebb-forum`
- **Redirect URLs**:
  - `http://localhost:4567/forum/auth/oidc/callback`
  - `https://yourdomain.com/forum/auth/oidc/callback`
- **Grant Types**: `authorization_code`

### 1.4 Expected JWT Claims Structure
```json
{
  "sub": "user-uuid",
  "email": "user@example.com",
  "role": "user|admin|moderator",
  "app_metadata": {
    "groups": ["developers", "marketing"],
    "provider": "supabase"
  },
  "iat": 1234567890,
  "exp": 1234567890
}
```

### 1.5 Environment Variables Template
```bash
# Copy this to each application's .env file
SUPABASE_URL=https://[PROJECT_REF].supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
SUPABASE_JWT_SECRET=your-jwt-secret
```

## 2. Next Steps
After completing this setup:
1. Proceed to Phase 2: Angular Integration
2. Ensure all redirect URLs are properly configured
3. Test OIDC discovery endpoint accessibility
