document.addEventListener('DOMContentLoaded', function() {
    const registerForm = document.getElementById('register-form');
    const errorMessageDiv = document.getElementById('error-message');
    const loadingOverlay = document.getElementById('loading-overlay');
    
    if (registerForm) {
        registerForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            // Show loading overlay
            loadingOverlay.classList.remove('hidden');

            // Get form values
            const username = document.getElementById('username').value;
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const firstName = document.getElementById('first_name').value;
            const lastName = document.getElementById('last_name').value;

            try {
                const response = await fetch('http://127.0.0.1:8000/api/register/', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        username,
                        email,
                        password,
                        first_name: firstName,
                        last_name: lastName
                    })
                });

                const data = await response.json();

                if (!response.ok) {
                    // Check for username exists error
                    if (data.username && data.username.includes('already exists')) {
                        showError('Username already exists. Please choose a different username.');
                    } else if (data.email && data.email.includes('already exists')) {
                        showError('Email already exists. Please use a different email address.');
                    } else {
                        showError(data.error || 'Registration failed. Please try again.');
                    }
                    return;
                }

                // Registration successful
                showSuccess();
                
                // Redirect to login page after 2 seconds
                setTimeout(() => {
                    window.location.href = 'login.html';
                }, 2000);

            } catch (error) {
                showError('An error occurred during registration. Please try again.');
            } finally {
                // Hide loading overlay
                loadingOverlay.classList.add('hidden');
            }
        });
    }

    function showError(message) {
        const errorDiv = document.getElementById('error-message');
        if (errorDiv) {
            errorDiv.textContent = message;
            errorDiv.classList.remove('hidden');
            errorDiv.classList.remove('opacity-0');
            errorDiv.classList.add('opacity-100');
            
            // Hide error message after 3 seconds
            setTimeout(() => {
                errorDiv.classList.remove('opacity-100');
                errorDiv.classList.add('opacity-0');
                setTimeout(() => {
                    errorDiv.classList.add('hidden');
                }, 300);
            }, 3000);
        }
    }

    function showSuccess() {
        // Add success message to the page
        const successDiv = document.createElement('div');
        successDiv.className = 'fixed top-4 right-4 bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded';
        successDiv.innerHTML = `
            <div class="flex items-center">
                <svg class="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
                </svg>
                <span>Registration successful! Redirecting to login...</span>
            </div>
        `;
        document.body.appendChild(successDiv);

        // Remove the success message after 2 seconds
        setTimeout(() => {
            successDiv.remove();
        }, 2000);
    }
});