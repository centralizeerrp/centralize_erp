import './bootstrap';

import Alpine from 'alpinejs';

// Import qrcode_generator files
import '../../public/js/qrcode_generator/qrcode.js';
import '../../public/js/qrcode_generator/qrcode.min.js';
import '../../public/js/qrcode_generator/qrdownload.js';
import '../../public/js/qrcode_generator/qrgen.js';
import '../css/app.css';

window.Alpine = Alpine;

Alpine.start();
