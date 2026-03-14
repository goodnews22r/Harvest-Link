// script.js

// Utility functions
function getHarvests() {
    const harvests = localStorage.getItem('harvests');
    return harvests ? JSON.parse(harvests) : [];
}

function saveHarvests(harvests) {
    localStorage.setItem('harvests', JSON.stringify(harvests));
}

function getMessages() {
    const messages = localStorage.getItem('messages');
    return messages ? JSON.parse(messages) : [];
}

function saveMessages(messages) {
    localStorage.setItem('messages', JSON.stringify(messages));
}

function getCurrentFarmer() {
    return localStorage.getItem('currentFarmer') || '';
}

function setCurrentFarmer(name) {
    localStorage.setItem('currentFarmer', name);
}

// Farmer form functionality (index.html)
if (document.getElementById('harvest-form')) {
    document.getElementById('harvest-form').addEventListener('submit', function(e) {
        e.preventDefault();
        const farmerName = document.getElementById('farmer-name').value;
        const cropName = document.getElementById('crop-name').value;
        const category = document.getElementById('category').value;
        const quantity = document.getElementById('quantity').value;
        const location = document.getElementById('location').value;
        const minPrice = parseFloat(document.getElementById('min-price').value);
        const expirationDate = document.getElementById('expiration-date').value;

        const harvests = getHarvests();
        harvests.push({ 
            farmerName, 
            cropName, 
            category, 
            quantity, 
            location, 
            minPrice, 
            expirationDate, 
            dateAdded: new Date().toISOString(), 
            sold: false, 
            id: Date.now() 
        });
        saveHarvests(harvests);

        alert('Harvest added successfully!');
        this.reset();
    });
}

function showFarmerForm() {
    document.getElementById('home').style.display = 'none';
    document.getElementById('farmer-form').style.display = 'block';
}

function setFarmerName() {
    const name = document.getElementById('current-farmer').value.trim();
    if (name) {
        setCurrentFarmer(name);
        alert(`Farmer name set to: ${name}`);
    } else {
        alert('Please enter a name.');
    }
}

// Marketplace functionality (marketplace.html)
if (document.getElementById('listings')) {
    let harvests = getHarvests();
    let filteredHarvests = [...harvests];

    function displayListings(list) {
        const listingsDiv = document.getElementById('listings');
        listingsDiv.innerHTML = '';
        const currentFarmer = getCurrentFarmer();
        if (list.length === 0) {
            listingsDiv.innerHTML = '<p>No listings available.</p>';
            return;
        }
        list.forEach((harvest, index) => {
            const isExpired = new Date(harvest.expirationDate) < new Date();
            const isSold = harvest.sold;
            if (isExpired || isSold) return; // Skip expired or sold
            const listingDiv = document.createElement('div');
            listingDiv.className = 'listing';
            let buttons = `<button onclick="openBidModal(${index})">Bid</button>`;
            if (currentFarmer === harvest.farmerName) {
                buttons += `<button onclick="editListing(${index})">Edit</button><button onclick="deleteListing(${index})">Delete</button><button onclick="markAsSold(${index})">Mark Sold</button>`;
            }
            listingDiv.innerHTML = `
                <h3>${harvest.cropName} (${harvest.category})</h3>
                <p><strong>Farmer:</strong> ${harvest.farmerName}</p>
                <p><strong>Quantity:</strong> ${harvest.quantity}</p>
                <p><strong>Location:</strong> ${harvest.location}</p>
                <p><strong>Min Price:</strong> $${harvest.minPrice.toFixed(2)}</p>
                <p><strong>Expires:</strong> ${new Date(harvest.expirationDate).toLocaleDateString()}</p>
                ${buttons}
            `;
            listingsDiv.appendChild(listingDiv);
        });
        document.getElementById('listing-count').textContent = `Total listings: ${list.length}`;
    }

    function populateLocationFilter() {
        const locations = [...new Set(harvests.map(h => h.location))];
        const select = document.getElementById('location-filter');
        locations.forEach(loc => {
            const option = document.createElement('option');
            option.value = loc;
            option.textContent = loc;
            select.appendChild(option);
        });
    }

    function filterListings() {
        const search = document.getElementById('search').value.toLowerCase();
        const location = document.getElementById('location-filter').value;
        const category = document.getElementById('category-filter').value;
        filteredHarvests = harvests.filter(h => 
            h.cropName.toLowerCase().includes(search) &&
            (location === '' || h.location === location) &&
            (category === '' || h.category === category) &&
            !h.sold &&
            new Date(h.expirationDate) >= new Date()
        );
        sortListings();
        displayListings(filteredHarvests);
    }

    function sortListings() {
        const sortBy = document.getElementById('sort-by').value;
        if (sortBy === 'price-asc') {
            filteredHarvests.sort((a, b) => a.minPrice - b.minPrice);
        } else if (sortBy === 'price-desc') {
            filteredHarvests.sort((a, b) => b.minPrice - a.minPrice);
        } else if (sortBy === 'location') {
            filteredHarvests.sort((a, b) => a.location.localeCompare(b.location));
        } else if (sortBy === 'date') {
            filteredHarvests.sort((a, b) => new Date(b.dateAdded) - new Date(a.dateAdded));
        }
    }

    document.getElementById('search').addEventListener('input', filterListings);
    document.getElementById('location-filter').addEventListener('change', filterListings);
    document.getElementById('category-filter').addEventListener('change', filterListings);
    document.getElementById('sort-by').addEventListener('change', () => { sortListings(); displayListings(filteredHarvests); });

    // Initial load
    populateLocationFilter();
    filterListings();
}

// Bid modal
let currentBidIndex = -1;

function openBidModal(index) {
    currentBidIndex = index;
    document.getElementById('bid-modal').style.display = 'block';
    document.getElementById('bid-message').textContent = '';
    document.getElementById('buyer-name').value = '';
    document.getElementById('bid-price').value = '';
    document.getElementById('bid-message-text').value = '';
}

function editListing(index) {
    const harvests = getHarvests();
    const harvest = harvests[index];
    // Simple edit: prompt for new values
    const newQuantity = prompt('New Quantity:', harvest.quantity);
    const newPrice = prompt('New Min Price:', harvest.minPrice);
    if (newQuantity && newPrice) {
        harvest.quantity = newQuantity;
        harvest.minPrice = parseFloat(newPrice);
        saveHarvests(harvests);
        location.reload(); // Refresh page
    }
}

function deleteListing(index) {
    if (confirm('Delete this listing?')) {
        const harvests = getHarvests();
        harvests.splice(index, 1);
        saveHarvests(harvests);
        location.reload();
    }
}

function markAsSold(index) {
    const harvests = getHarvests();
    harvests[index].sold = true;
    saveHarvests(harvests);
    location.reload();
}

document.addEventListener('DOMContentLoaded', function() {
    const closeBtn = document.querySelector('.close');
    if (closeBtn) {
        closeBtn.onclick = function() {
            document.getElementById('bid-modal').style.display = 'none';
        }
    }

    window.onclick = function(event) {
        const modal = document.getElementById('bid-modal');
        if (event.target == modal) {
            modal.style.display = 'none';
        }
    }

    const submitBidBtn = document.getElementById('submit-bid');
    if (submitBidBtn) {
        submitBidBtn.addEventListener('click', function() {
            const buyerName = document.getElementById('buyer-name').value;
            const bidPrice = parseFloat(document.getElementById('bid-price').value);
            const message = document.getElementById('bid-message-text').value;
            if (!buyerName || isNaN(bidPrice)) {
                document.getElementById('bid-message').textContent = 'Please fill all fields.';
                return;
            }
            const harvests = getHarvests();
            const harvest = harvests[currentBidIndex];
            if (bidPrice >= harvest.minPrice) {
                document.getElementById('bid-message').textContent = 'Bid Successful! Farmer will contact you.';
                // Save message
                const messages = getMessages();
                messages.push({
                    listingId: harvest.id,
                    buyerName,
                    message,
                    timestamp: new Date().toISOString()
                });
                saveMessages(messages);
            } else {
                document.getElementById('bid-message').textContent = 'Bid too low.';
            }
        });
    }
});

// Dashboard functionality (dashboard.html)
if (document.getElementById('stats')) {
    const harvests = getHarvests();
    const messages = getMessages();
    const now = new Date();

    const totalListings = harvests.length;
    const activeListings = harvests.filter(h => !h.sold && new Date(h.expirationDate) >= now).length;
    const soldListings = harvests.filter(h => h.sold).length;
    const expiredListings = harvests.filter(h => new Date(h.expirationDate) < now && !h.sold).length;
    const avgPrice = harvests.length > 0 ? harvests.reduce((sum, h) => sum + h.minPrice, 0) / harvests.length : 0;
    const totalValue = harvests.reduce((sum, h) => sum + h.minPrice, 0);

    document.getElementById('total-listings').textContent = totalListings;
    document.getElementById('active-listings').textContent = activeListings;
    document.getElementById('sold-listings').textContent = soldListings;
    document.getElementById('expired-listings').textContent = expiredListings;
    document.getElementById('avg-price').textContent = avgPrice.toFixed(2);
    document.getElementById('total-value').textContent = totalValue.toFixed(2);
    document.getElementById('total-messages').textContent = messages.length;
}

function clearAllData() {
    if (confirm('Clear all data? This cannot be undone.')) {
        localStorage.clear();
        location.reload();
    }
}

// Messages functionality (messages.html)
if (document.getElementById('message-list')) {
    const messages = getMessages();
    const harvests = getHarvests();
    const messageListDiv = document.getElementById('message-list');
    messageListDiv.innerHTML = '';
    if (messages.length === 0) {
        messageListDiv.innerHTML = '<p>No messages yet.</p>';
    } else {
        messages.forEach(msg => {
            const harvest = harvests.find(h => h.id === msg.listingId);
            const messageDiv = document.createElement('div');
            messageDiv.className = 'message';
            messageDiv.innerHTML = `
                <h4>${harvest ? harvest.cropName : 'Unknown Listing'}</h4>
                <p><strong>From:</strong> ${msg.buyerName}</p>
                <p><strong>Message:</strong> ${msg.message || 'No message'}</p>
                <p><strong>Date:</strong> ${new Date(msg.timestamp).toLocaleString()}</p>
            `;
            messageListDiv.appendChild(messageDiv);
        });
    }
}