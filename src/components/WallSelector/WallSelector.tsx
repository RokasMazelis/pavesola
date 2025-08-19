import React, {useEffect, useState} from 'react';
import {formatPrice} from '../../utils';
import {Config, IIndividualRequestRanges, IWallSpecification} from "../App/App";
import {IColorOption, Setting} from "../Settings/Settings";
import LengthConfigurator from "../LengthInterval/LengthInterval";
import Option from '../Option';
import "./WallSelector.scss";

interface ColorOption {
    label: string;
    groupNames: string[];
    meshNames: string[][];
    availableColors: IColorOption[]; // Assuming constructionColors is an array of strings
}

interface AvailableType {
    label: string;
    value: string;
    type: "text" | "image";
    group: string;
    price: number;
    benefits: string[];
    src?: string; // Only for type "image"
}

export interface WallSetting extends Setting {
    options: WallOption[];
}

interface WallOption {
    itemName: string;
    label: string;
    value: string;
    individualRequestRanges: IIndividualRequestRanges;
    groupNames: string[];
    meshNames: string[];
    defaultColorOptions: ColorOption[];
    availableTypes: AvailableType[];
    price: number;
}

interface WallSelectorProps {
    config: Config;
    setting: WallSetting;
    onSelectOption: (
        prop: string,
        value: any,
        individualValidation?: IIndividualRequestRanges,
        meshes?: any,
        groups?: any,
        type?: string,
        count?: number,
        additionalOptions?: { type: string; group: string; value: string, meshes?: string[], meshGroup?: string }
    ) => void;
}

const WallSelector: React.FC<WallSelectorProps> = ({
                                                       config,
                                                       setting,
                                                       onSelectOption
                                                   }) => {
    // Debugging output: log config, setting, active value, and count.
    const isOptionActive = (
        optionCategory: "base" | "color" | "option",
        optionValue: string,
        optionGroup?: string
    ): boolean => {
        if (!activeWallConfiguration) return false;
        if (optionCategory === "base") {
            return activeWallConfiguration.value === optionValue;
        }
        if (optionCategory === "color") {
            return activeWallConfiguration.colors.some(
                (color) => color.name === optionGroup && color.value === optionValue
            );
        }
        if (optionCategory === "option") {
            return activeWallConfiguration.additionalOptions.some(
                (opt) => opt.optionGroup === optionGroup && opt.optionValue === optionValue
            );
        }
        return false;
    };
    const wallIndexMap: Record<string, number> = {
        "north_wall": 0,
        "east_wall": 1,
        "south_wall": 2,
        "west_wall": 3
    };
    // @ts-ignore
    const [activeWallConfiguration, setActiveWallConfigurationConfiguration] = useState<IWallSpecification>(config?.["walls"]?.[setting.prop]);
    // @ts-ignore
    // console.log(config?.["walls"]?.[setting.prop], config?.["walls"])
    const [activeOption, setActiveOption] = useState(
        setting.options.find((option: WallOption) => option.value === activeWallConfiguration?.value)
    );

    // const handleWallAttributeSelection = (value: any, group: any, type: any) => {
    //     console.log(value);
    // }
    // Helper function to group availableTypes by the 'group' property
    // const groupAvailableTypes = (availableTypes?: AvailableType[]) => {
    //     if (!availableTypes || availableTypes.length === 0) return {}; // Return empty object
    //
    //     return availableTypes.reduce((groups, option) => {
    //         const group = option.group;
    //         if (!groups[group]) groups[group] = [];
    //         groups[group].push(option);
    //         return groups;
    //     }, {} as Record<string, AvailableType[]>);
    // };
    const groupAvailableTypes = (availableTypes?: AvailableType[]) => {
        if (!availableTypes || availableTypes.length === 0) return {}; // Return empty object

        const grouped = availableTypes.reduce((groups, option) => {
            const { group, label } = option;

            // Ensure we use the label as the key in the final object
            if (!groups[label]) {
                groups[label] = []; // Initialize array for this label
            }

            groups[label].push(option);
            return groups;
        }, {} as Record<string, AvailableType[]>);

        return grouped;
    };

    // @ts-ignore
    // console.log({
    //     "setting.options": setting.options,
    //     "activeOption": activeOption,
    //     // "activeValue": activeValue,
    //     "setting.prop": setting.prop,
    //     "config": config
    // });
    // console.log(config.walls?.north_wall)
    useEffect(() => {
        // Update active state when config or setting changes
        // @ts-ignore
        const newValue = config?.["walls"]?.[setting.prop];    // @ts-ignore

        const newOption = setting.options.find(
            (option: WallOption) => option.value === newValue?.value
        );

        setActiveWallConfigurationConfiguration(newValue);
        setActiveOption(newOption);

        // console.log(config, setting, newValue, newOption);
    }, [config, setting]);
    // console.log((setting.options))
    return (
        <>
            {/* Render all options */}
            {setting.options.map((option: WallOption, index) => {
                const {price, ...optionWithoutPrice} = option;
                // console.log(activeWallConfiguration, option)
                const isActive = activeWallConfiguration?.value === option.value;

                if("disabled" === option.groupNames[wallIndexMap[setting.prop]]){
                    return null;
                }
                return (
                    <>
                    <Option
                        key={option.value}
                        type={setting.type}
                        othertype={setting.type}
                        price={formatPrice(option.price ?? 0)}
                        active={isActive}
                        // When selecting an option, if it's already active pass the current count,
                        // otherwise reset the count to 1.
                        onSelectOption={(value: any) =>
                            onSelectOption(
                                setting.prop,
                                value,
                                option.individualRequestRanges,
                                option.meshNames,
                                option.groupNames,
                                "wall",
                            )
                        }
                        {...optionWithoutPrice}
                    />
                    </>
                );
            })}
            {activeOption &&(

                <>
                    {activeOption.value === "glazing" && (
                        <h4 className="wall-info-note">
                            Ši stoginė gali būti su stiklo sistema, kuri parduodama atskirai. Daugiau informacijos telefonu +37068114515.
                        </h4>
                    )}
                    {(activeOption.value === "shutters" || activeOption.value === "shutters2") && (
                        <h4 className="wall-info-note">
                            Ši stoginė gali būti su langinėmis, kurios parduodamos atskirai. Daugiau informacijos telefonu +37068114515.
                        </h4>
                    )}
                </>
                )}
            {activeOption &&
                // (<div>
                //     {Object.entries(groupAvailableTypes(activeOption.availableTypes)).toString()}
                //     {groupAvailableTypes(activeOption.availableTypes).toString()}
                //     {Object.entries(groupAvailableTypes(activeOption.availableTypes))??[]}
                // </div>)&&

                Object.entries(groupAvailableTypes(activeOption.availableTypes)).map(([group, options]) => (
                    <div key={group} className="wall-attr-group">
                        <h4>{group}</h4> {/* TODO Optional: Display group header */}
                        {options.map((availableType: AvailableType) => {
                            // console.log(group, availableType)
                            const { price, type, label, ...availableTypeWithoutPrice } = availableType;
                            const isActive = isOptionActive("option", availableType.value, availableType.group);
                            return (
                                <div key={availableType.value} className={`wall-attr-container ${availableType.type}`}>
                                    {/*<div>
                                        activeCount {activeCount.toString()}
                                        activeValue {activeValue.toString()}
                                        activeOption {activeOption.min.toString()}
                                    </div>*/}
                                    <Option
                                        key={availableType.value}
                                        type={availableType.type}
                                        label={availableType.value}
                                        price={formatPrice(availableType.price)}
                                        active={isActive}
                                        onSelectOption={(value: any) =>
                                            onSelectOption(
                                                setting.prop,
                                                `${availableType.value}_attr`,
                                                undefined,
                                                [],
                                                [],
                                                "wall",
                                                undefined,
                                                { type: "option", group: availableType.group, value: availableType.value } // additionalOptions object
                                            )
                                        }

                                        {...availableTypeWithoutPrice}
                                    />
                                </div>
                            );
                        })}
                    </div>
                ))
            }

            {/*/!* Basically, we may have many color options for each wall (panels, construction, etc) *!/*/}
            {activeOption && activeOption.defaultColorOptions.map((colorOption: ColorOption, index: number) => (
                <>
                    <h4>Pasirinkite {colorOption.label} spalvą: </h4>

                <div className="wall-colors-container settings-options settings-options-color">
                        {/*<div>*/}
                        {/*    activeCount {activeCount.toString()}*/}
                        {/*    activeValue {activeValue.toString()}*/}
                        {/*    activeOption {activeOption.min.toString()}*/}
                        {/*</div>*/}
                    {colorOption.availableColors.map((availableColor: IColorOption) => {
                                const {price, ...availableColorWithoutPrice} = availableColor;
                                // console.log(activeOption, activeWallConfiguration, setting.prop);
                            const isActive = isOptionActive("color", availableColor.value, colorOption.label);

                            return (
                                <>
                                    <Option
                                        key={availableColor.value}
                                        type={"color"}
                                        price={formatPrice(availableColor.price)}
                                        active={isActive}
                                        onSelectOption={(value: any) =>
                                            onSelectOption(
                                                setting.prop,
                                                `${availableColor.value}_attr`, // Append _attr to trigger attribute handling
                                                undefined, // individualValidation if any
                                                colorOption.meshNames,        // meshes (if applicable)
                                                [],        // groups (if applicable)
                                                "wall",    // type
                                                undefined, // count (if applicable)
                                                { type: "color", group: colorOption.label, value: availableColor.value, meshes: colorOption.meshNames[wallIndexMap[setting.prop]], meshGroup: setting?.groupNames?.[wallIndexMap[setting.prop]] } // additionalOptions object
                                            )
                                        }
                                        {...availableColorWithoutPrice}
                                    />
                                </>
                                )
                            }
                        )}
                    </div>
                </>
                )
            )
            }
        </>
    );
};

export default WallSelector;
