/**
 * AETHER VOYAGES - MISSION CONTROL SYSTEM
 * Intelligent destination selection and travel readiness system
 */

// ============================================
// DESTINATION DATABASE
// ============================================
const DESTINATIONS = {
    Mars: { 
        temperature: -60, 
        duration: "7 months",
        price: "$2.5M"
    },
    Europa: { 
        temperature: -160, 
        duration: "1 year",
        price: "$5.8M"
    },
    Titan: { 
        temperature: -179, 
        duration: "2 years",
        price: "$8.2M"
    }
};

// ============================================
// STATE MANAGEMENT
// ============================================
let countdownInterval = null;

/**
 * Store selected destination in localStorage
 */
function storeDestination(destinationName) {
    localStorage.setItem('selectedDestination', destinationName);
}

/**
 * Retrieve selected destination from localStorage
 */
function getStoredDestination() {
    return localStorage.getItem('selectedDestination');
}

/**
 * Clear all mission data
 */
function clearMissionData() {
    localStorage.removeItem('selectedDestination');
    if (countdownInterval) {
        clearInterval(countdownInterval);
        countdownInterval = null;
    }
}

// ============================================
// PHASE 1: MISSION STATUS BANNER
// ============================================

/**
 * Create and display mission status banner
 */
function createMissionBanner() {
    // Check if banner already exists
    if (document.getElementById('mission-banner')) {
        return;
    }

    const banner = document.createElement('div');
    banner.id = 'mission-banner';
    banner.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        background: linear-gradient(90deg, rgba(107, 47, 245, 0.95), rgba(157, 78, 221, 0.95));
        color: white;
        padding: 15px 20px;
        text-align: center;
        font-family: 'Orbitron', sans-serif;
        font-size: 1.1rem;
        letter-spacing: 2px;
        z-index: 10000;
        box-shadow: 0 4px 20px rgba(107, 47, 245, 0.5);
        animation: slideDown 0.5s ease-out;
        display: none;
    `;

    // Add animation keyframes
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideDown {
            from {
                transform: translateY(-100%);
                opacity: 0;
            }
            to {
                transform: translateY(0);
                opacity: 1;
            }
        }
    `;
    document.head.appendChild(style);

    document.body.insertBefore(banner, document.body.firstChild);
}

/**
 * Update mission banner with destination
 */
function updateMissionBanner(destination) {
    const banner = document.getElementById('mission-banner');
    if (banner) {
        banner.textContent = `Mission Target Locked: ${destination.toUpperCase()}`;
        banner.style.display = 'block';
    }
}

/**
 * Hide mission banner
 */
function hideMissionBanner() {
    const banner = document.getElementById('mission-banner');
    if (banner) {
        banner.style.display = 'none';
    }
}

// ============================================
// PHASE 2: TRAVEL READINESS CHECK
// ============================================

/**
 * Evaluate destination safety and display appropriate warning
 */
function checkTravelReadiness(destinationName) {
    const destination = DESTINATIONS[destinationName];
    
    if (!destination) {
        console.error('Unknown destination:', destinationName);
        return;
    }

    const temperature = destination.temperature;
    let message = '';
    let isWarning = false;

    if (temperature < -150) {
        message = '⚠️ Extreme Environment: Special Suit Required';
        isWarning = true;
    } else {
        message = '✓ Standard Mission Conditions';
        isWarning = false;
    }

    displayReadinessAlert(message, isWarning);
}

/**
 * Display readiness alert message
 */
function displayReadinessAlert(message, isWarning) {
    // Create alert container if it doesn't exist
    let alertContainer = document.getElementById('readiness-alert');
    
    if (!alertContainer) {
        alertContainer = document.createElement('div');
        alertContainer.id = 'readiness-alert';
        alertContainer.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            padding: 30px 50px;
            border-radius: 15px;
            font-family: 'Space Grotesk', sans-serif;
            font-size: 1.2rem;
            z-index: 10001;
            box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
            text-align: center;
            min-width: 300px;
            animation: popIn 0.3s ease-out;
        `;
        document.body.appendChild(alertContainer);

        // Add animation
        const style = document.createElement('style');
        style.textContent = `
            @keyframes popIn {
                from {
                    transform: translate(-50%, -50%) scale(0.8);
                    opacity: 0;
                }
                to {
                    transform: translate(-50%, -50%) scale(1);
                    opacity: 1;
                }
            }
        `;
        document.head.appendChild(style);
    }

    // Set styling based on warning level
    if (isWarning) {
        alertContainer.style.background = 'linear-gradient(135deg, #ff3864, #ff6b6b)';
        alertContainer.style.border = '2px solid #ff0000';
        alertContainer.style.color = 'white';
    } else {
        alertContainer.style.background = 'linear-gradient(135deg, #00d4ff, #00fff7)';
        alertContainer.style.border = '2px solid #00fff7';
        alertContainer.style.color = '#0a0a0f';
    }

    alertContainer.textContent = message;
    alertContainer.style.display = 'block';

    // Auto-hide after 3 seconds
    setTimeout(() => {
        if (alertContainer) {
            alertContainer.style.display = 'none';
        }
    }, 3000);
}

// ============================================
// PHASE 3: PAYMENT VALIDATION
// ============================================

/**
 * Validate card number (16 digits)
 */
function validateCardNumber(cardNumber) {
    const cleaned = cardNumber.replace(/\s/g, '');
    return /^\d{16}$/.test(cleaned);
}

/**
 * Validate card holder name (not empty)
 */
function validateCardHolder(name) {
    return name.trim().length > 0;
}

/**
 * Validate expiry date (not in the past)
 */
function validateExpiryDate(expiryDate) {
    const parts = expiryDate.split('/');
    if (parts.length !== 2) return false;

    const month = parseInt(parts[0], 10);
    const year = parseInt(parts[1], 10);

    if (isNaN(month) || isNaN(year)) return false;
    if (month < 1 || month > 12) return false;

    // Convert 2-digit year to 4-digit year
    const fullYear = year < 100 ? 2000 + year : year;

    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;

    if (fullYear < currentYear) return false;
    if (fullYear === currentYear && month < currentMonth) return false;

    return true;
}

/**
 * Display inline error message
 */
function showError(inputElement, message) {
    // Remove existing error if any
    clearError(inputElement);

    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    errorDiv.style.cssText = `
        color: #ff3864;
        font-size: 0.9rem;
        margin-top: 5px;
        font-family: 'Space Grotesk', sans-serif;
    `;

    inputElement.style.borderColor = '#ff3864';
    inputElement.parentNode.insertBefore(errorDiv, inputElement.nextSibling);
}

/**
 * Clear error message
 */
function clearError(inputElement) {
    const nextElement = inputElement.nextSibling;
    if (nextElement && nextElement.className === 'error-message') {
        nextElement.remove();
    }
    inputElement.style.borderColor = '';
}

/**
 * Validate payment form
 */
function validatePaymentForm(event) {
    event.preventDefault();

    const cardNumber = document.getElementById('card-number');
    const cardHolder = document.getElementById('card-holder');
    const expiryDate = document.getElementById('expiry-date');

    let isValid = true;

    // Clear previous errors
    clearError(cardNumber);
    clearError(cardHolder);
    clearError(expiryDate);

    // Validate card number
    if (!validateCardNumber(cardNumber.value)) {
        showError(cardNumber, 'Card number must be 16 digits');
        isValid = false;
    }

    // Validate card holder
    if (!validateCardHolder(cardHolder.value)) {
        showError(cardHolder, 'Card holder name is required');
        isValid = false;
    }

    // Validate expiry date
    if (!validateExpiryDate(expiryDate.value)) {
        showError(expiryDate, 'Expiry date is invalid or in the past');
        isValid = false;
    }

    if (isValid) {
        displayMissionApproved();
        startLaunchCountdown();
    }

    return false;
}

/**
 * Display mission approved message
 */
function displayMissionApproved() {
    const approvalDiv = document.createElement('div');
    approvalDiv.id = 'mission-approved';
    approvalDiv.textContent = '✓ Mission Approved! Preparing for Launch...';
    approvalDiv.style.cssText = `
        background: linear-gradient(90deg, #00d4ff, #00fff7);
        color: #0a0a0f;
        padding: 20px;
        text-align: center;
        font-family: 'Orbitron', sans-serif;
        font-size: 1.3rem;
        letter-spacing: 2px;
        margin: 20px 0;
        border-radius: 10px;
        box-shadow: 0 5px 20px rgba(0, 212, 255, 0.5);
        animation: pulse 1s ease-in-out infinite;
    `;

    const form = document.querySelector('.payment-form');
    if (form) {
        form.insertBefore(approvalDiv, form.firstChild);
    }
}

// ============================================
// PHASE 4: LAUNCH COUNTDOWN
// ============================================

/**
 * Start 5-second launch countdown
 */
function startLaunchCountdown() {
    let countdown = 5;
    
    // Create countdown display
    let countdownDiv = document.getElementById('countdown-display');
    if (!countdownDiv) {
        countdownDiv = document.createElement('div');
        countdownDiv.id = 'countdown-display';
        countdownDiv.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(10, 10, 15, 0.95);
            border: 3px solid #00d4ff;
            padding: 60px 80px;
            border-radius: 20px;
            font-family: 'Orbitron', sans-serif;
            font-size: 4rem;
            color: #00d4ff;
            z-index: 10002;
            box-shadow: 0 0 50px rgba(0, 212, 255, 0.5);
            text-align: center;
        `;
        document.body.appendChild(countdownDiv);
    }

    countdownDiv.style.display = 'block';
    countdownDiv.textContent = `Launching in ${countdown}...`;

    // Clear any existing interval
    if (countdownInterval) {
        clearInterval(countdownInterval);
    }

    // Start countdown
    countdownInterval = setInterval(() => {
        countdown--;
        
        if (countdown > 0) {
            countdownDiv.textContent = `Launching in ${countdown}...`;
        } else {
            countdownDiv.textContent = '🚀 Liftoff Successful!';
            countdownDiv.style.color = '#00fff7';
            clearInterval(countdownInterval);
            countdownInterval = null;

            // Hide after 2 seconds
            setTimeout(() => {
                countdownDiv.style.display = 'none';
            }, 2000);
        }
    }, 1000);
}

// ============================================
// BONUS: ABORT MISSION
// ============================================

/**
 * Abort current mission
 */
function abortMission() {
    // Clear localStorage
    clearMissionData();

    // Stop countdown
    if (countdownInterval) {
        clearInterval(countdownInterval);
        countdownInterval = null;
    }

    // Hide countdown display
    const countdownDiv = document.getElementById('countdown-display');
    if (countdownDiv) {
        countdownDiv.style.display = 'none';
    }

    // Hide mission banner
    hideMissionBanner();

    // Clear form if exists
    const form = document.querySelector('.payment-form');
    if (form) {
        form.reset();
        
        // Clear all errors
        const inputs = form.querySelectorAll('input');
        inputs.forEach(input => clearError(input));

        // Remove approval message
        const approvalDiv = document.getElementById('mission-approved');
        if (approvalDiv) {
            approvalDiv.remove();
        }
    }

    // Show abort confirmation
    displayReadinessAlert('Mission Aborted - All Systems Reset', false);

    // Redirect to home page after showing confirmation
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1500);
}

// ============================================
// INITIALIZATION
// ============================================

/**
 * Initialize Mission Control system
 */
function initializeMissionControl() {
    // Create mission banner
    createMissionBanner();

    // Check for stored destination on page load
    const storedDestination = getStoredDestination();
    if (storedDestination) {
        updateMissionBanner(storedDestination);
    }

    // Setup destination selection handlers (for main page)
    const bookButtons = document.querySelectorAll('.book-button');
    bookButtons.forEach(button => {
        button.addEventListener('click', function(event) {
            event.preventDefault();
            
            // Extract destination from URL parameter or button context
            const href = this.getAttribute('href');
            const urlParams = new URLSearchParams(href.split('?')[1]);
            const destination = urlParams.get('destination');

            if (destination && DESTINATIONS[destination]) {
                // Store destination
                storeDestination(destination);

                // Update banner
                updateMissionBanner(destination);

                // Check travel readiness
                checkTravelReadiness(destination);

                // Navigate to booking page after delay
                setTimeout(() => {
                    window.location.href = href;
                }, 3500);
            }
        });
    });

    // Setup payment form validation (for booking page)
    const paymentForm = document.querySelector('.payment-form');
    if (paymentForm) {
        paymentForm.addEventListener('submit', validatePaymentForm);
    }

    // Setup abort button (for booking page)
    const abortButton = document.getElementById('abort-button');
    if (abortButton) {
        abortButton.addEventListener('click', abortMission);
    }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeMissionControl);
} else {
    initializeMissionControl();
}
