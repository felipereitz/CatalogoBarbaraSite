document.addEventListener('DOMContentLoaded', () => {

    const productGrid = document.getElementById('product-grid');
    // ===================================================================
    // IMPORTANTE: SUBSTITUA PELA URL REAL DO SEU WORKER
    // ===================================================================
    const apiUrl = 'https://apiprodutos.felipereit.workers.dev/produtos';

    const formatPrice = (priceInCents) => {
    // ALTERADO: Converte o valor de centavos para reais antes de formatar
    const priceInReais = priceInCents / 100;
    
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    }).format(priceInReais);
};
    
    const fetchProducts = async () => {
        try {
            const response = await fetch(apiUrl);
            
            if (!response.ok) {
                throw new Error(`Erro na API: ${response.status} ${response.statusText}`);
            }
            
            const products = await response.json();
            
            productGrid.innerHTML = '';
            
            if (products.length === 0) {
                productGrid.innerHTML = '<p class="status-message">Nenhum produto encontrado.</p>';
                return;
            }
            
            products.forEach(product => {
                const card = document.createElement('div');
                card.className = 'product-card';

                // ===================================================================
                // NOVO: LÓGICA PARA CORRIGIR A URL DA IMAGEM
                // ===================================================================
                const segmentoIncorreto = "/produtos-imagens-bucket";
                const urlCorrigida = product.url_imagem.replace(segmentoIncorreto, "");
                // ===================================================================

                card.innerHTML = `
                    <div class="product-image-container">
                        {/* ALTERADO: Usando a variável urlCorrigida */}
                        <img src="${urlCorrigida}" alt="${product.nome_produto}" class="product-image">
                    </div>
                    <div class="product-info">
                        <h2 class="product-name">${product.nome_produto}</h2>
                        <p class="product-brand">${product.marca}</p>
                        <p class="product-price">${formatPrice(product.preco)}</p>
                    </div>
                `;
                
                productGrid.appendChild(card);
            });

        } catch (error) {
            console.error('Falha ao buscar produtos:', error);
            productGrid.innerHTML = '<p class="status-message">Não foi possível carregar os produtos. Tente novamente mais tarde.</p>';
        }
    };
    
    fetchProducts();
});