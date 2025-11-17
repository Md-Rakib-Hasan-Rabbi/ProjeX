document.addEventListener('DOMContentLoaded', function() {
    const designForm = document.getElementById('design-form');
    const designLinkInput = document.getElementById('figma-link');
    const successMessage = document.getElementById('success-message');
    const errorMessage = document.getElementById('error-message');
    const designLinksList = document.getElementById('design-links-list');

    if (designForm) {
        designForm.addEventListener('submit', async function(e) {
            e.preventDefault();

            const projectId = localStorage.getItem('selectedProjectId');
            const authToken = localStorage.getItem('authToken');
            const figmaLink = designLinkInput.value.trim();

            if (!projectId || !authToken) {
                showError('Project not selected or not authenticated');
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
                        figma_link: figmaLink
                    })
                });

                if (!response.ok) {
                    throw new Error('Failed to update project');
                }

                // Update the cached Figma link
                localStorage.setItem(`figmaLink_${projectId}`, figmaLink);
                
                // Update the design links list
                if (designLinksList) {
                    designLinksList.innerHTML = `
                        <div class="bg-gray-50 p-3 rounded-lg flex items-center justify-between">
                            <a href="${figmaLink}" class="text-blue-600 hover:text-blue-800 truncate" target="_blank">
                                ${figmaLink}
                            </a>
                            <button class="text-red-500 hover:text-red-700 p-1 delete-design">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16">
                                    </path>
                                </svg>
                            </button>
                        </div>
                    `;
                }
                
                showSuccess('Project settings updated successfully');
                hideError();
            } catch (error) {
                console.error('Error updating project:', error);
                showError('Failed to update project settings');
                hideSuccess();
            }
        });
    }

    // Helper functions for success/error messages
    function showSuccess(message) {
        if (successMessage) {
            successMessage.textContent = message;
            successMessage.classList.remove('hidden');
            setTimeout(() => hideSuccess(), 3000);
        }
    }

    function hideSuccess() {
        if (successMessage) {
            successMessage.classList.add('hidden');
        }
    }

    function showError(message) {
        if (errorMessage) {
            errorMessage.textContent = message;
            errorMessage.classList.remove('hidden');
            setTimeout(() => hideError(), 3000);
        }
    }

    function hideError() {
        if (errorMessage) {
            errorMessage.classList.add('hidden');
        }
    }

    // Load current Figma link
    async function loadCurrentFigmaLink() {
        const projectId = localStorage.getItem('selectedProjectId');
        if (!projectId || !designLinkInput || !designLinksList) return;

        // Try to get cached link first
        const cachedFigmaLink = localStorage.getItem(`figmaLink_${projectId}`);
        if (cachedFigmaLink) {
            displayFigmaLink(cachedFigmaLink);
            return;
        }

        const authToken = localStorage.getItem('authToken');
        try {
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
                displayFigmaLink(project.figma_link);
                localStorage.setItem(`figmaLink_${projectId}`, project.figma_link);
            } else {
                designLinksList.innerHTML = '<p class="text-gray-500">No design link added yet</p>';
            }
        } catch (error) {
            console.error('Error loading project details:', error);
            showError('Failed to load project settings');
        }
    }

    function displayFigmaLink(link) {
        if (!designLinkInput || !designLinksList) return;
        
        designLinkInput.value = link;
        designLinksList.innerHTML = `
            <div class="bg-gray-50 p-3 rounded-lg flex items-center justify-between">
                <a href="${link}" class="text-blue-600 hover:text-blue-800 truncate" target="_blank">
                    ${link}
                </a>
                <button class="text-red-500 hover:text-red-700 p-1 delete-design">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16">
                        </path>
                    </svg>
                </button>
            </div>
        `;
    }

    // Load the design link when the page loads
    loadCurrentFigmaLink();
});