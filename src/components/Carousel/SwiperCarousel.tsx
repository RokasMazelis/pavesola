import React, {useEffect, useState} from "react";
import {Swiper, SwiperSlide} from "swiper/react";
import "swiper/css";
import "swiper/css/free-mode";
import "swiper/css/navigation";
import "swiper/css/thumbs";
import "./SwiperCarousel.css"
import {FreeMode, Navigation, Thumbs} from "swiper/modules";
import {PergolaViewer} from "./3DViewer";

interface ImageData {
    id: number;
    src: string;
    alt: string;
    thumbSrc: string;
}

interface SwiperGalleryProps {
    images: ImageData[];
    model_url: string;
}

const SwiperGallery: React.FC<SwiperGalleryProps> = ({images, model_url}) => {
    const [thumbsSwiper, setThumbsSwiper] = useState<any>(null);
    const [activeIndex, setActiveIndex] = useState(images.length - 1);
    const [mainSwiper, setMainSwiper] = useState<any>(null);

    const [isLastSlide, setIsLastSlide] = useState(false);

    // Update last slide status when active index changes
    // console.log(model_url);
    useEffect(() => {
        setIsLastSlide(activeIndex === images.length - 1);
    }, [activeIndex, images.length]);

    useEffect(() => {
        if (mainSwiper && thumbsSwiper && !thumbsSwiper.destroyed) {
            mainSwiper.slideTo(images.length - 1, 0); // no transition delay
        }
    }, [mainSwiper, thumbsSwiper, images.length]);
    return (<div className={'swiper-wrap-main'} style={{width: '100%'}}>
            {/* Show PergolaModel only on last slide */}
            {isLastSlide && (<PergolaViewer
                    url={model_url}
                />)}

            {/* Main Swiper - hide on last slide */}
            <Swiper
                key="main-swiper"
                initialSlide={images.length - 1}
                onActiveIndexChange={(swiper: {
                    activeIndex: React.SetStateAction<number>;
                }) => setActiveIndex(swiper.activeIndex)}
                spaceBetween={10}
                navigation
                onSwiper={setMainSwiper}
                {...(thumbsSwiper && !thumbsSwiper.destroyed ? {thumbs: {swiper: thumbsSwiper}} : {})}
                modules={[FreeMode, Navigation, Thumbs]}
                className="mySwiper2"
                style={{
                    "--swiper-navigation-color": "#fff",
                    "--swiper-pagination-color": "#fff",
                    display: isLastSlide ? "none" : "block",
                }}
            >
                {images.map((image) => (<SwiperSlide key={image.id}>
                        <img src={image.src} alt={image.alt}/>
                    </SwiperSlide>))}
            </Swiper>

            <Swiper
                key={images.length > 0 ? "thumbs-ready" : "thumbs-empty"}
                initialSlide={images.length > 0 ? images.length - 1 : 0}
                onSwiper={setThumbsSwiper}
                spaceBetween={10}
                onActiveIndexChange={(swiper: {
                    activeIndex: React.SetStateAction<number>;
                }) => setActiveIndex(swiper.activeIndex)}
                slidesPerView={8}
                freeMode={true}
                watchSlidesProgress={true}
                centeredSlidesBounds={true}
                modules={[FreeMode, Navigation, Thumbs]}
                className="mySwiper"
            >
                {images.map((image, i) => (<SwiperSlide key={i}>
                        <img src={image.thumbSrc} alt={image.alt}/>
                    </SwiperSlide>))}
            </Swiper>
        </div>);
};

export default SwiperGallery;