import React, {useEffect, useState} from 'react';
import {formatPrice, formatPriceWithCount} from '../../utils';
import './Settings.css';
import Option from '../Option';
import LengthConfigurator from "../LengthInterval/LengthInterval";
import {Config} from "../App/App";
import PhotoNumeric from "../PhotoNumeric/PhotoNumeric";
import WallSelector, {WallSetting} from "../WallSelector/WallSelector";
import {Accordion, AccordionDetails, AccordionSummary, Box, Typography} from '@mui/material';
import {BsChevronDown} from "react-icons/bs";

export interface IColorOption {
    label: string,
    value: string,
    price: number
}

export interface SettingOption {
    value: string | number;
    price?: number;
    label?: string;
    benefits?: string[];
    benefits_headline?: string;
    min?: number;
    max?: number;
    interval?: number;
    upperText?: string;
    individualRequestRanges?: any;
    wallColorOptions?: IColorOption;
    allowedValues?: number[];

    // Allow any additional props
    [key: string]: any;
}

export interface Setting {
    label: string;
    type: string;
    prop: string;
    othertype?: string;
    options: SettingOption[] | SettingOption;
    disclaimer_1?: string;
    disclaimer_2?: string;
    // Only used if type === "slider"
    min?: number;
    max?: number;
    groupNames?: string[];
    meshNames?: string[];
}


interface SettingsProps {
    config: Config;
    settings?: Setting[] | null;
    onSelectOption?: (prop: string, value: any, individualValidation?: any, meshes?: any, groups?: any, type?: string) => void;
}

const Settings: React.FC<SettingsProps> = ({
                                               config, settings = null, onSelectOption = () => null
                                           }) => {
    const getSettingValue = (setting: Setting, config: Config): SettingOption | [] | any => {

        // @ts-ignore
        // console.log(setting.type, setting.options.find((option: { value: any; }) => option.value === config[setting.prop]) ?? [], setting.prop, config[setting.prop], setting.options, config)
        switch (setting.type) {
            case "interval":
                // @ts-ignore
                return config[setting.prop]; // Return the raw config value for intervals
            case "color":
            case "image":
            case "wall":
            case "numeric":
                return (
                    setting.options.find((option: {
                        value: any;
                        // @ts-ignore
                    }) => option.value === config[setting.prop]?.value) ?? []);
            case "text":
                console.log(setting, config);
                // console.log({"setting.prop":setting.prop, "config": config  });
                return (// @ts-ignore
                    setting.options.find((option: { value: any; }) => option.value === config[setting.prop]) ?? []);

            default:
                console.warn(`Unhandled setting type: ${setting.type}`);
                return [];
        }
    };

    const computeSelectedOptions = (config: Config | null, settings: Setting[] | null): Record<string, SettingOption | []> => {
        if (!settings || !config) return {};
        return settings.reduce((acc, setting) => {
            acc[setting.prop] = getSettingValue(setting, config);
            // console.log(acc, getSettingValue(setting, config));
            return acc;
        }, {} as Record<string, SettingOption | []>);
    };

    // Lazy initialize the state.
    const [selectedOptions, setSelectedOptions] = useState<Record<string, SettingOption | []>>(() => computeSelectedOptions(config, settings));

    // Update the selected options when config or settings change.
    useEffect(() => {
        setSelectedOptions(computeSelectedOptions(config, settings));
        // console.log(selectedOptions, settings);
    }, [config, settings]);

    let firstWallRendered = false;


    function renderAccordionSetting(setting: Setting, settingOptionsContent: any) {
        return (<Accordion
            disableGutters
            elevation={0}
            square
            sx={{
                backgroundColor: 'transparent', boxShadow: 'none', border: 'none', '&:before': {display: 'none'},
            }}>
            <AccordionSummary expandIcon={<BsChevronDown/>} sx={{
                margin: 0, padding: 0,
            }}>
                <Typography variant="h6" sx={{fontWeight: 600}}>
                    {setting.label}
                </Typography>
            </AccordionSummary>
            <AccordionDetails sx={{
                margin: 0, padding: 0,
            }}>
                {settingOptionsContent}
            </AccordionDetails>
        </Accordion>)
    }

    return (<div className="settings">
            {settings?.map(setting => {
                if (!setting.options || setting.options.length === 0) {
                    return null;
                }
                let beforeWallSelectionText = (<></>);
                if (!firstWallRendered && setting.type === 'wall') {
                    firstWallRendered = true;
                    beforeWallSelectionText = (<h3 style={{
                        fontWeight: 400, fontSize: "24px"
                    }}>Pasirinkite kaip atrodys Jūsų pergolos sienos</h3>);
                }
                let settings_inside = (<>{setting.disclaimer_1 && (
                    <p className="settings-group-disclaimer">{setting.disclaimer_1}</p>)}
                    {['wall', 'text', 'numeric', 'image'].includes(setting.type) && !["model_type"].includes(setting.prop) ? null : (
                        <h3>{setting.label}</h3>)}

                    <div className={`settings-options settings-options-${setting.type}`}>
                        {(() => {
                            switch (setting.type) {
                                case "notice":
                                    return (typeof setting.options === "number" && setting.options !== 0 &&
                                        <Box sx={{width: 300, margin: 'auto', padding: 2}}><>Standartinis aukštis
                                            yra {setting.options} cm. Dėl skirtingo aukščio pasirinkimo susisiekite
                                            asmeniškai.
                                        </>
                                        </Box>);
                                case 'interval':
                                    return (<LengthConfigurator
                                            allowedValues={(setting.options as SettingOption)?.allowedValues}
                                            min={(setting.options as SettingOption)?.min ?? 0}
                                            max={(setting.options as SettingOption)?.max ?? 0}
                                        // @ts-ignore
                                            selected={config?.[setting.prop] ?? ((setting.options as SettingOption)?.individualRequestRanges)?.min}
                                            upperText={""}
                                            individualRequestRanges={(setting.options as SettingOption)?.individualRequestRanges}
                                            onChange={(value: any) => onSelectOption(setting.prop, value, (setting.options as SettingOption)?.individualRequestRanges)}
                                        />);
                                case 'color':
                                    return setting.options.map((option: any) => (<Option
                                            key={option.value}
                                            type={setting.type}
                                            price={formatPrice(option.price)}
                                            // @ts-ignore
                                            active={config?.[setting.prop] === option.value}
                                            onSelectOption={(value: any) => onSelectOption(setting.prop, value, "", setting.meshNames, setting.groupNames, setting.type)}
                                            {...option}
                                        />));
                                case 'text':
                                case "image":
                                    return setting.options.map((option: any) => (<Option
                                            key={option.value}
                                            type={setting.type}
                                            price={formatPrice(option.price)}
                                            // @ts-ignore
                                            active={config?.[setting.prop] === option.value}
                                            onSelectOption={(value: any) => onSelectOption(setting.prop, value)}
                                            {...option}
                                        />));
                                case "numeric": {
                                    // console.log(setting);
                                    // return setting.options.map((option: JSX.IntrinsicAttributes & JSX.IntrinsicClassAttributes<Option> & Readonly<any>) => (
                                    // @ts-ignore
                                    return (<PhotoNumeric
                                            config={config}
                                            setting={setting}
                                            onSelectOption={onSelectOption}
                                        />)
                                    // <Option
                                    //     key={option.value}
                                    //     type={setting.type}
                                    //     price={formatPrice(option.price)}
                                    //     // @ts-ignore
                                    //     active={config?.[setting.prop] === option.value}
                                    //     onSelectOption={(value: any) => onSelectOption(setting.prop, value)}
                                    //     {...option}
                                    // />
                                    // ));
                                }
                                case "wall":
                                    return (<WallSelector
                                        config={config}
                                        setting={setting as WallSetting}
                                        onSelectOption={onSelectOption}
                                    />)
                            }
                        })()}
                    </div>
                    {['image', 'color'].includes(setting.type) && (<div className="settings-group-label">
                            <span>{(selectedOptions[setting.prop] as SettingOption)?.label}</span>
                            <span className="price">
                  {formatPrice((selectedOptions[setting.prop] as SettingOption)?.price)}
                </span>
                        </div>)}
                    {['numeric'].includes(setting.type) && (<div className="settings-group-label">
                            <span>{(selectedOptions[setting.prop] as SettingOption)?.label}</span>
                            <span className="price">
                  {                                                // @ts-ignore
                      formatPriceWithCount((selectedOptions[setting.prop] as SettingOption)?.price, config?.[setting?.prop]?.count ?? 1)}
                </span>
                        </div>)}
                    {(selectedOptions[setting.prop] as SettingOption)?.benefits && (
                        <div className="settings-group-benefits">
                            {(selectedOptions[setting.prop] as SettingOption)?.type !== 'numeric' && (selectedOptions[setting.prop] as SettingOption)?.benefits_headline &&
                                <p>
                                    {(selectedOptions[setting.prop] as SettingOption)?.benefits_headline}
                                </p>}
                            {(selectedOptions[setting.prop] as SettingOption)?.type === 'numeric' && !['lighting', 'ir_heaters'].includes(setting.prop) &&
                                <p>
                                    Su{' '}
                                    {(selectedOptions[setting.prop] as SettingOption)?.label} kartu įskaičiuota:
                                </p>}
                            {(selectedOptions[setting.prop] as SettingOption)?.type !== 'numeric' && !['lighting', 'ir_heaters'].includes(setting.prop) && !(selectedOptions[setting.prop] as SettingOption)?.benefits_headline &&
                                <p>
                                    Į {config?.model?.toUpperCase()}{' '}
                                    {(selectedOptions[setting.prop] as SettingOption)?.label} paketą kartu įskaičiuota:
                                </p>}
                            <ul>
                                {(selectedOptions[setting.prop] as SettingOption)?.benefits?.map((benefit, i) => (
                                    <li key={i}>{benefit}</li>))}
                            </ul>
                        </div>)}
                    {setting.disclaimer_2 && (<p className="settings-group-disclaimer">{setting.disclaimer_2}</p>)}</>);
                if (['text', 'numeric', 'image', 'wall'].includes(setting.type) && setting.prop !== "model_type") {
                    return (<>
                            {beforeWallSelectionText}
                            {renderAccordionSetting(setting, settings_inside)}
                        </>);
                } else {
                    return (<div key={setting.label} className="settings-group">
                            {settings_inside}
                        </div>);
                }
            })}
        </div>);
};

export default Settings;
