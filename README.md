# IFS Audit Time Calculator API

This service provides an API endpoint that automates the calculation of audit duration times using the official IFS Time Calculator web tool. It uses Puppeteer for web automation to interact with the IFS Time Calculator website and return the minimum audit duration.

## Technical Stack

- Node.js
- Express.js
- Puppeteer (for web automation)
- dotenv (for environment variables)

## Prerequisites

- Node.js (v14 or higher recommended)
- Chrome/Chromium (Puppeteer requirement)
- npm or yarn

## Installation

1. Clone the repository:
```bash
git clone [repository-url]
cd IFS_audit_puppeteer
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the root directory with the following variables:
```env
PORT=3000              # Port for the API server
HEADLESS=true         # Run browser in headless mode
```

## API Specification

### Calculate Audit Time
**Endpoint**: `POST /audit-time`

**Request Body**:
```json
{
    "standard": "IFS Food 8",
    "employees": 50,
    "productScopes": ["2", "7"],
    "processingSteps": ["P2", "P7"]
}
```

**Required Fields**:
- `standard` (string): The IFS standard name
- `employees` (number): Number of employees
- `productScopes` (array): Product scope numbers or full descriptions
- `processingSteps` (array): Processing step codes or full descriptions

**Successful Response** (200):
```json
{
    "auditDuration": "Minimum audit duration: X hours"
}
```

**Error Response** (400):
```json
{
    "error": "Provide: standard (string), employees (number), productScopes (string[]), processingSteps (string[])"
}
```

## Deployment Notes for DevOps

### System Requirements

1. **Operating System**: Linux/Windows/macOS
2. **Memory**: Minimum 2GB RAM (4GB recommended)
3. **Storage**: At least 1GB free space
4. **Dependencies**:
   - Chrome/Chromium browser
   - Required system libraries for Puppeteer

### Docker Deployment (Recommended)

If deploying with Docker, here's a sample Dockerfile:

```dockerfile
FROM node:16-slim

# Install Chrome dependencies
RUN apt-get update && apt-get install -y \
    chromium \
    chromium-sandbox \
    fonts-ipafont-gothic \
    fonts-wqy-zenhei \
    fonts-thai-tlwg \
    fonts-kacst \
    fonts-freefont-ttf \
    --no-install-recommends \
    && rm -rf /var/lib/apt/lists/*

# Set up working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy source code
COPY . .

# Set environment variables
ENV PORT=3000
ENV HEADLESS=true
ENV CHROME_PATH=/usr/bin/chromium

# Expose port
EXPOSE 3000

# Start the application
CMD ["node", "src/server.js"]
```

### VM Deployment Notes

1. **Chrome/Chromium Installation**:
   ```bash
   # For Ubuntu/Debian
   apt-get update && apt-get install -y chromium-browser

   # For CentOS
   yum install -y chromium
   ```

2. **Required System Libraries**:
   ```bash
   # Ubuntu/Debian
   apt-get install -y \
       ca-certificates \
       fonts-liberation \
       libappindicator3-1 \
       libasound2 \
       libatk-bridge2.0-0 \
       libatk1.0-0 \
       libc6 \
       libcairo2 \
       libcups2 \
       libdbus-1-3 \
       libexpat1 \
       libfontconfig1 \
       libgbm1 \
       libgcc1 \
       libglib2.0-0 \
       libgtk-3-0 \
       libnspr4 \
       libnss3 \
       libpango-1.0-0 \
       libpangocairo-1.0-0 \
       libstdc++6 \
       libx11-6 \
       libx11-xcb1 \
       libxcb1 \
       libxcomposite1 \
       libxcursor1 \
       libxdamage1 \
       libxext6 \
       libxfixes3 \
       libxi6 \
       libxrandr2 \
       libxrender1 \
       libxss1 \
       libxtst6 \
       lsb-release \
       wget \
       xdg-utils
   ```

3. **Process Management**:
   - Consider using PM2 for process management:
   ```bash
   npm install -g pm2
   pm2 start src/server.js
   pm2 save
   pm2 startup
   ```

4. **Security Considerations**:
   - Run the Node.js process as a non-root user
   - Set up proper firewall rules (only allow necessary ports)
   - Use HTTPS for production deployments
   - Consider implementing rate limiting
   - Set up proper monitoring and logging

5. **Monitoring**:
   - Set up application monitoring (e.g., PM2, New Relic, or similar)
   - Monitor system resources (CPU, memory, disk usage)
   - Set up error logging and alerting

### Troubleshooting

1. **Puppeteer Issues**:
   - If you encounter "No such file or directory" for Chrome, ensure Chrome/Chromium is installed
   - For sandbox issues, you might need to run Chrome with `--no-sandbox` (already configured in code)

2. **Memory Issues**:
   - If the service crashes due to memory, adjust Node.js memory limit:
   ```bash
   export NODE_OPTIONS="--max-old-space-size=4096"
   ```

3. **Common Errors**:
   - Network timeouts: Check internet connectivity and firewall rules
   - Browser launch failures: Verify Chrome/Chromium installation
   - Port conflicts: Ensure port 3000 (or configured port) is available

## Support

For issues or questions, please:
1. Check the troubleshooting section
2. Open an issue in the repository
3. Contact the development team

## License

[Your License Here]