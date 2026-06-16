import getEnv from './env';

const env = getEnv();

export const appConfig = {
  appName: env.appName,
  apiBaseUrl: env.apiBaseUrl,
};

export default appConfig;
