// DOM Elements
const searchForm = document.getElementById('searchForm');
const filterForm = document.getElementById('filterForm');
const propertyList = document.getElementById('propertyList');
const paginationContainer = document.getElementById('pagination');
const locationSelect = document.getElementById('location');
const neighborhoodSelect = document.getElementById('neighborhood');

// Current filters
let currentFilters = {
  page: 1,
  limit: 6,
  type: '',
  location: '',
  neighborhood: '',
  minPrice: '',
  maxPrice: '',
  bedrooms: '',
  bathrooms: '',
  features: [],
  status: '',
  paymentTerms: ''
};

// Load locations on page load
document.addEventListener('DOMContentLoaded', async () => {
  try {
    const response = await fetch('/api/properties/locations');
    const locations = await response.json();
    
    locationSelect.innerHTML = '<option value="">Select Location</option>';
    locations.forEach(location => {
      locationSelect.innerHTML += `<option value="${location}">${location}</option>`;
    });
  } catch (err) {
    console.error('Error loading locations:', err);
  }
});

// Load neighborhoods when location changes
locationSelect.addEventListener('change', async (e) => {
  const location = e.target.value;
  if (location) {
    try {
      const response = await fetch(`/api/properties/neighborhoods/${location}`);
      const neighborhoods = await response.json();
      
      neighborhoodSelect.innerHTML = '<option value="">Select Neighborhood</option>';
      neighborhoods.forEach(neighborhood => {
        neighborhoodSelect.innerHTML += `<option value="${neighborhood}">${neighborhood}</option>`;
      });
    } catch (err) {
      console.error('Error loading neighborhoods:', err);
    }
  } else {
    neighborhoodSelect.innerHTML = '<option value="">Select Neighborhood</option>';
  }
});

// Handle search form submission
searchForm.addEventListener('submit', (e) => {
  e.preventDefault();
  currentFilters.location = document.getElementById('searchLocation').value;
  currentFilters.page = 1;
  searchProperties();
});

// Handle filter form submission
filterForm.addEventListener('submit', (e) => {
  e.preventDefault();
  currentFilters = {
    ...currentFilters,
    type: document.getElementById('type').value,
    location: document.getElementById('location').value,
    neighborhood: document.getElementById('neighborhood').value,
    minPrice: document.getElementById('minPrice').value,
    maxPrice: document.getElementById('maxPrice').value,
    bedrooms: document.getElementById('bedrooms').value,
    bathrooms: document.getElementById('bathrooms').value,
    features: Array.from(document.querySelectorAll('input[name="features"]:checked')).map(cb => cb.value),
    status: document.getElementById('status').value,
    paymentTerms: document.getElementById('paymentTerms').value,
    page: 1
  };
  searchProperties();
});

// Search properties with current filters
async function searchProperties() {
  try {
    const queryParams = new URLSearchParams();
    Object.entries(currentFilters).forEach(([key, value]) => {
      if (value) {
        if (Array.isArray(value)) {
          value.forEach(v => queryParams.append(key, v));
        } else {
          queryParams.append(key, value);
        }
      }
    });

    const response = await fetch(`/api/properties/search?${queryParams}`);
    const data = await response.json();

    updatePropertyList(data.properties);
    updatePagination(data.totalPages, data.currentPage);
  } catch (err) {
    console.error('Error searching properties:', err);
    propertyList.innerHTML = '<div class="alert alert-danger">Error loading properties. Please try again.</div>';
  }
}

// Update property list
function updatePropertyList(properties) {
  if (properties.length === 0) {
    propertyList.innerHTML = '<div class="alert alert-info">No properties found matching your criteria.</div>';
    return;
  }

  propertyList.innerHTML = properties.map((property, index) => `
    <div class="col-md-4 mb-4" data-aos="fade-up" data-aos-delay="${index * 100}">
      <div class="property-card">
        <div class="property-img" style="background-image: url('${property.images[0] || '/images/default-property.jpg'}')">
          <div class="property-tag">${property.status === 'for-rent' ? 'For Rent' : 'For Sale'}</div>
          <div class="property-price">KES ${property.price.toLocaleString()}</div>
        </div>
        <div class="property-details">
          <h3 class="property-title">${property.title}</h3>
          <div class="property-location"><i class="fas fa-map-marker-alt"></i> ${property.location}${property.neighborhood ? `, ${property.neighborhood}` : ''}</div>
          <div class="property-features">
            <div class="feature"><i class="fas fa-bed"></i> ${property.bedrooms} Beds</div>
            <div class="feature"><i class="fas fa-bath"></i> ${property.bathrooms} Baths</div>
            <div class="feature"><i class="fas fa-ruler-combined"></i> ${property.area} sqft</div>
          </div>
          <button class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#propertyModal${property._id}">View Details</button>
        </div>
      </div>
    </div>

    <!-- Property Modal -->
    <div class="modal fade" id="propertyModal${property._id}" tabindex="-1" aria-hidden="true">
      <div class="modal-dialog modal-xl">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">${property.title}</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body">
            <div class="row">
              <div class="col-lg-8">
                <div id="propertyCarousel${property._id}" class="carousel slide mb-4" data-bs-ride="carousel">
                  <div class="carousel-indicators">
                    ${property.images.map((_, i) => `
                      <button type="button" data-bs-target="#propertyCarousel${property._id}" data-bs-slide-to="${i}" ${i === 0 ? 'class="active"' : ''}></button>
                    `).join('')}
                  </div>
                  <div class="carousel-inner rounded">
                    ${property.images.map((image, i) => `
                      <div class="carousel-item ${i === 0 ? 'active' : ''}">
                        <img src="${image}" class="d-block w-100" alt="Property">
                      </div>
                    `).join('')}
                  </div>
                  <button class="carousel-control-prev" type="button" data-bs-target="#propertyCarousel${property._id}" data-bs-slide="prev">
                    <span class="carousel-control-prev-icon"></span>
                  </button>
                  <button class="carousel-control-next" type="button" data-bs-target="#propertyCarousel${property._id}" data-bs-slide="next">
                    <span class="carousel-control-next-icon"></span>
                  </button>
                </div>
                
                <ul class="nav nav-tabs mb-4" id="propertyTab${property._id}" role="tablist">
                  <li class="nav-item" role="presentation">
                    <button class="nav-link active" id="description-tab${property._id}" data-bs-toggle="tab" data-bs-target="#description${property._id}" type="button" role="tab">Description</button>
                  </li>
                  <li class="nav-item" role="presentation">
                    <button class="nav-link" id="details-tab${property._id}" data-bs-toggle="tab" data-bs-target="#details${property._id}" type="button" role="tab">Details</button>
                  </li>
                  <li class="nav-item" role="presentation">
                    <button class="nav-link" id="features-tab${property._id}" data-bs-toggle="tab" data-bs-target="#features${property._id}" type="button" role="tab">Features</button>
                  </li>
                  <li class="nav-item" role="presentation">
                    <button class="nav-link" id="floorplan-tab${property._id}" data-bs-toggle="tab" data-bs-target="#floorplan${property._id}" type="button" role="tab">Floor Plan</button>
                  </li>
                  <li class="nav-item" role="presentation">
                    <button class="nav-link" id="video-tab${property._id}" data-bs-toggle="tab" data-bs-target="#video${property._id}" type="button" role="tab">Video</button>
                  </li>
                </ul>
                
                <div class="tab-content" id="propertyTabContent${property._id}">
                  <div class="tab-pane fade show active" id="description${property._id}" role="tabpanel">
                    <h4>Property Description</h4>
                    <p>${property.description || 'No description available.'}</p>
                  </div>
                  <div class="tab-pane fade" id="details${property._id}" role="tabpanel">
                    <h4>Property Details</h4>
                    <div class="row">
                      <div class="col-md-6">
                        <ul class="list-group list-group-flush">
                          <li class="list-group-item d-flex justify-content-between">
                            <span>Property ID:</span>
                            <span>${property._id}</span>
                          </li>
                          <li class="list-group-item d-flex justify-content-between">
                            <span>Property Type:</span>
                            <span>${property.type}</span>
                          </li>
                          <li class="list-group-item d-flex justify-content-between">
                            <span>Property Status:</span>
                            <span>${property.status === 'for-rent' ? 'For Rent' : 'For Sale'}</span>
                          </li>
                          <li class="list-group-item d-flex justify-content-between">
                            <span>Property Price:</span>
                            <span>KES ${property.price.toLocaleString()}</span>
                          </li>
                          <li class="list-group-item d-flex justify-content-between">
                            <span>Area:</span>
                            <span>${property.area} sqft</span>
                          </li>
                        </ul>
                      </div>
                      <div class="col-md-6">
                        <ul class="list-group list-group-flush">
                          <li class="list-group-item d-flex justify-content-between">
                            <span>Bedrooms:</span>
                            <span>${property.bedrooms}</span>
                          </li>
                          <li class="list-group-item d-flex justify-content-between">
                            <span>Bathrooms:</span>
                            <span>${property.bathrooms}</span>
                          </li>
                          <li class="list-group-item d-flex justify-content-between">
                            <span>Garage:</span>
                            <span>${property.garage || 'N/A'}</span>
                          </li>
                          <li class="list-group-item d-flex justify-content-between">
                            <span>Year Built:</span>
                            <span>${property.yearBuilt || 'N/A'}</span>
                          </li>
                          <li class="list-group-item d-flex justify-content-between">
                            <span>Lot Size:</span>
                            <span>${property.lotSize || 'N/A'}</span>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                  <div class="tab-pane fade" id="features${property._id}" role="tabpanel">
                    <h4>Property Features</h4>
                    <div class="row">
                      <div class="col-md-6">
                        <ul class="list-group list-group-flush">
                          ${property.features.slice(0, Math.ceil(property.features.length / 2)).map(feature => `
                            <li class="list-group-item"><i class="fas fa-check-circle text-success me-2"></i> ${feature}</li>
                          `).join('')}
                        </ul>
                      </div>
                      <div class="col-md-6">
                        <ul class="list-group list-group-flush">
                          ${property.features.slice(Math.ceil(property.features.length / 2)).map(feature => `
                            <li class="list-group-item"><i class="fas fa-check-circle text-success me-2"></i> ${feature}</li>
                          `).join('')}
                        </ul>
                      </div>
                    </div>
                  </div>
                  <div class="tab-pane fade" id="floorplan${property._id}" role="tabpanel">
                    <h4>Floor Plan</h4>
                    <div class="floor-plan-tab">
                      <img src="${property.floorPlan || '/images/default-floorplan.jpg'}" class="floor-plan-img" alt="Floor Plan">
                      <div class="mt-4">
                        <a href="${property.floorPlan || '#'}" class="btn btn-outline-primary"><i class="fas fa-download me-2"></i> Download Floor Plan</a>
                      </div>
                    </div>
                  </div>
                  <div class="tab-pane fade" id="video${property._id}" role="tabpanel">
                    <h4>Property Video Tour</h4>
                    <div class="virtual-tour">
                      <iframe src="${property.videoTour || 'https://www.youtube.com/embed/JD9H6qc722g'}" title="Property Video Tour" allowfullscreen></iframe>
                    </div>
                  </div>
                </div>
              </div>
              <div class="col-lg-4">
                <div class="card mb-4">
                  <div class="card-body">
                    <h4 class="card-title">KES ${property.price.toLocaleString()}</h4>
                    <p class="text-muted"><i class="fas fa-map-marker-alt me-2"></i>${property.location}${property.neighborhood ? `, ${property.neighborhood}` : ''}</p>
                    <hr>
                    <div class="d-flex justify-content-between mb-3">
                      <span><i class="fas fa-bed me-2"></i>${property.bedrooms} Bedrooms</span>
                      <span><i class="fas fa-bath me-2"></i>${property.bathrooms} Bathrooms</span>
                    </div>
                    <div class="d-flex justify-content-between mb-4">
                      <span><i class="fas fa-ruler-combined me-2"></i>${property.area} sqft</span>
                      <span><i class="fas fa-car me-2"></i>${property.garage || 'N/A'}</span>
                    </div>
                    <a href="#contact" class="btn btn-primary w-100 mb-3">Schedule a Tour</a>
                    <a href="#" class="btn btn-outline-primary w-100">Download Brochure</a>
                  </div>
                </div>
                
                <div class="card mb-4">
                  <div class="card-body">
                    <h5 class="card-title">Property Agent</h5>
                    <div class="d-flex align-items-center mb-3">
                      <img src="${property.agent?.image || '/images/default-agent.jpg'}" class="rounded-circle me-3" alt="Agent">
                      <div>
                        <h6 class="mb-1">${property.agent?.name || 'Agent Name'}</h6>
                        <p class="text-muted mb-0">${property.agent?.title || 'Property Agent'}</p>
                      </div>
                    </div>
                    <p><i class="fas fa-phone me-2"></i>${property.agent?.phone || '(123) 456-7890'}</p>
                    <p><i class="fas fa-envelope me-2"></i>${property.agent?.email || 'agent@example.com'}</p>
                    <a href="#" class="btn btn-outline-primary w-100">Contact Agent</a>
                  </div>
                </div>
                
                <div class="card">
                  <div class="card-body">
                    <h5 class="card-title">Request Information</h5>
                    <form>
                      <div class="mb-3">
                        <input type="text" class="form-control" placeholder="Your Name" required>
                      </div>
                      <div class="mb-3">
                        <input type="email" class="form-control" placeholder="Your Email" required>
                      </div>
                      <div class="mb-3">
                        <input type="tel" class="form-control" placeholder="Your Phone" required>
                      </div>
                      <div class="mb-3">
                        <textarea class="form-control" rows="3" placeholder="Your Message" required></textarea>
                      </div>
                      <button type="submit" class="btn btn-primary w-100">Send Request</button>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `).join('');
}

// Update pagination controls
function updatePagination(totalPages, currentPage) {
  if (totalPages <= 1) {
    paginationContainer.innerHTML = '';
    return;
  }

  let paginationHTML = '<nav><ul class="pagination justify-content-center">';
  
  // Previous button
  paginationHTML += `
    <li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
      <a class="page-link" href="#" data-page="${currentPage - 1}">Previous</a>
    </li>
  `;

  // Page numbers
  for (let i = 1; i <= totalPages; i++) {
    if (
      i === 1 ||
      i === totalPages ||
      (i >= currentPage - 2 && i <= currentPage + 2)
    ) {
      paginationHTML += `
        <li class="page-item ${i === currentPage ? 'active' : ''}">
          <a class="page-link" href="#" data-page="${i}">${i}</a>
        </li>
      `;
    } else if (
      i === currentPage - 3 ||
      i === currentPage + 3
    ) {
      paginationHTML += '<li class="page-item disabled"><span class="page-link">...</span></li>';
    }
  }

  // Next button
  paginationHTML += `
    <li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
      <a class="page-link" href="#" data-page="${currentPage + 1}">Next</a>
    </li>
  `;

  paginationHTML += '</ul></nav>';
  paginationContainer.innerHTML = paginationHTML;

  // Add click event listeners to pagination links
  paginationContainer.querySelectorAll('.page-link').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const page = parseInt(e.target.dataset.page);
      if (page && page !== currentPage) {
        currentFilters.page = page;
        searchProperties();
      }
    });
  });
}

// Initial search
searchProperties(); 