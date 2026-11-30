const path = require('path');

const CopyWebpackPlugin = require('copy-webpack-plugin');

const packageJson = path.resolve(__dirname, '../node_modules/govuk-frontend/package.json');
const root = path.resolve(packageJson, '..', 'dist', 'govuk');
const sass = path.resolve(root, 'index.scss');
const javascript = path.resolve(root, 'all.mjs');
const components = path.resolve(root, 'components');
const assets = path.resolve(root, 'assets');
const fonts = path.resolve(assets, 'fonts');
const images = path.resolve(assets, 'images');
const appleTouchIcon = path.join(images, 'govuk-icon-180.png');

const copyGovukTemplateAssets = new CopyWebpackPlugin({
  patterns: [
    { from: fonts, to: 'assets/fonts' },
    { from: images, to: 'assets/images' },
    { from: `${assets}/manifest.json`, to: 'assets/manifest.json' },
    { from: appleTouchIcon, to: 'apple-touch-icon.png' },
    { from: appleTouchIcon, to: 'apple-touch-icon-precomposed.png' },
  ],
});

module.exports = {
  paths: { template: root, components, sass, javascript, assets },
  plugins: [copyGovukTemplateAssets],
};
