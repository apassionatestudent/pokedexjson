// ./app.js 

// Pokemon cards creation
class PokemonCard {
    constructor(pokemonData) {
        // Store the raw Pokémon data and initialize the DOM element
        this.data = pokemonData;
        this.element = null;
    }

    // Creates and returns the DOM element for the Pokémon card
    createCard() {
        const card = document.createElement('article');
        card.className = `card ${this.getRarityClass()} ${this.getTypeClasses()}`;

        // card structure 
        card.innerHTML = `
            <div class="card-header">
                <img 
                    src="${this.data.image.hires}" 
                    alt="${this.data.name.english}"
                    class="card-image"
                >
                <!-- id insertion, up to 3 -->
                <div class="pokemon-id">#${String(this.data.id).padStart(3, '0')}</div>
            </div>
            
            <div class="card-info">
                <div >
                    ${this.createTypeBadges()}
                </div>
                
                <h2 class="pokemon-name">${this.data.name.english}</h2>
                
                <div class="pokemon-description">
                    <p>${this.formatDescription()}</p>
                </div>
            </div>
        `;

        this.element = card;
        return card;
    }


    getTypeClasses() {
        return this.data.type.map(type => type.toLowerCase()).join(' ');
    }

    // I won't use rarity since I can't find it on the pokedex.json, but still used for card
    getRarityClass() {
        const rarityMap = {
            Common: 'common',
            Uncommon: 'uncommon',
            Rare: 'rare',
            Legendary: 'legendary'
        };
        return rarityMap[this.data.rarity] || 'common';
    }

    // insert pokemon types 
    createTypeBadges() {
        return this.data.type
            .map(type => `
                <img src="images/icons/${type}.png" class="type-badge" alt="${type} logo"/>
            `)
            .join('');
    }

    formatDescription() {
        return this.data.description?.slice(0, 500) ?? 'No description available...';
    }
}

class PokemonCollection {
    constructor(containerSelector) {
        this.container = document.querySelector(containerSelector);
        this.loadingElement = document.querySelector('.loading');
    }

    async loadData(url) {
        try {
            this.showLoading();
            const response = await fetch(url);

            // check if response was successful
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            return await response.json();

        } catch (error) {
            console.error('Error loading data:', error);
            throw error;
        } finally {
            this.hideLoading();
        }
    }

    async renderPokemon(pokemonList) {
        this.container.innerHTML = ''; //clear existing cards if any 
        
        const cards = pokemonList.map(pokemon => {
            const card = new PokemonCard(pokemon);
            return card.createCard();
        });

        cards.forEach(card => this.container.appendChild(card)); // append all cards to container
    }

    showLoading() {
        this.loadingElement.style.display = 'flex';
    }

    hideLoading() {
        this.loadingElement.style.display = 'none';
    }
}

// initialize the collection when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const collection = new PokemonCollection('.card-grid');
    
    collection.loadData('./pokedex.json')
        .then(data => collection.renderPokemon(data))
        .catch(error => {
            console.error('Failed to load Pokémon data:', error);
            // Handle error state UI
        });
});