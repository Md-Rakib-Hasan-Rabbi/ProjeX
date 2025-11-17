document.addEventListener('DOMContentLoaded', function() {
    const designForm = document.getElementById('design-form');
    const figmaLinkInput = document.getElementById('figma-link');
    const designLinksList = document.getElementById('design-links-list');
    const successMessage = document.getElementById('success-message');
    const errorMessage = document.getElementById('error-message');

    if (designForm) {
        console.log('Design form found');
        
        // Handle form submission
        designForm.onsubmit = async function(e) {
            console.log('Form submitted');
            e.preventDefault(); // Prevent page refresh
            e.stopPropagation(); // Stop event bubbling

            const projectId = localStorage.getItem('selectedProjectId');
            const authToken = localStorage.getItem('authToken');
            const figmaLink = figmaLinkInput.value.trim();

            if (!projectId || !authToken) {
                showError('No project selected or not authenticated');
                return false;
            }

            try {
                console.log('Sending request to update design link');
                const response = await fetch(`http://127.0.0.1:8000/api/projects/${projectId}/`, {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Token ${authToken}`
                    },
                    body: JSON.stringify({
                        figma_link: figmaLink
                    })
                });

                if (!response.ok) {
                    throw new Error('Failed to update design link');
                }

                const data = await response.json();
                console.log('Design link updated successfully:', data);
                
                // Save to localStorage for quick access
                localStorage.setItem(`figmaLink_${projectId}`, figmaLink);
                
                // Update the UI
                updateDesignLinksList(figmaLink);
                showSuccess('Design link updated successfully');
                figmaLinkInput.value = ''; // Clear the input after successful submission
                
                return false;
            } catch (error) {
                console.error('Error:', error);
                showError(error.message);
                return false;
            }
        };

        // Load existing design link when page loads
        loadExistingDesignLink();
    } else {
        console.log('Design form not found');
    }

    // Helper Functions
    async function loadExistingDesignLink() {
        const projectId = localStorage.getItem('selectedProjectId');
        if (!projectId || !figmaLinkInput) return;

        console.log('Loading existing design link for project:', projectId);

        // Try to get from localStorage first
        const cachedLink = localStorage.getItem(`figmaLink_${projectId}`);
        if (cachedLink) {
            console.log('Found cached link:', cachedLink);
            updateDesignLinksList(cachedLink);
            return;
        }

        // If not in localStorage, fetch from API
        const authToken = localStorage.getItem('authToken');
        try {
            console.log('Fetching project details from API');
            const response = await fetch(`http://127.0.0.1:8000/api/projects/${projectId}/`, {
                headers: {
                    'Authorization': `Token ${authToken}`
                }
            });

            if (!response.ok) {
                throw new Error('Failed to load project details');
            }

            const project = await response.json();
            if (project.figma_link) {
                console.log('Found design link in project:', project.figma_link);
                localStorage.setItem(`figmaLink_${projectId}`, project.figma_link);
                updateDesignLinksList(project.figma_link);
            }
        } catch (error) {
            console.error('Error loading design link:', error);
            showError('Failed to load existing design link');
        }
    }

    async function deleteDesignLink() {
        const projectId = localStorage.getItem('selectedProjectId');
        const authToken = localStorage.getItem('authToken');

        if (!projectId || !authToken) {
            showError('No project selected or not authenticated');
            return;
        }

        try {
            const response = await fetch(`http://127.0.0.1:8000/api/projects/${projectId}/`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Token ${authToken}`
                },
                body: JSON.stringify({
                    figma_link: null // Set to null to remove the link
                })
            });

            if (!response.ok) {
                throw new Error('Failed to delete design link');
            }

            // Remove from localStorage
            localStorage.removeItem(`figmaLink_${projectId}`);
            
            // Update UI
            updateDesignLinksList(null);
            showSuccess('Design link deleted successfully');

        } catch (error) {
            console.error('Error:', error);
            showError('Failed to delete design link');
        }
    }

    function updateDesignLinksList(link) {
        if (!designLinksList) return;

        if (link) {
            designLinksList.innerHTML = `
                <div class="bg-gray-50 p-3 rounded-lg flex items-center justify-between">
                    <a href="${link}" class="text-blue-600 hover:text-blue-800 truncate flex-1" target="_blank">
                        ${link}
                    </a>
                    <button class="delete-design-btn ml-4 text-red-600 hover:text-red-800 p-2">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                    </button>
                </div>
            `;

            // Add click event listener to the delete button
            const deleteBtn = designLinksList.querySelector('.delete-design-btn');
            if (deleteBtn) {
                deleteBtn.addEventListener('click', deleteDesignLink);
            }
        } else {
            designLinksList.innerHTML = '<p class="text-gray-500">No design link added yet</p>';
        }
    }

    function showSuccess(message) {
        if (successMessage) {
            successMessage.textContent = message;
            successMessage.classList.remove('hidden');
            setTimeout(() => successMessage.classList.add('hidden'), 3000);
        }
    }

    function showError(message) {
        if (errorMessage) {
            errorMessage.textContent = message;
            errorMessage.classList.remove('hidden');
            setTimeout(() => errorMessage.classList.add('hidden'), 3000);
        }
    }
});