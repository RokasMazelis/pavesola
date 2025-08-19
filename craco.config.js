// craco.config.js
const webpack = require('webpack');

module.exports = {
    webpack: {
        configure: (webpackConfig) => {
            webpackConfig.resolve.fallback = {
                ...webpackConfig.resolve.fallback,
                process: require.resolve("process/browser.js"),
            };

            webpackConfig.plugins.push(
                new webpack.ProvidePlugin({
                    process: "process/browser.js",
                })
            );

            return webpackConfig;
        },
    },
};
