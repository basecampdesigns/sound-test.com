# Deployment Guide - Sound Test

This guide covers deploying Sound Test to Vercel for production.

## Prerequisites

- Vercel account (free tier available)
- GitHub repository with the code
- Domain name (optional, Vercel provides free subdomain)

## One-Click Deployment

### Option 1: Deploy from GitHub (Recommended)

1. **Push code to GitHub**:
   ```bash
   git add .
   git commit -m "Initial MVP release"
   git push origin main
   ```

2. **Deploy with Vercel**:
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository
   - Vercel will auto-detect Next.js settings
   - Click "Deploy"

### Option 2: Deploy with Vercel CLI

1. **Install Vercel CLI**:
   ```bash
   npm i -g vercel
   ```

2. **Deploy**:
   ```bash
   vercel --prod
   ```

## Environment Variables

### Required Variables

Set these in your Vercel project settings:

```bash
NEXT_PUBLIC_APP_URL=https://your-domain.com
```

### Optional Variables

```bash
# Analytics (optional)
NEXT_PUBLIC_PLAUSIBLE_DOMAIN=your-domain.com
NEXT_PUBLIC_GA4_MEASUREMENT_ID=G-XXXXXXXXXX
```

## Build Configuration

Vercel automatically detects Next.js projects. Default settings:

- **Build Command**: `npm run build`
- **Output Directory**: `.next`
- **Install Command**: `npm install`
- **Development Command**: `npm run dev`

## Custom Headers

The project includes required headers for SharedArrayBuffer support:

```javascript
// next.config.js
async headers() {
  return [
    {
      source: "/(.*)",
      headers: [
        {
          key: "Cross-Origin-Embedder-Policy",
          value: "require-corp",
        },
        {
          key: "Cross-Origin-Opener-Policy", 
          value: "same-origin",
        },
      ],
    },
  ];
}
```

## Domain Configuration

### Custom Domain (Optional)

1. In Vercel dashboard, go to your project
2. Click "Domains" tab
3. Add your custom domain
4. Follow DNS configuration instructions

### SSL Certificate

Vercel automatically provides SSL certificates for all domains.

## Performance Optimization

### Build Optimization

- Static generation for all pages
- Optimized bundle sizes
- Image optimization enabled
- Compression enabled

### Core Web Vitals

Target metrics:
- **LCP**: < 2.5s
- **FID**: < 100ms  
- **CLS**: < 0.1

## Monitoring

### Built-in Analytics

Vercel provides built-in analytics for:
- Page views
- Performance metrics
- Core Web Vitals
- Geographic data

### External Analytics

Configure optional analytics:
- Plausible (privacy-focused)
- Google Analytics 4

## Troubleshooting

### Common Issues

1. **Build Failures**:
   - Check Node.js version (18+ required)
   - Verify all dependencies installed
   - Check for TypeScript errors

2. **Audio Not Working**:
   - Verify SharedArrayBuffer headers are set
   - Check browser compatibility
   - Test in incognito mode

3. **SEO Issues**:
   - Verify sitemap.xml is accessible
   - Check robots.txt
   - Validate meta tags

### Support

- Check Vercel documentation
- Review Next.js deployment guide
- Check project issues on GitHub

## Post-Deployment Checklist

See `MVP_QA_CHECKLIST.md` for detailed post-deployment verification steps.

## Rollback

If issues occur:

1. **Revert to previous deployment**:
   - Go to Vercel dashboard
   - Click "Deployments" tab
   - Click "Promote" on previous stable version

2. **Emergency rollback**:
   ```bash
   vercel --prod --force
   ```

## Maintenance

### Regular Updates

- Keep dependencies updated
- Monitor Core Web Vitals
- Check for security updates
- Review analytics data

### Scaling

Vercel automatically handles:
- CDN distribution
- Edge functions
- Serverless scaling
- Global performance
