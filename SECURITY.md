# Security Overview

This document outlines the security measures implemented in Mail Copilot and recommendations for production deployment.

## Implemented Security Measures

### 1. Authentication & Authorization

✅ **OAuth 2.0 with Google**
- Secure authentication flow using Google OAuth
- No password storage required
- Token-based session management

✅ **JWT Session Management**
- HttpOnly cookies prevent XSS access to tokens
- Signed with `JWT_SECRET` for integrity
- Server-side validation on every request

✅ **Encrypted Token Storage**
- OAuth refresh tokens encrypted with AES-256-GCM
- Encryption key stored in environment variables
- Tokens never exposed to client-side code

### 2. Database Security

✅ **Row-Level Security (RLS)**
- All tables have RLS policies enabled
- Users can only access their own data
- Implemented in `002_row_level_security.sql`

✅ **Service Role Key Protection**
- Used only in server-side code
- Never exposed to client bundle
- Environment variable validation on startup

✅ **SQL Injection Prevention**
- Parameterized queries via Supabase client
- No raw SQL with user input

### 3. API Security

✅ **Server-Side API Calls**
- Gmail API, OpenAI API called only from server
- API keys never sent to client
- All sensitive operations use `requireAuth()`

✅ **CORS Protection**
- Next.js default CORS policies
- API routes accessible only from same origin

✅ **Input Validation**
- All API endpoints validate inputs
- Type checking with TypeScript
- Validation errors return 400 status

### 4. Email Security

✅ **Gmail API Scopes**
- Minimal required scopes: `gmail.readonly`, `gmail.modify`
- No access to send emails directly
- Drafts created for manual review before sending

✅ **Token Refresh Handling**
- Automatic token refresh on expiry
- Graceful handling of revoked tokens
- User re-authentication when needed

### 5. Data Protection

✅ **Environment Variables**
- All secrets in `.env.local` (not committed)
- `.env.example` provides template without secrets
- Validation on app startup

✅ **Logging**
- Structured logging with context
- No sensitive data logged (tokens, passwords)
- Error messages sanitized for client

### 6. XSS Prevention

✅ **React Automatic Escaping**
- All user content escaped by React
- No `dangerouslySetInnerHTML` usage
- Email content displayed as text

✅ **Content Security Policy** (Recommended for production)
```javascript
// Add to next.config.mjs
const securityHeaders = [
  {
    key: 'Content-Security-Policy',
    value: "default-src 'self'; script-src 'self' 'unsafe-eval'; style-src 'self' 'unsafe-inline';"
  }
]
```

## Production Recommendations

### 1. Secret Management

🔒 **Use a Secret Manager**
```bash
# Instead of .env.local in production, use:
# - Vercel Environment Variables (encrypted at rest)
# - AWS Secrets Manager
# - HashiCorp Vault
```

🔒 **Rotate Secrets Regularly**
```bash
# Generate new secrets quarterly
openssl rand -base64 32  # New JWT_SECRET
openssl rand -hex 32     # New ENCRYPTION_KEY
```

### 2. HTTPS & Certificates

🔒 **Enforce HTTPS**
```javascript
// middleware.ts
export function middleware(request) {
  if (request.headers.get('x-forwarded-proto') !== 'https') {
    return NextResponse.redirect(`https://${request.headers.get('host')}${request.url}`)
  }
}
```

🔒 **HSTS Headers**
```javascript
// next.config.mjs
headers: [{
  key: 'Strict-Transport-Security',
  value: 'max-age=31536000; includeSubDomains'
}]
```

### 3. Rate Limiting

🔒 **API Rate Limiting**
```typescript
// lib/rate-limit.ts (example)
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(10, "10 s"),
});

export async function checkRateLimit(identifier: string) {
  const { success } = await ratelimit.limit(identifier);
  return success;
}
```

### 4. CSRF Protection

🔒 **Add CSRF Tokens**
```typescript
// For production, consider using next-auth or similar
// which provides built-in CSRF protection
```

### 5. Monitoring & Alerts

🔒 **Error Tracking**
- Set up Sentry or similar for production errors
- Monitor failed login attempts
- Alert on unusual API usage patterns

🔒 **Audit Logging**
```typescript
// Log important actions
logger.info('Draft approved', {
  userId,
  draftId,
  timestamp: new Date().toISOString(),
  ip: request.headers.get('x-forwarded-for')
});
```

### 6. Data Retention

🔒 **Email Retention Policy**
```sql
-- Example: Auto-delete processed emails older than 90 days
CREATE OR REPLACE FUNCTION delete_old_processed_emails()
RETURNS void AS $$
BEGIN
  DELETE FROM emails
  WHERE status = 'completed'
    AND processed_at < NOW() - INTERVAL '90 days';
END;
$$ LANGUAGE plpgsql;
```

🔒 **Token Cleanup**
```sql
-- Example: Remove expired sessions
DELETE FROM users
WHERE last_activity < NOW() - INTERVAL '30 days';
```

## Security Checklist for Production

### Before Deployment

- [ ] All secrets rotated from development values
- [ ] HTTPS enforced on all routes
- [ ] Rate limiting enabled on public endpoints
- [ ] Error tracking configured (Sentry, etc.)
- [ ] Database backups configured
- [ ] OAuth redirect URIs updated to production domain
- [ ] Content Security Policy headers added
- [ ] HSTS headers configured
- [ ] Audit logging enabled for sensitive actions

### After Deployment

- [ ] Penetration testing performed
- [ ] Security audit completed
- [ ] Incident response plan documented
- [ ] Team trained on security procedures
- [ ] Regular security updates scheduled

## Vulnerability Reporting

If you discover a security vulnerability, please report it to:
- **Email**: security@vanborgmakelaardij.nl (replace with actual)
- **Expected response time**: 48 hours

Please include:
- Description of the vulnerability
- Steps to reproduce
- Potential impact
- Suggested fix (if any)

## Known Limitations

### 1. Token Storage
**Current**: OAuth tokens encrypted with app-level key in environment variable
**Risk**: If `ENCRYPTION_KEY` is compromised, tokens can be decrypted
**Mitigation**: Use hardware security module (HSM) or cloud KMS in production

### 2. CSRF Protection
**Current**: Basic protection via HttpOnly cookies with SameSite
**Risk**: Potential CSRF attacks on state-changing operations
**Mitigation**: Implement CSRF tokens or use production auth library

### 3. Rate Limiting
**Current**: Relies on Vercel's default protection
**Risk**: Potential DoS or brute force attacks
**Mitigation**: Implement explicit rate limiting with Redis

### 4. Audit Logging
**Current**: Application logs via console
**Risk**: No persistent audit trail for compliance
**Mitigation**: Implement structured audit logging to dedicated service

## Compliance Notes

### GDPR Considerations
- User data stored in Supabase (EU region recommended for GDPR)
- Users should be able to request data deletion
- Email content contains PII - retention policies required

### Data Processing Agreement
- OpenAI API processes email content
- Review OpenAI's Data Processing Addendum
- Consider data residency requirements

## Security Updates

This document should be reviewed and updated:
- After each security audit
- When new features are added
- Quarterly as part of security review
- After any security incident

---

**Last Updated**: 2025-01-01
**Next Review**: 2025-04-01
