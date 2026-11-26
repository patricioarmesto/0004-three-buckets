FROM node:22-alpine
WORKDIR /app
RUN corepack enable
ENV NODE_ENV=production
ENV DATABASE_PATH=/data/three-buckets.db
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml tsconfig.base.json vitest.workspace.ts ./
COPY packages ./packages
COPY apps/api ./apps/api
RUN pnpm install --frozen-lockfile
VOLUME ["/data"]
EXPOSE 3001
CMD ["pnpm", "--filter", "@three-buckets/api", "start"]
