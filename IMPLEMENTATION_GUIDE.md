# Supabase OIDC SSO Implementation Guide

## Overview
This guide provides step-by-step instructions for implementing Supabase OIDC SSO across your 4-application stack: Angular 19, Node.js BFF, Strapi v5, and NodeBB v4.4.6.

## Prerequisites
- Node.js 18+ installed
- PostgreSQL database running
- Supabase account and project
- Basic understanding of OAuth 2.0 and OIDC

## Phase 1: Supabase OIDC Setup

### 1.1 Create Supabase Project
1. Go to [https://supabase.com](https://supabase.com)
2. Create new project
3. Note your project reference ID and URL
4. Go to Authentication > Settings
5. Enable "OpenID Connect (OIDC)"

### 1.2 Configure OIDC Applications
Create 4 OIDC applications in Supabase:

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

### 1.3 Get Required Credentials
From your Supabase project dashboard:
- Project URL: `https://[PROJECT_REF].supabase.co`
- Anon Key
- Service Role Key
- JWT Secret

## Phase 2: Angular Integration

### 2.1 Install Dependencies
```bash
cd FRONTEND
npm install @supabase/supabase-js --legacy-peer-deps
```

### 2.2 Configure Environment
Update `FRONTEND/src/environments/environment.ts`:
```typescript
export const environment = {
  production: false,
  supabase: {
    url: 'https://[PROJECT_REF].supabase.co',
    anonKey: 'your-anon-key',
    oidc: {
      clientId: 'angular-frontend',
      redirectUrl: 'http://localhost:4000/auth/callback'
    }
  }
};
```

### 2.3 Add Routes
Add these routes to your Angular routing configuration:
```typescript
const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'auth/callback', component: AuthCallbackComponent },
  // ... other routes
];
```

### 2.4 Update App Module
Add the new components and services to your app module:
```typescript
@NgModule({
  declarations: [
    LoginComponent,
    AuthCallbackComponent,
    LogoutButtonComponent
  ],
  providers: [
    SupabaseAuthService,
    LogoutService
  ]
})
export class AppModule { }
```

### 2.5 Test Angular Integration
1. Start Angular app: `npm start`
2. Navigate to `/login`
3. Click "Sign in with SSO"
4. Complete OIDC flow
5. Verify callback handling

## Phase 3: Node.js BFF Integration

### 3.1 Install Dependencies
```bash
cd BACKEND
npm install jose express-rate-limit
```

### 3.2 Configure Environment
Create `.env` file from `env.example`:
```bash
cp env.example .env
# Edit .env with your Supabase credentials
```

### 3.3 Update Main App
Add the auth routes to your main Express app:
```javascript
// app.js or index.js
const authRoutes = require('./routes/auth');
app.use('/api/auth', authRoutes);
```

### 3.4 Test BFF Integration
1. Start backend: `npm start`
2. Test protected endpoint: `GET /api/auth/me`
3. Include Authorization header: `Bearer <token>`
4. Verify JWT validation

## Phase 4: Strapi Integration

### 4.1 Install OIDC Plugin
```bash
cd CMS
npm install strapi-plugin-sso
```

### 4.2 Configure Environment
Create `.env` file from `env.example`:
```bash
cp env.example .env
# Edit .env with your Supabase credentials
```

### 4.3 Update Strapi Configuration
The `config/plugins.js` file is already configured. Ensure your environment variables are set.

### 4.4 Test Strapi Integration
1. Start Strapi: `npm run develop`
2. Go to admin panel: `http://localhost:1337/admin`
3. Look for SSO login option
4. Test OIDC authentication

## Phase 5: NodeBB Integration

### 5.1 Install OIDC Plugin
```bash
cd CONVERSATION
npm install nodebb-plugin-sso-oidc
```

### 5.2 Configure Environment
Create `.env` file from `env.example`:
```bash
cp env.example .env
# Edit .env with your Supabase credentials
```

### 5.3 Update NodeBB Configuration
The `config.json` file is already updated with OIDC settings.

### 5.4 Restart NodeBB
```bash
cd CONVERSATION
./nodebb stop
./nodebb build
./nodebb start
```

### 5.5 Test NodeBB Integration
1. Go to forum: `http://localhost:4567`
2. Look for SSO login option
3. Test OIDC authentication
4. Verify user creation and role mapping

## Phase 6: Unified Logout

### 6.1 Test Logout Flow
1. Login to any application
2. Use the logout button
3. Verify logout from all applications
4. Check Supabase session termination

### 6.2 Verify Logout Endpoints
Test these endpoints work correctly:
- Angular: `supabase.auth.signOut()`
- BFF: `POST /api/auth/logout`
- Strapi: Admin panel logout
- NodeBB: Forum logout

## Phase 7: Security Hardening

### 7.1 Environment Security
- [ ] Use strong, unique secrets
- [ ] Enable HTTPS in production
- [ ] Set secure cookie flags
- [ ] Implement rate limiting

### 7.2 Testing Security
- [ ] Test JWT validation
- [ ] Verify role-based access control
- [ ] Test rate limiting
- [ ] Check CORS configuration

### 7.3 Production Deployment
- [ ] Update all URLs to production domains
- [ ] Enable HTTPS everywhere
- [ ] Set production environment variables
- [ ] Configure monitoring and logging

## Testing Checklist

### Integration Testing
- [ ] **Angular → Supabase**: OIDC login flow
- [ ] **Angular → BFF**: API calls with JWT
- [ ] **Strapi → Supabase**: Admin authentication
- [ ] **NodeBB → Supabase**: Forum authentication
- [ ] **Unified Logout**: All applications

### Security Testing
- [ ] **JWT Validation**: Invalid/expired tokens
- [ ] **Role Access**: Different user roles
- [ ] **Rate Limiting**: Excessive requests
- [ ] **CORS**: Cross-origin requests

### User Experience Testing
- [ ] **Single Login**: Login once, access all apps
- [ ] **Session Persistence**: Maintain login across apps
- [ ] **Error Handling**: Graceful error messages
- [ ] **Loading States**: Proper loading indicators

## Troubleshooting

### Common Issues

#### JWT Validation Failures
- Check `SUPABASE_JWT_SECRET` is correct
- Verify JWT algorithm (HS256)
- Check token expiration

#### OIDC Callback Errors
- Verify redirect URLs match exactly
- Check client ID and secret
- Ensure OIDC is enabled in Supabase

#### CORS Issues
- Check CORS configuration in all apps
- Verify origin URLs are correct
- Test with browser developer tools

#### User Mapping Issues
- Check claim mapping configuration
- Verify Supabase user metadata
- Test with different user roles

### Debug Steps
1. Check browser console for errors
2. Verify environment variables
3. Check application logs
4. Test OIDC discovery endpoint
5. Verify JWT token contents

## Production Deployment

### Environment Setup
1. **Supabase**: Update redirect URLs to production domains
2. **Angular**: Build and deploy with production environment
3. **BFF**: Deploy with production environment variables
4. **Strapi**: Deploy with production configuration
5. **NodeBB**: Update configuration for production

### Monitoring
- Set up logging for authentication events
- Monitor JWT validation failures
- Track user login/logout patterns
- Set up alerts for security events

### Maintenance
- Regular security updates
- Monitor dependency vulnerabilities
- Review access logs
- Update OIDC configurations as needed

## Support & Resources

### Documentation
- [Supabase Documentation](https://supabase.com/docs)
- [OpenID Connect Specification](https://openid.net/connect/)
- [JWT.io](https://jwt.io/) - JWT debugging tool

### Community
- Supabase Discord community
- Strapi community forums
- NodeBB community support

### Security Resources
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [NIST Cybersecurity Framework](https://www.nist.gov/cyberframework)

## Conclusion

This implementation guide provides a complete path to implementing Supabase OIDC SSO across your application stack. Follow each phase carefully, test thoroughly, and ensure security best practices are implemented.

For additional support or questions, refer to the documentation links above or reach out to the respective communities.
