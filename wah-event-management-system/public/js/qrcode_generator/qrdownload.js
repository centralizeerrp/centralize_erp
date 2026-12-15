const contentDiv = document.getElementById('qrcode');
const downloadBtn = document.getElementById('downloadBtn');

downloadBtn.addEventListener('click', function() {
    domtoimage.toBlob(contentDiv)
        .then(function(blob) {
            saveAs(blob, 'qrcode.png');
        });
});