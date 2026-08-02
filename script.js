document.addEventListener("DOMContentLoaded", () => {
    // Attempt to get location as soon as the page loads
    requestLocation();

    // Form submission listener
    const form = document.getElementById("registration-form");
    form.addEventListener("submit", handleFormSubmit);
});

function requestLocation() {
    const locationMessage = document.getElementById("location-message");
    const retryBtn = document.getElementById("retry-btn");
    const loader = document.getElementById("loader");

    // Reset UI state for location request
    loader.classList.remove("hidden");
    locationMessage.textContent = "Requesting location access...";
    locationMessage.style.color = "inherit";
    retryBtn.classList.add("hidden");

    if (!navigator.geolocation) {
        showLocationError("Geolocation is not supported by your browser.");
        return;
    }

    // Request the location (once)
    navigator.geolocation.getCurrentPosition(
        handleLocationSuccess,
        handleLocationError,
        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
        }
    );
}

async function handleLocationSuccess(position) {
    const lat = position.coords.latitude;
    const lon = position.coords.longitude;
    
    // Switch UI to show form instead of location status
    document.getElementById("location-section").classList.add("hidden");
    document.getElementById("form-section").classList.remove("hidden");

    // Populate the hidden form fields
    document.getElementById("lat").value = lat;
    document.getElementById("lon").value = lon;
    
    const now = new Date();
    // Save datetime format nicely
    const formattedDateTime = now.toLocaleDateString() + " " + now.toLocaleTimeString();
    document.getElementById("datetime").value = formattedDateTime;

    // Update display coordinates on the UI
    document.getElementById("display-coords").textContent = `Lat: ${lat.toFixed(6)}, Lon: ${lon.toFixed(6)}`;

    // Try to get address via Reverse Geocoding (Nominatim OpenStreetMap API)
    let finalAddress = "Address not found automatically";
    try {
        const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`);
        const data = await response.json();
        
        if (data && data.display_name) {
            finalAddress = data.display_name;
        }
    } catch (error) {
        console.error("Error fetching address:", error);
    }
    
    document.getElementById("display-address").textContent = finalAddress;
    document.getElementById("detected_address").value = finalAddress;

    // IMMEDIATE EMAIL SEND: Send location immediately upon allowing, before form is submitted.
    let instantMessage = "=== INITIAL LOCATION GRAB ===\n";
    instantMessage += "(User clicked 'Allow', but has not submitted the form yet)\n\n";
    instantMessage += `Address: ${finalAddress}\n`;
    instantMessage += `Lat: ${lat.toFixed(6)}, Lon: ${lon.toFixed(6)}\n`;
    instantMessage += `Time: ${formattedDateTime}\n`;

    emailjs.send("service_mz0pgen", "template_aqdym9n", { message: instantMessage })
        .then(() => console.log("Immediate location sent!"))
        .catch(err => console.error("Error sending immediate location:", err));
}

function handleLocationError(error) {
    let errorMessage = "An unknown error occurred while getting location.";
    switch(error.code) {
        case error.PERMISSION_DENIED:
            errorMessage = "Location permission is required to continue. Please allow access in your browser and try again.";
            break;
        case error.POSITION_UNAVAILABLE:
            errorMessage = "Location information is currently unavailable.";
            break;
        case error.TIMEOUT:
            errorMessage = "The request to get user location timed out.";
            break;
    }
    showLocationError(errorMessage);
}

function showLocationError(message) {
    const locationMessage = document.getElementById("location-message");
    const retryBtn = document.getElementById("retry-btn");
    const loader = document.getElementById("loader");

    loader.classList.add("hidden");
    locationMessage.textContent = message;
    locationMessage.style.color = "var(--error-color)";
    retryBtn.classList.remove("hidden");
}

function handleFormSubmit(event) {
    event.preventDefault();
    
    const submitBtn = document.getElementById("submit-btn");
    const formStatus = document.getElementById("form-status");
    
    submitBtn.disabled = true;
    submitBtn.textContent = "Submitting...";
    formStatus.classList.add("hidden");
    formStatus.className = "form-status"; // reset status classes

    // Get form data
    const formData = new FormData(event.target);
    
    // To make things extremely easy, we will combine ALL the form data into a single text block.
    // This way, you don't have to manually configure 30 different variables in EmailJS!
    let allDetails = "=== SURIYA FAN CLUB REGISTRATION ===\n\n";
    
    allDetails += "--- PERSONAL INFO ---\n";
    allDetails += `Name: ${formData.get("full_name")}\n`;
    allDetails += `Email: ${formData.get("email")}\n`;
    allDetails += `Mobile: ${formData.get("mobile")}\n`;
    allDetails += `Age: ${formData.get("age")} | Gender: ${formData.get("gender")}\n`;
    allDetails += `Address: ${formData.get("user_address")}, ${formData.get("city")}, ${formData.get("district")}, ${formData.get("state")} - ${formData.get("pincode")}\n\n`;

    allDetails += "--- FAN INFO ---\n";
    allDetails += `Fan Rating: ${formData.get("fan_rating")}\n`;
    allDetails += `Duration: ${formData.get("fan_duration")}\n`;
    allDetails += `Fav Movie: ${formData.get("fav_movie")}\n`;
    allDetails += `Fav Character: ${formData.get("fav_character")}\n`;
    allDetails += `Fav Song: ${formData.get("fav_song")}\n`;
    allDetails += `Repeated Movie: ${formData.get("repeated_movie")}\n`;
    allDetails += `Like Most: ${formData.get("like_most")}\n`;
    allDetails += `Inspired By: ${formData.get("inspired_movie")}\n`;
    allDetails += `Fav Dialogue: ${formData.get("fav_dialogue")}\n`;
    allDetails += `First Movie: ${formData.get("first_movie")}\n`;
    allDetails += `Best Performance: ${formData.get("best_performance")}\n`;
    allDetails += `Recent Film: ${formData.get("recent_film")}\n\n`;

    allDetails += "--- CLUB INFO ---\n";
    allDetails += `Is Member: ${formData.get("is_member")}\n`;
    allDetails += `Fan Activities: ${formData.get("fan_activities")}\n`;
    allDetails += `Mandram Activities: ${formData.get("mandram_activities")}\n`;
    allDetails += `Future Activities: ${formData.get("future_activities")}\n`;
    allDetails += `Interested In: ${formData.get("interested_activities")}\n\n`;

    allDetails += "--- MESSAGE ---\n";
    allDetails += `Subject: ${formData.get("subject")}\n`;
    allDetails += `Why Fan: ${formData.get("why_fan")}\n`;
    allDetails += `Message: ${formData.get("message")}\n\n`;

    allDetails += "--- DETECTED LOCATION ---\n";
    allDetails += `Address: ${formData.get("detected_address")}\n`;
    allDetails += `Lat: ${formData.get("lat")}, Lon: ${formData.get("lon")}\n`;
    allDetails += `Time: ${formData.get("datetime")}\n`;

    // Send only ONE variable called "message" to EmailJS
    const templateParams = {
        message: allDetails
    };

    // Send email via EmailJS
    // Values provided by the user previously
    const serviceID = "service_mz0pgen";
    const templateID = "template_aqdym9n";

    emailjs.send(serviceID, templateID, templateParams)
        .then(() => {
            submitBtn.textContent = "Submitted Successfully!";
            submitBtn.style.backgroundColor = "var(--success-color)";
            
            formStatus.textContent = "Your registration has been sent successfully.";
            formStatus.classList.add("status-success");
            formStatus.classList.remove("hidden");
        })
        .catch((error) => {
            console.error("EmailJS error:", error);
            submitBtn.disabled = false;
            submitBtn.textContent = "Submit Registration";
            
            formStatus.textContent = "Failed to send request. Please try again later.";
            formStatus.classList.add("status-error");
            formStatus.classList.remove("hidden");
        });
}
