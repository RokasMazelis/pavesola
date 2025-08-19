import React, {useEffect, useMemo} from 'react';
import './Preview.css';
import Slideshow from '../Slideshow';
import {QueryClient, QueryClientProvider} from 'react-query';
import {useGLTF} from "@react-three/drei";
import {Config} from "../App/App";
import {ModelSettings} from "../../types";


interface PreviewProps {
    config: Config;
    selectedModel: ModelSettings | undefined;
    types: { label: string, value: string, price: number, modelUrl: string, benefits: string[] }[];
}

const Preview: React.FC<PreviewProps> = ({
                                             config, selectedModel, types
                                         }) => {
    // Create a QueryClient instance only once
    const queryClient = useMemo(() => new QueryClient(), []);

    // Fallback to 0 if no photos are available
    const items = selectedModel?.amountOfGenericPhotos ?? 0;

    // Find the type corresponding to the model_type in the config
    const selectedType = types?.find((type) => type.value === config.model_type);
    useEffect(() => {
        useGLTF.preload(selectedType?.modelUrl ?? '');
        types.forEach((type) => {
            if (type.modelUrl !== selectedType?.modelUrl && type.modelUrl) {
                useGLTF.preload(type.modelUrl);
            }
        });
    }, [selectedType, types]);


    return (<div className="preview">
            <QueryClientProvider client={queryClient}>
                <Slideshow
                    items={items}
                    model_url={selectedType?.modelUrl ?? ''}
                    model={selectedModel?.key ?? ''}
                />
            </QueryClientProvider>
        </div>);
};

export default Preview;
