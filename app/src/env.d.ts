interface ImportMetaEnv {
  VITE_SUPABASE_URL?: string;
  VITE_SUPABASE_ANON_KEY?: string;
  MODE?: string;
  DEV?: boolean;
  PROD?: boolean;
  VITE_TWELVE_DATA_API_KEY?: string;
  VITE_ALPHA_VANTAGE_API_KEY?: string;
  VITE_FINNHUB_API_KEY?: string;
}

interface ImportMeta {
  env: ImportMetaEnv;
}
