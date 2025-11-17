document.addEventListener('DOMContentLoaded', function() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    
    // Function to show a specific view
    function showView(viewId) {
        // Hide all views first
        document.querySelectorAll('section[id$="-view"]').forEach(section => {
            section.classList.add('hidden');
        });
        
        // Remove active class from all buttons
        tabButtons.forEach(btn => {
            btn.classList.remove('active', 'bg-white', 'text-blue-600');
            btn.classList.add('bg-gray-100', 'text-gray-700');
        });
        
        // Show the selected view
        const viewElement = document.getElementById(`${viewId}-view`);
        if (viewElement) {
            viewElement.classList.remove('hidden');
        }
        
        // Add active class to the clicked button
        const activeButton = document.querySelector(`[data-view="${viewId}"]`);
        if (activeButton) {
            activeButton.classList.remove('bg-gray-100', 'text-gray-700');
            activeButton.classList.add('active', 'bg-white', 'text-blue-600');
        }

        // Special handling for design view
        if (viewId === 'design') {
            loadDesignView();
        }
    }

    // Add click handlers to all tab buttons
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const viewId = button.getAttribute('data-view');
            if (viewId) {
                showView(viewId);
            }
        });
    });

    // Function to load and display Figma design
    async function loadDesignView() {
        const projectId = localStorage.getItem('selectedProjectId');
        const figmaEmbed = document.getElementById('figma-embed');
        const noDesignMessage = document.getElementById('no-design-message');
        
        if (!projectId || !figmaEmbed || !noDesignMessage) return;

        try {
            // Try to get cached Figma link first
            const cachedFigmaLink = localStorage.getItem(`figmaLink_${projectId}`);
            if (cachedFigmaLink) {
                displayFigmaEmbed(cachedFigmaLink);
                return;
            }

            // If no cached link, fetch from API
            const authToken = localStorage.getItem('authToken');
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
                displayFigmaEmbed(project.figma_link);
                localStorage.setItem(`figmaLink_${projectId}`, project.figma_link);
            } else {
                showNoDesign();
            }
        } catch (error) {
            console.error('Error loading design:', error);
            showNoDesign();
        }
    }

    function displayFigmaEmbed(figmaLink) {
        const figmaEmbed = document.getElementById('figma-embed');
        const noDesignMessage = document.getElementById('no-design-message');
        
        if (!figmaEmbed || !noDesignMessage) return;

        noDesignMessage.style.display = 'none';
        const embedUrl = `https://www.figma.com/embed?embed_host=share&url=${encodeURIComponent(figmaLink)}`;
        figmaEmbed.innerHTML = `<iframe class="w-full h-full" src="${embedUrl}" allowfullscreen></iframe>`;
    }

    function showNoDesign() {
        const figmaEmbed = document.getElementById('figma-embed');
        const noDesignMessage = document.getElementById('no-design-message');
        
        if (figmaEmbed) {
            figmaEmbed.innerHTML = '';
        }
        if (noDesignMessage) {
            noDesignMessage.style.display = 'flex';
        }
    }

    // Show default view on page load
    showView('table');

    // If URL hash is #design, switch to design view
    if (window.location.hash === '#design') {
        showView('design');
    }
});