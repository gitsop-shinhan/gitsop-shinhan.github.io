export const env = {
  NEXT_PUBLIC_ENABLE_LOGIN_SURFACE_MOTION:
    process.env.NEXT_PUBLIC_ENABLE_LOGIN_SURFACE_MOTION || 'true',
} as const;
