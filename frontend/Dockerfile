# Build stage
FROM node:18 AS build

WORKDIR /app

# Install dependencies first (cached when package files don't change)
COPY package*.json ./
# Use npm ci for reproducible installs and include legacy peer deps flag
RUN npm ci --legacy-peer-deps --silent

# Copy source and build
COPY . .
RUN npm run build

# Run stage

FROM nginx:alpine

# Copy custom nginx config
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy React build folder
COPY --from=build /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
