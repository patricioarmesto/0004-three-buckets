FROM node:22-alpine AS build
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml tsconfig.base.json vitest.workspace.ts ./
COPY packages ./packages
COPY apps/api ./apps/api
RUN pnpm install --frozen-lockfile
RUN pnpm --filter @tree-buckets/api... build

FROM node:22-alpine
WORKDIR /app
RUN corepack enable
ENV NODE_ENV=production
ENV DATABASE_PATH=/data/tree-buckets.db
COPY --from=build /app /app
VOLUME ["/data"]
EXPOSE 3001
CMD ["pnpm", "--filter", "@tree-buckets/api", "start"]
