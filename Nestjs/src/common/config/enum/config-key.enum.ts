export enum ConfigKey {
  DB_TYPE = 'DB_TYPE',
  DB_HOST = 'DB_HOST',
  DB_PORT = 'DB_PORT',
  DB_USER = 'DB_USER',
  DB_SYNC = 'DB_SYNC',
  DB_PASSWORD = 'DB_PASSWORD',
  DB_DATABASE = 'DB_DATABASE',
  JWT_TOKEN_SECRET = 'JWT_TOKEN_SECRET',
  JWT_TOKEN_EXPIRE_IN = 'JWT_TOKEN_EXPIRE_IN',
  JWT_REFRESH_TOKEN_SECRET = 'JWT_REFRESH_TOKEN_SECRET',
  JWT_REFRESH_TOKEN_EXPIRE_IN = 'JWT_REFRESH_TOKEN_EXPIRE_IN',
  APP_PORT = 'APP_PORT',
  APP_BASE_URL = 'APP_BASE_URL',
  GOOGLE_CLIENT_ID = 'GOOGLE_CLIENT_ID',
}

// GOOGLE_CLIENT_ID est optionnel afin que l'API démarre même si la connexion Google n'est pas configurée.
export const configMinimalKeys: ConfigKey[] = (
  Object.keys(ConfigKey) as ConfigKey[]
).filter((key) => key !== ConfigKey.GOOGLE_CLIENT_ID);
