/** Only allows paths on this site, so `?callbackUrl=` can't send people elsewhere. */
export function safeRedirectPath(value: string | null | undefined, fallback = "/") {
  const isLocalPath =
    !!value && value.startsWith("/") && !value.startsWith("//") && !/[\\\x00-\x1f]/.test(value);

  return isLocalPath ? value : fallback;
}
