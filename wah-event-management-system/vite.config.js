import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';

export default defineConfig({
    plugins: [
        laravel({
            input: [
                'resources/sass/app.scss',
                //'resources/css/app.css',
                'resources/js/app.js',

                 //'public/app.css',
                 //'public/js/app.js',
            ],
// THIS fixed
            server: {
                host: true
            }

        }),
    ],
});
