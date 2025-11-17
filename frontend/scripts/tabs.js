// Wait for the DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
    // Get all tab buttons and view sections
    const tabButtons = document.querySelectorAll('.tab-btn');
    
    // Function to show a specific view
    function showView(viewId) {
        console.log('Switching to view:', viewId); // Debug log
        
        // Hide all views first
        document.querySelectorAll('section[id$="-view"]').forEach(section => {
            section.classList.add('hidden');
        });
        
        // Remove active class from all buttons
        tabButtons.forEach(btn => {
            btn.classList.remove('active', 'bg-white', 'text-blue-600');
        });
        
        // Show the selected view
        const viewElement = document.getElementById(`${viewId}-view`);
        if (viewElement) {
            viewElement.classList.remove('hidden');
            console.log('View element found and displayed:', viewId); // Debug log
        } else {
            console.log('View element not found:', viewId); // Debug log
        }
        
        // Add active class to the clicked button
        const activeButton = document.querySelector(`[data-view="${viewId}"]`);
        if (activeButton) {
            activeButton.classList.add('active', 'bg-white', 'text-blue-600');
        }

        // Special handling for design view
        if (viewId === 'design') {
            loadDesign();
        }
    }

    // Add click handlers to all tab buttons
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const viewId = button.getAttribute('data-view');
            console.log('Tab clicked:', viewId); // Debug log
            if (viewId) {
                showView(viewId);
            }
        });
    });

    // Function to load and display Figma design
    async function loadDesign() {
        const projectId = localStorage.getItem('selectedProjectId');
        const authToken = localStorage.getItem('authToken');
        const figmaEmbed = document.getElementById('figma-embed');
        const noDesignMessage = document.getElementById('no-design-message');

        if (!projectId || !figmaEmbed || !noDesignMessage) {
            console.log('Missing required elements for design view'); // Debug log
            return;
        }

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
                noDesignMessage.style.display = 'none';
                const embedUrl = `https://www.figma.com/embed?embed_host=share&url=${encodeURIComponent(project.figma_link)}`;
                figmaEmbed.innerHTML = `
                    <iframe 
                        class="w-full h-full"
                        src="${embedUrl}"
                        allowfullscreen
                    ></iframe>
                `;
                console.log('Figma design loaded successfully'); // Debug log
            } else {
                noDesignMessage.style.display = 'flex';
                figmaEmbed.innerHTML = '';
                console.log('No Figma link found for this project'); // Debug log
            }
        } catch (error) {
            console.error('Error loading design:', error);
            noDesignMessage.style.display = 'flex';
            figmaEmbed.innerHTML = '';
        }
    }

    // Show the default view (table) on page load
    console.log('Initializing default view'); // Debug log
    showView('table');
});