export interface ColorOption {
    label: string;
    value: `#${string}`;
    price: number;
}

export interface ModelCard {
    label: string;
    value: string;
    price: number;
    modelUrl: string;
    benefits: string[];
    benefits_headline: string;
}

export interface DimensionSetting {
    min: number;
    max: number;
    allowedValues?: number[];
    individualRequestRanges: { min: number; max: number };
    interval?: number;
    upperText: string;
}

export interface ColorGroupSimple {
    label: string;
    groupNames: string[];
    meshNames: string[];
    availableColors: ColorOption[];
}

export interface ColorGroup {
    label: string;
    groupNames: string[];
    meshNames: string[][];
    availableColors: ColorOption[];
}


export type PickItem = {
    label: string;
    value: string;
    price: number;
    type?: "text" | "image" | "numeric";
    src?: string;
    min?: number;
    max?: number;
    benefits?: string[];
};

export interface WallOrRoofOption {
    itemName: string;
    label: string;
    value: string;
    price?: number;
    src: string;
    alwaysDisabled?: string[];
    groupNames: string[];
    meshNames: string[];
    defaultColorOptions: ColorGroup[];
    availableTypes?: PickItem[];
    individualRequestRanges?: { min: number; max: number };
}

export interface RoofOption {
    itemName: string;
    label: string;
    value: string;
    src: string;
    groupNames: string[];
    meshNames: string[];
    availableColors: ColorOption[];
    availableTypes?: PickItem[];
    defaultColorOptions: ColorOption[];
    individualRequestRanges?: { min: number; max: number };
}

export interface EnabledOption {
    label: string;
    cost: number;
    type: "numeric";
    min: number;
    max: number;
    disclaimer?: string;
}

export interface ModelSettings {
    key: string;
    name: string;
    length: DimensionSetting;
    height: number;
    width: DimensionSetting;
    defaultColorOptions: ColorGroupSimple[];
    wallOptions: WallOrRoofOption[];
    roofOptions?: RoofOption[];
    lighting: PickItem[];
    car_charging?: PickItem[];
    ir_lighting?: PickItem[];
    solar_panel?: PickItem[];
    amountOfGenericPhotos: number;
    enabledOptions?: EnabledOption[];
}

export interface StoredModel extends ModelCard {
    settings: ModelSettings;
}

export type ModelsStore = Record<string, Record<string, StoredModel>>;

export enum Models {
    TECHNIC_PRO = "technic_pro",
    TECHNIC_NEW = "technic_new",
    CARPORT = "carport",
    ESSENTIAL = "essential",
    CUBIC = "cubic",
    ELEGANCY = 'elegancy',
    FLAT = 'flat',
    SIMPLE = 'simple',
    LIGHT = 'light',
}
export interface Product {
    id: string;
    displayName: string;
    imageUrl: string;
    fromPrice: string;
}
