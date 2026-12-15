// Relative Purpose: Generate QR Code Image 
    
    // var eventCode = document.getElementById("eventCode").value;
    var targetElement = document.getElementById("targetElement").value;
    console.log("this: "+targetElement);

    // console.log(eventCode);
    // console.log(targetElement);

    var eventQRCodeElement = document.getElementById(targetElement);
    
    // JavaScript function to generate QR code and update HTML element
    var qrcode = new QRCode(eventQRCodeElement, {
        width: 500,
        height: 500
    });

    // Validate Input Field
    function makeCode() {
        var elText = document.getElementById("eventCode");
        if (!elText.value) {
            alert("Textfield did not contain any value!");
            elText.focus();
            return;
        }

        qrcode.makeCode(elText.value);
    }

    makeCode();

    $("#eventCode").on("blur", function () {
        makeCode();
    }).on("keydown", function (e) {
        if (e.keyCode == 13) {
            makeCode();
        }
    });