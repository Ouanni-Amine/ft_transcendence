set -e
npx prisma db push
if [ "$RUN_SEED" = "true" ]; then npx prisma db seed; fi
exec npm run start