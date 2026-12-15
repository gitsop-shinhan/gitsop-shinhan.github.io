FROM gitsop-node20-alpine AS builder

WORKDIR /app
COPY package.json yarn.lock* ./
COPY lib/api-sdk ./lib/api-sdk
COPY lib/mattermost-sdk ./lib/mattermost-sdk
COPY lib/pms-sdk ./lib/pms-sdk
RUN yarn install --non-interactive

COPY . .
ENV NEXT_TELEMETRY_DISABLED=1

RUN yarn build

FROM gitsop-node20-alpine AS runner

WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3050

COPY --from=builder /app/package.json /app/yarn.lock ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next ./.next

RUN addgroup -g 1001 nodejs && adduser -S nextjs -G nodejs -u 1001
USER nextjs

EXPOSE 3050
CMD ["yarn", "start"]
