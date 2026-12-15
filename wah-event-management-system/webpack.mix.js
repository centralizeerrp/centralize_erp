const mix = require('laravel-mix');

mix.js('node_modules/html5-qrcode/html5-qrcode.min.js', 'public/js')
   .js('resources/js/qrcode_scanner/qrscanner.js', 'public/js');