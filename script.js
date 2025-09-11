document.addEventListener('DOMContentLoaded', () => {
    // Referências aos elementos do DOM
    const productGrid = document.getElementById('product-grid');
    const categoryFilter = document.getElementById('category-filter');
    const brandFilter = document.getElementById('brand-filter');
    const resetFiltersButton = document.getElementById('reset-filters');
    
    const apiUrl = 'https://apiprodutos.felipereit.workers.dev/produtos';

    // Variável para armazenar todos os produtos recebidos da API.
    // Isso evita ter que fazer novas chamadas à API para cada filtro.
    let allProducts = [];

    // --- FUNÇÕES AUXILIARES ---

    const formatPrice = (priceInCents) => {
        const priceInReais = priceInCents / 100;
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(priceInReais);
    };

    const formatDate = (timestamp) => {
        const date = new Date(timestamp);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0'); 
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
    };

    const createProductCard = (product) => {
        const card = document.createElement('div');
        card.className = 'product-card';
        const urlCorrigida = product.url_imagem.replace("/produtos-imagens-bucket", "");
        let priceHTML;
        const agora = Date.now(); // Pega o tempo atual em milissegundos

        if (product.desconto > 0 && product.validade_desconto_timestamp > agora) {
            const discountedPrice = product.preco - product.desconto;
            priceHTML = `
                <p class="original-price">${formatPrice(product.preco)}</p>
                <p class="product-price discounted">${formatPrice(discountedPrice)}</p>
                <p class="discount-validity">Válido até ${formatDate(product.validade_desconto_timestamp)}</p>
            `;
        } else {
            priceHTML = `<p class="product-price">${formatPrice(product.preco)}</p>`;
        }

        card.innerHTML = `
            <div class="product-image-container">
                <img src="${urlCorrigida}" alt="${product.nome_produto}" class="product-image">
            </div>
            <div class="product-info">
                <h2 class="product-name">${product.nome_produto}</h2>
                <p class="product-brand">${product.marca}</p>
                <div class="price-container">
                    ${priceHTML}
                </div>
            </div>
        `;
        return card;
    };

    /**
     * NOVO: Função para renderizar os produtos na tela.
     * Ela recebe uma lista de produtos e os exibe.
     */
    const renderProducts = (products) => {
        productGrid.innerHTML = ''; // Limpa a grade

        if (products.length === 0) {
            productGrid.innerHTML = '<p class="status-message">Nenhum produto encontrado com este filtro.</p>';
            return;
        }

        // Ordena a lista a ser exibida
        products.sort((a, b) => a.nome_produto.localeCompare(b.nome_produto));

        products.forEach(product => {
            const cardElement = createProductCard(product);
            productGrid.appendChild(cardElement);
        });
    };

    /**
     * NOVO: Função para popular os menus de filtro.
     * Ela extrai categorias e marcas únicas da lista de todos os produtos.
     */
    const populateFilters = () => {
        // Extrai categorias únicas, usando Set para evitar duplicatas
        const categories = [...new Set(allProducts.map(p => p.categoria))].sort();
        // Extrai marcas únicas
        const brands = [...new Set(allProducts.map(p => p.marca))].sort();

        categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category;
            option.textContent = category;
            categoryFilter.appendChild(option);
        });

        brands.forEach(brand => {
            const option = document.createElement('option');
            option.value = brand;
            option.textContent = brand;
            brandFilter.appendChild(option);
        });
    };
    
    // --- LÓGICA DE FILTRAGEM ---

    const applyFilters = () => {
        const selectedCategory = categoryFilter.value;
        const selectedBrand = brandFilter.value;
        
        let filteredProducts = [...allProducts];

        if (selectedCategory) {
            filteredProducts = filteredProducts.filter(p => p.categoria === selectedCategory);
        }

        if (selectedBrand) {
            filteredProducts = filteredProducts.filter(p => p.marca === selectedBrand);
        }

        renderProducts(filteredProducts);
    };

    // --- LÓGICA PRINCIPAL ---

    const fetchProducts = async () => {
        try {
            const response = await fetch(apiUrl);
            if (!response.ok) {
                throw new Error(`Erro na API: ${response.status} ${response.statusText}`);
            }
            
            // Guarda a lista completa de produtos
            allProducts = await response.json();

            // Popula os filtros com as categorias e marcas
            populateFilters();
            
            // Renderiza todos os produtos inicialmente
            renderProducts(allProducts);

        } catch (error) {
            console.error('Falha ao buscar produtos:', error);
            productGrid.innerHTML = '<p class="status-message">Não foi possível carregar os produtos. Tente novamente mais tarde.</p>';
        }
    };
    
    // --- ESCUTADORES DE EVENTOS ---

    // Quando o filtro de categoria mudar, aplica os filtros
    categoryFilter.addEventListener('change', () => {
        // Para uma melhor experiência, ao mudar um filtro, o outro é desconsiderado por um momento
        brandFilter.value = '';
        applyFilters();
    });

    // Quando o filtro de marca mudar, aplica os filtros
    brandFilter.addEventListener('change', () => {
        categoryFilter.value = '';
        applyFilters();
    });

    // Quando o botão de reset for clicado
    resetFiltersButton.addEventListener('click', () => {
        categoryFilter.value = '';
        brandFilter.value = '';
        renderProducts(allProducts);
    });
    
    // Inicia o processo
    fetchProducts();
});