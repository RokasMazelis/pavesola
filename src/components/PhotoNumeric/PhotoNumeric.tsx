import React, {useEffect, useState} from 'react';
import { formatPrice } from '../../utils';
import { Config, IIndividualRequestRanges } from "../App/App";
import { Setting, SettingOption } from "../Settings/Settings";
import LengthConfigurator from "../LengthInterval/LengthInterval";
import Option from '../Option';

interface PhotoNumericProps {
    config: Config;
    setting: Setting;
    onSelectOption: (
        prop: string,
        value: any,
        individualValidation?: IIndividualRequestRanges,
        meshes?: any,
        groups?: any,
        type?: string,
        count?: number
    ) => void;
}

const PhotoNumeric: React.FC<PhotoNumericProps> = ({
                                                       config,
                                                       setting,
                                                       onSelectOption
}) => {
    // Debugging output: log config, setting, active value, and count.

    // @ts-ignore
    const [activeValue, setActiveValue] = useState(config?.[setting.prop]?.value);    // @ts-ignore

    const [activeCount, setActiveCount] = useState(config?.[setting.prop]?.count);
    const [activeOption, setActiveOption] = useState(
        setting.options.find((option: SettingOption) => option.value === activeValue)
    );
    // @ts-ignore
    // console.log({"setting.options":setting.options,"activeOption" :activeOption,"activeValue":activeValue,"setting.prop":setting.prop,"config":config});
    useEffect(() => {
        // Update active state when config or setting changes
        // @ts-ignore
        const newValue = config?.[setting.prop]?.value;    // @ts-ignore

        const newCount = config?.[setting.prop]?.count || 1;
        const newOption = setting.options.find(
            (option: SettingOption) => option.value === newValue
        );

        setActiveValue(newValue);
        setActiveCount(newCount);
        setActiveOption(newOption);

        // console.log(config, setting, newValue, newCount, newOption);
    }, [config, setting]);

    return (
        <>
            {/* Render all options */}
                {setting.options.map((option: SettingOption) => {
                    const isActive = activeValue === option.value;
                    return (
                        // @ts-ignore
                        <Option
                            key={option.value}
                            type={setting.type}
                            othertype={setting?.othertype ?? setting.type }
                            price={formatPrice(option.price ?? 0)}
                            active={isActive}
                            // When selecting an option, if it's already active pass the current count,
                            // otherwise reset the count to 1.
                            onSelectOption={(value: any) =>
                                onSelectOption(
                                    setting.prop,
                                    value,
                                    {} as IIndividualRequestRanges,
                                    [],
                                    [],
                                    "numeric",
                                    isActive ? activeCount : option.min
                                )
                            }
                            {...option}
                        />
                    );
                })}
            {/* Single instance of LengthConfigurator */}
            {activeOption && (
                <div className="length-configurator-container">
                    {/*<div>*/}
                    {/*    activeCount {activeCount.toString()}*/}
                    {/*    activeValue {activeValue.toString()}*/}
                    {/*    activeOption {activeOption.min.toString()}*/}
                    {/*</div>*/}
                    <LengthConfigurator
                        min={activeOption.min ?? 0}
                        max={activeOption.max ?? 0}
                        selected={activeCount ?? activeOption.min}
                        upperText=""
                        interval={1}
                        onChange={(newCount: number) => {
                            // console.log(newCount);
                            onSelectOption(
                                setting.prop,
                                activeOption.value, // keep the active option's value
                                (setting.options as SettingOption)?.individualRequestRanges,
                                [],
                                [],
                                "numeric",
                                newCount
                            )
                        }
                        }
                    />
                </div>
            )}
        </>
    );
};

export default PhotoNumeric;
