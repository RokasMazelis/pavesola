import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Grid, Card, CardContent, Typography, CircularProgress } from '@mui/material';
import { Product } from '../types';
import './ProductsPage.scss';

const PRODUCTS: Product[] = [
    {
        id: 'carport',
        displayName: 'Carport',
        imageUrl: 'https://tarasola.co.uk/wp-content/uploads/2023/03/Carport-EN.png',
        fromPrice: '9999.99 EUR',
    },
    {
        id: 'shutters',
        displayName: 'Shutters',
        imageUrl: 'https://tarasola.co.uk/wp-content/uploads/2022/05/14-1.png',
        fromPrice: '9999.99 EUR',
    },
    {
        id: 'technic-new',
        displayName: 'Technic New',
        imageUrl: 'https://tarasola.co.uk/wp-content/uploads/2023/06/menu_technic_new_EN.jpg',
        fromPrice: '9999.99 EUR',
    },
    {
        id: 'technic_pro',
        displayName: 'Technic Pro',
        imageUrl: 'https://tarasola.co.uk/wp-content/uploads/2023/06/Technic-Pro-2.png',
        fromPrice: '9999.99 EUR',
    },
    {
        id: 'essential',
        displayName: 'Essential',
        imageUrl: 'https://tarasola.co.uk/wp-content/uploads/2022/05/Tarasola-Essential.png',
        fromPrice: '9999.99 EUR',
    },
    {
        id: 'cubic',
        displayName: 'Cubic',
        imageUrl: 'https://tarasola.co.uk/wp-content/uploads/2023/06/Cubic-2.png',
        fromPrice: '9999.99 EUR',
    },
    {
        id: 'elegancy',
        displayName: 'Elegancy',
        imageUrl: 'https://tarasola.co.uk/wp-content/uploads/2022/05/Tarasola-Elegancy.png',
        fromPrice: '9999.99 EUR',
    },
    {
        id: 'flat',
        displayName: 'Flat',
        imageUrl: 'https://tarasola.co.uk/wp-content/uploads/2022/05/Tarasola-Flat.png',
        fromPrice: '9999.99 EUR',
    },
    {
        id: 'light',
        displayName: 'Light',
        imageUrl: 'https://tarasola.co.uk/wp-content/uploads/2021/03/light-gardena.jpg',
        fromPrice: '9999.99 EUR',
    },
    {
        id: 'simple',
        displayName: 'Simple',
        imageUrl: 'https://tarasola.co.uk/wp-content/uploads/2021/03/simple-gardena.jpg',
        fromPrice: '9999.99 EUR',
    },
    {
        id: 'wave',
        displayName: 'Wave',
        imageUrl: 'https://tarasola.co.uk/wp-content/uploads/2021/03/wave-pavilon.jpg',
        fromPrice: '9999.99 EUR',
    },
    {
        id: 'fix',
        displayName: 'Fix',
        imageUrl: 'https://tarasola.co.uk/wp-content/uploads/2023/06/FIX-EN.png',
        fromPrice: '9999.99 EUR',
    },
    {
        id: 'screen-roller-blinds',
        displayName: 'Screen Roller Blinds',
        imageUrl: 'https://tarasola.co.uk/wp-content/uploads/2022/05/Tarasola-rolety-przeciwwietrzne.png',
        fromPrice: '9999.99 EUR',
    },
    {
        id: 'glass-system',
        displayName: 'Glass system',
        imageUrl: 'https://tarasola.co.uk/wp-content/uploads/2022/05/Tarasola-system-przeszklen.png',
        fromPrice: '9999.99 EUR',
    },
];

function ProductsPage() {
    const navigate = useNavigate();
    const [products] = useState<Product[]>(PRODUCTS);
    const [loading, setLoading] = useState<boolean>(false);

    const handleProductClick = (productId: string) => {
        setLoading(true);
        setTimeout(() => {
            navigate(`/product-details/${productId}`);
            setLoading(false);
        }, 800);
    };

    return (
        <div className="products-container">
            <div className="page-header">
                <h1>Explore Our Terraces & Roofings</h1>
                <p>Click any product to see more details.</p>
            </div>

            {loading && (
                <div className="spinner-overlay">
                    <CircularProgress />
                </div>
            )}

            <Grid container spacing={2}>
                {products.map((product) => (
                    <Grid item key={product.id} xs={12} sm={6} md={4}>
                        <Card className="product-card" onClick={() => handleProductClick(product.id)}>
                            <div className="image-container">
                                <img src={product.imageUrl} alt={product.displayName} className="product-image" />
                                <div className="product-name">{product.displayName}</div>
                                <div className="product-price">{product.fromPrice}</div>
                            </div>
                        </Card>
                    </Grid>
                ))}
            </Grid>
        </div>
    );
}

export default ProductsPage;
