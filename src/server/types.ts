export type EnvBindings = {
  DB: D1Database;
  R2: R2Bucket;
  ASSETS: Fetcher;
  DEFAULT_ORG_ID?: string;
  MAX_UPLOAD_SIZE_MB?: string;
};

export type AppVariables = {
  actor: string;
};
