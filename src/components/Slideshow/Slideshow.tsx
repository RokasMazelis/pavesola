import React, {useEffect, useState} from 'react';
import './Slideshow.css';
import {QueryClient, QueryClientProvider} from 'react-query';
import SwiperCarousel from "../Carousel/SwiperCarousel";


interface SlideshowProps {
    items: number;
    model: string;
    model_url: string;
}

const queryClient = new QueryClient();

const Slideshow: React.FC<SlideshowProps> = ({
                                                 items, model, model_url,
                                             }) => {
    const [slides, setSlides] = useState<any>([]);

    // If items are provided, map them to the slide format expected by EmblaCarousel
    useEffect(() => {
        if (items > 0) {
            let slidesList = [];
            for (let i = 0; i < items; i++) {
                slidesList.push({
                    "id": i,
                    "src": `${process.env.PUBLIC_URL}/pergola/${model}/${i + 1}.webp`,
                    "alt": `Pergolos nuotrauka nr. ${i + 1}`,
                    "thumbSrc": `${process.env.PUBLIC_URL}/pergola/${model}/${i + 1}.webp`
                });
            }
            slidesList.push({
                "id": items,
                "src": `${process.env.PUBLIC_URL}/360.svg`,
                "alt": "View 3D model",
                "thumbSrc": `${process.env.PUBLIC_URL}/360.svg`
            });
            setSlides(slidesList);
        }
    }, [items, model]);

    return (<div className="slideshow" style={{width: '100%'}}>
            <SwiperCarousel images={slides} model_url={model_url}/>
        </div>);
};

// Wrap the Slideshow component with QueryClientProvider if not already provided higher in your app
const SlideshowWithProvider: React.FC<SlideshowProps> = (props) => (<QueryClientProvider client={queryClient}>
        <Slideshow {...props} />
    </QueryClientProvider>);

export default SlideshowWithProvider;
