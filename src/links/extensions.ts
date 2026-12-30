export const ASSET_EXTENSION =
  /\.(?:avif|css|gif|ico|jpeg|jpg|js|json|map|mjs|otf|png|svg|ttf|webp|woff2?)$/i

export function hasAssetExtension(pathname: string): boolean {
  return ASSET_EXTENSION.test(pathname.slice(pathname.lastIndexOf("/") + 1))
}
