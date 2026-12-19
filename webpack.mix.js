const mix = require('laravel-mix');

mix
    .js('resources/js/index.jsx', 'public/js')   // ← index.jsx
    .react()
    .webpackConfig({
        resolve: { extensions: ['.js', '.jsx'] },
    })
    .version()
    .disableNotifications();