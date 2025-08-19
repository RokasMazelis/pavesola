import React from 'react';
import {BrowserRouter as Router, Routes, Route, Navigate, useLocation} from 'react-router-dom';
import ProductDetails from './components/ProductDetails/ProductDetails';

const ErrorPage = () => {
    return (
        <div style={{ padding: '2rem', textAlign: 'center' }}>
            <h1>Blogas URL</h1>
            <p>
                Prašome grįžti į{' '}
                <a href="https://pergolaterasai.lt" target="_blank" rel="noopener noreferrer">
                    pergolaterasai.lt
                </a>{' '}
                ir pasiekite konfiguratorių per produktų puslapį.
            </p>
        </div>
    );
};


// @ts-ignore
const SlashFix = ({ routes }) => {
    const { pathname, search } = useLocation();
    return pathname !== '/' && pathname.endsWith('/')
        ? <Navigate to={pathname.replace(/\/+$/, '') + search} replace />
        : routes;
};


function App() {
    return (
        <Router basename="/product-details">
            <SlashFix
                routes={
                    <Routes>
                        <Route index element={<ErrorPage />} />
                        <Route path=":id" element={<ProductDetails />} />
                        <Route path="*" element={<ErrorPage />} />
                    </Routes>
                }
            />
        </Router>
    );
}

export default App;
