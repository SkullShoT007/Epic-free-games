# Use Node 20 on Alpine for small image
FROM node:20-alpine

WORKDIR /app

# Install dependencies
COPY package.json package-lock.json* .npmrc* ./
RUN npm ci --omit=dev || npm install --omit=dev

# Copy source
COPY . .

ENV NODE_ENV=production

# Create data dir for state (not persisted in ephemeral FS unless provider mounts volume)
RUN mkdir -p data

# Start the bot
CMD ["npm", "start"]
