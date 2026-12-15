function success(result) {
    var data = {
        qrResult: result,
        currentDate: new Date().toISOString().split('T')[0]  // Get the current date
    };

    fetch('../controllers/attendance_check.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
    })
        .then(response => response.text())
        .then(responseText => {
            console.log('Response from attendance_check.php:', responseText);
            try {
                var response = JSON.parse(responseText);
                if (response.attendanceChecked) {
                    document.getElementById('result').innerHTML = `
                        <h2>Thank you</h2>
                        <p>Attendance marked successfully!</p>
                    `;
                } else {
                    document.getElementById('result').innerHTML = `
                        <h2>Error</h2>
                        <p>Failed to mark attendance.</p>
                    `;
                }
            } catch (error) {
                console.error('Error parsing JSON response:', error);
                document.getElementById('result').innerHTML = `
                    <h2>Error</h2>
                    <p>Failed to mark attendance. Please try again.</p>
                `;
            }
        })
        .catch(error => {
            console.error('Error:', error);
            document.getElementById('result').innerHTML = `
                <h2>Error</h2>
                <p>Failed to mark attendance. Please try again.</p>
            `;
        });

    setTimeout(() => {
        document.getElementById('result').innerHTML = `
            <h2>Scan QR Code Here</h2>
        `;
    }, 5000);
}
