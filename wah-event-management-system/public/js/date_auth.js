// Used to minimized query errors for creating events

    // Get the start date and end date inputs
    const startDateInput = document.getElementById('start_at');
    const endDateInput = document.getElementById('end_at');

    // Add event listeners to the inputs
    startDateInput.addEventListener('change', validateDates);
    endDateInput.addEventListener('change', validateDates);

// Function to validate the dates
function validateDates() {
    const startDate = new Date(startDateInput.value);
    const endDate = new Date(endDateInput.value);
    const currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);


    // Check if the start date is after the end date
    if (startDate > endDate) {

        console.log(currentDate);
        alert('End date should be after or equal to the start date.');
        startDateInput.value = '';
        endDateInput.value  = '';
    }

    // Check if start date is in the past
    else if (startDate < currentDate ) {
        console.log(startDate);
        console.log(startDate < currentDate);
        console.log(currentDate);
        alert('You cannot create past events. Please choose a start date equal to or greater than today.');
        // startDateInput.value = currentDate.toISOString().slice(0, 10); // Set the start date to today's date
        startDateInput.value = '';
        endDateInput.value = '';
    }
}
