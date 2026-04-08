// Initialize AOS (Animate on Scroll)
document.addEventListener('DOMContentLoaded', function() {
    AOS.init({
        duration: 800,
        easing: 'ease-in-out',
        once: true
    });
    
    // Smooth scrolling for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                window.scrollTo({
                    top: target.offsetTop - 80,
                    behavior: 'smooth'
                });
            }
        });
    });
    
    // Initialize map
    const propertyMap = L.map('propertyMap').setView([34.0736, -118.4004], 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(propertyMap);
    
    // Add markers for properties
    const properties = [
        { lat: 34.0736, lng: -118.4004, title: 'Modern Villa', price: '$750,000' },
        { lat: 34.0822, lng: -118.4165, title: 'Luxury Penthouse', price: '$1,250,000' },
        { lat: 34.0679, lng: -118.3921, title: 'Classic Colonial', price: '$550,000' }
    ];
    
    properties.forEach(property => {
        const marker = L.marker([property.lat, property.lng]).addTo(propertyMap);
        marker.bindPopup(`<b>${property.title}</b><br>${property.price}`);
    });
    
    // Chat widget functionality
    const chatButton = document.getElementById('chatButton');
    const chatContainer = document.getElementById('chatContainer');
    const chatClose = document.getElementById('chatClose');
    
    chatButton.addEventListener('click', function() {
        chatContainer.style.display = 'block';
    });
    
    chatClose.addEventListener('click', function() {
        chatContainer.style.display = 'none';
    });
    
    // Form submission handling (placeholder for API integration)
    document.getElementById('contactForm').addEventListener('submit', function(e) {
        e.preventDefault();
        alert('This is a prototype. Form submission will be implemented in the full version.');
    });
}); 