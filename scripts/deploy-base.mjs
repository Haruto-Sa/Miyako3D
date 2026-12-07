// GitHub Pages serves the project under its repository name. Cloudflare serves it at the root.
const repositoryName = process.env.GITHUB_REPOSITORY?.split('/')[1] ?? 'Miyako3D';
export const deployPrefix = process.env.DEPLOY_TARGET === 'gh-pages' ? `/${repositoryName}` : '';
