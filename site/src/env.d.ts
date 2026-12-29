interface ImportMetaEnv {
  /** The address of the script in google/ that receives form answers. */
  readonly PUBLIC_FORMS_URL: string;
  /** "yes" only on the live site: lets Google list its pages. */
  readonly PUBLIC_LIVE?: string;
}
declare const process: { env: Record<string, string | undefined> };
