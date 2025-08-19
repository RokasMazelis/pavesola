import React, {createContext, ReactNode, useContext, useEffect, useMemo, useState} from 'react';
import {initialConfig, models} from '../../data';
import './App.css';
import Menu from '../Menu';
import Footer from '../Footer/Footer';
import Settings from '../Settings';
import Summary from '../Summary/Summary';
import Preview from '../Preview';
import {SceneProvider, useScene} from "../Carousel/3DSceneContext";
import {Mesh} from "three";
import {Setting} from "../Settings/Settings";
import {ModelSettings, StoredModel} from "../../types";

// --------------------------------------
// Type Definitions
// --------------------------------------
export interface Config {
  model?: string;
  model_type?: string;
  width?: any;
  length?: any;
  height?: any;
  walls?: {
    east_wall?: IWallSpecification,
    west_wall?: IWallSpecification,
    south_wall?: IWallSpecification,
    north_wall?: IWallSpecification,
    roof?: IWallSpecification,
  },
  stogo_color?: any;
  konstrukcijos_color?: any;
  lighting?: any,
  ir_heaters?: any,
  car_charging?: any,
  solar_panel?: any
  // add any additional properties as needed
}
export interface IWallSpecification {
  value: string;
  additionalOptions: {optionGroup: string; optionValue: string;}[];
  colors: {name: string; value: string}[];
}
export interface IIndividualRequestRanges{
  min: number;
  max: number;
}
export type ThreeDState = {
  colors: {
    meshes: Record<string, string[]>; // { colorHex: meshNames[] }
    groups: Record<string, string[]>; // { colorHex: groupNames[] }
  };
  disabled: {
    meshes: string[];
    groups: string[];
  };
  enabled: {
    meshes: string[];
    groups: string[];
  };
};
interface InquiryItem {
  prop: string;
  values: any[];
  range: {
    min: number;
    max: number;
  };
}

// interface Setting {
//   label: string;
//   type: string;
//   prop?: string;
//   options?: any[];
//   disclaimer_1?: string;
//   disclaimer_2?: string;
//   constructionColors?: string;
//   groupNames?: string[];
//   meshNames?: string[];
// }

interface Step {
  name: string;
  settings?: Setting[];
}

interface AppContextType {
  currentStep: number;
  config: Config;
  individualInquiry: boolean;
  individualInquiryItems: InquiryItem[];
  selectedModel: ModelSettings | undefined;
  selectedModelBroad: Record<string, StoredModel>;
  steps: Step[];
  totalPrice: number;
  furthestStepReached: number;
  goToStep: (step: number) => void;
  goToPrevStep: () => null;
  goToNextStep: () => null;
  handleChangeModel: (model: string) => void;
  verifyIfIndividualInquiry: (prop: string, value: any, individualRequestRanges: { min: number; max: number }) => void;
  handleChangeColor: (value: string, meshes: string[], groups: string[]) => void;
  handleOnSelectOption: (
      prop: string,
      value: any,
      individualRequestRanges?: { min: number; max: number },
      meshes?: string[],
      groups?: string[]
  ) => void;
  generateDefaultColorOptions: (options: any[]) => Setting[];
  threeDState: ThreeDState;
  setThreeDState:  React.Dispatch<React.SetStateAction<ThreeDState>>;
  updateColors: (type: 'meshes' | 'groups', color: string, names: string[]) => void;
  toggleVisibility: (section: 'enabled' | 'disabled', type: 'meshes' | 'groups', names: string[]) => void;
}

// --------------------------------------
// App Context & Hook
// --------------------------------------
const AppContext = createContext<AppContextType | undefined>(undefined);

export const useAppContext = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useAppContext must be used within an AppProvider");
  }
  return context;
};

// --------------------------------------
// App Provider Component
// --------------------------------------
interface AppProviderProps {
  children: ReactNode;
}
export function getModelTypes(selectedModelBroad: Record<string, StoredModel>) {
  return Object.values(selectedModelBroad).map(({ settings, ...rest }) => rest);
}
const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const initialKey = window.location.pathname.split("/").pop();
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [config, setConfig] = useState<Config | null>(initialConfig?.[initialKey || ''] ?? null);
  const [individualInquiry, setIndividualInquiry] = useState<boolean>(false);
  const [individualInquiryItems, setIndividualInquiryItems] = useState<InquiryItem[]>([]);
  const [furthestStepReached, setFurthestStepReached] = useState<number>(0);
  const [threeDState, setThreeDState] = useState<ThreeDState>({
    colors: { meshes: {}, groups: {} },
    disabled: { meshes: [], groups: [] },
    enabled: { meshes: [], groups: [] },
  });

  const { scene } = useScene();

  const updateColors = (type: 'meshes' | 'groups', color: string, names: string[]) => {
    setThreeDState(prev => {
      const updatedColors = { ...prev.colors[type] };

      // Remove names from all color entries
      Object.keys(updatedColors).forEach(existingColor => {
        updatedColors[existingColor] = updatedColors[existingColor].filter(name => !names.includes(name));
      });

      // Add to new color entry
      updatedColors[color] = [...(updatedColors[color] || []), ...names];

      return {
        ...prev,
        colors: {
          ...prev.colors,
          [type]: updatedColors
        }
      };
    });
  };

  const toggleVisibility = (
      section: 'enabled' | 'disabled',
      type: 'meshes' | 'groups',
      names: string[]
  ) => {
    setThreeDState(prev => {
      const oppositeSection = section === 'enabled' ? 'disabled' : 'enabled';

      // Create a Set for deduplication
      const newItems = [...new Set([...prev[section][type], ...names])];

      const x= {
        ...prev,
        [section]: {
          ...prev[section],
          [type]: newItems
        },
        [oppositeSection]: {
          ...prev[oppositeSection],
          [type]: prev[oppositeSection][type].filter(name => !names.includes(name))
        }
      };
      console.log(x);
      return x;
    });
  };
  // Compute the selected model from the current config.
  const selectedModel = useMemo(() => {
    const model = config?.model
    const model_type = config?.model_type
    if(!model || !model_type){
      return;
    }
    console.log(model, model_type)
    return models[model][model_type].settings;
  }, [config]);

  const selectedModelBroad = useMemo(() => {
    const model = config?.model
    if(!model){
      throw new Error("No model selected");
    }
    return models[model];
    // return models.find(model => model?.key === config?.model);
  }, [config]);
  // Add this in your utility section (or create a new file)
  const getWallGroupIndex = (prop: string): number => {
    switch(prop) {
      case 'north_wall': return 0;
      case 'east_wall': return 1;
      case 'south_wall': return 2;
      case 'west_wall': return 3;
      case 'roof': return 4;
      default: return -1;
    }
  };

  // Function to generate color options from an array of option objects.
  const generateDefaultColorOptions = (options: any[]): Setting[] => {
    const array: Setting[] = [];
    options.forEach((option: any) => {
      array.push({
        label: `Pasirinkite ${option.label} spalvą`,
        type: "color",
        prop: `${option.label}_color`,
        options: option.availableColors ?? [],
        groupNames: option.groupNames ?? [],
        meshNames: option.meshNames ?? [],
      });
    });
    return array;
  };

  const roofPanelCarportStep: ConcatArray<Setting> =         [
    {
      label: "Papildoma lubų plokštė",
      type: "wall",
      prop: "roof",
      options: selectedModel?.roofOptions ?? [],
      disclaimer_1: "Papildoma lubų plokštė paslepia aliuminio stogą ir suteikia elegantišką išvaizdą.",
      disclaimer_2: "Lubų plokštė gali būti medžiaginė arba struktūruota aliuminio, taip sukuriant tarsi medinių lentučių įvaizdį. Daugiau apie lubų plokštes kviečiame pasiteirauti telefonu."
    }
  ];


  const wallPositions = [
    { label: "Pirmos sienos konfiguracija", prop: "north_wall" },
    { label: "Antros sienos konfiguracija", prop: "east_wall" },
    { label: "Trečios sienos konfiguracija", prop: "south_wall" },
    { label: "Ketvirtos sienos konfiguracija", prop: "west_wall" },
  ];

// This ensures only wall sides with real groupNames get UI blocks
  const wallStep: Setting[] = wallPositions
      .filter(({ prop }) => {
        const wallIndex = getWallGroupIndex(prop);
        return selectedModel?.wallOptions?.some(option => {
          const group = option.groupNames?.[wallIndex];
          return group && group !== "disabled";
        });
      })
      .map(({ prop, label }) => ({
        label,
        type: "wall",
        prop,
        options: selectedModel?.wallOptions ?? [],
        disclaimer_1:
            "Beveik visų modelių stoginės gali būti su sienomis. Pasirinkite norimą sienos tipą.",
        disclaimer_2:
            "Langinės ir stiklų sistemos reikalauja tikslių matmenų, tad jų tikslią kainą galime pasakyti tik atvykę į lokaciją ir atlikę matavimus. Visgi šis konfiguratorius leidžia preliminariai įvertinti konstrukcijos išvaizdą.",
      }));


  // Build steps based on the selected model.
  const steps = useMemo<any[]>(() => {
    return [
      {
        name: "Pagrindas",
        settings: [
          {
            label: "",
            type: "text",
            prop: "model_type",
            options: getModelTypes(selectedModelBroad) ?? [],
            disclaimer_1:
                "Mūsų siūlomos aliuminio pergolos - tai ne tik stilingas, bet ir funkcionalus pasirinkimas, pritaikytas Lietuvos klimatui.",
            disclaimer_2:
                "Konfiguratorius leidžia pasirinkti norimą modelį, spalvą ir standartinį dydį. Tačiau jei norite didesnės ar netradiciinės pergolos, susisiekite su mumis. Esame statę net 360 m2 dydžio pergolą!",
          },
        ]
      },
      {
        name: "Matmenys",
        settings: [
          {
            label: "Pasirinkite stoginės plotį",
            type: "interval",
            prop: "width",
            options: selectedModel?.width ?? []
          },
          {
            label: "Pasirinkite stoginės ilgį",
            type: "interval",
            prop: "length",
            options: selectedModel?.length ?? []
          },
          {
            label: "Aukštis",
            type: "notice",
            prop: "height",
            options: selectedModel?.height ?? []
          }
        ]
      },
      {
        name: "Konstrukcija",
        settings: generateDefaultColorOptions(selectedModel?.defaultColorOptions ?? []).concat(wallStep as Setting[]).concat(roofPanelCarportStep as Setting[])
      },
      {
        name: "Priedai",
        settings: [
          {
            label: "Apšvietimas",
            type: "numeric",
            prop: "lighting",
            options: selectedModel?.lighting ?? []
          },
          // {
          //   label: "Stogo valdymas",
          //   type: "numeric",
          //   prop: "roof_control",
          //   othertype: "text",
          //   options: selectedModel?.lighting ?? []
          // },
          {
            label: "Infraraudonųjų spindulių šildytuvai",
            type: "text",
            prop: "ir_heaters",
            // othertype: "text",
            options: selectedModel?.ir_lighting ?? []
          },
          {
            label: "Automobilio krovimo stotelė",
            type: "numeric",
            prop: "car_charging",
            options: selectedModel?.car_charging ?? []
          },
          {
            label: "Saulės kolektoriai",
            type: "text",
            othertype: "text",
            prop: "solar_panel",
            options: selectedModel?.solar_panel ?? []
          },

        ]
      },
      {
        name: "Suvestinė"
      }
    ];
  }, [selectedModel]);

  // Calculate total price based on current configuration and selected model.
  // const totalPrice = useMemo<number>(() => {
  //   const basePrice = selectedModel?.types?.find((type: any) => type.value === config?.model_type)?.price ?? 0;
  //   // const colorPrice = selectedModel?.colors?.find((color: any) => color.value === config?.color)?.price ?? 0;
  //   // const interiorColorPrice = selectedModel?.interiorColors?.find((interiorColor: any) => interiorColor.value === config?.interior_color)?.price ?? 0;
  //   // const interiorLayoutPrice = selectedModel?.interiorLayouts?.find((interiorLayout: any) => interiorLayout.value === config?.interior_layout)?.price ?? 0;
  //   // return basePrice + colorPrice + interiorColorPrice + interiorLayoutPrice;
  // }, [selectedModel, config]);

  const goToStep = (step: number) => {
    if (process.env.NODE_ENV === 'development' || step <= furthestStepReached) {
      setCurrentStep(step);
    }
  };


  const goToPrevStep = () => {
    setCurrentStep(prev => (prev > 0 ? prev - 1 : prev));
    return null;
  };

  const goToNextStep = () => {
    setCurrentStep(prev => {
      const nextStep = Math.min(prev + 1, steps.length - 1);
      setFurthestStepReached(f => Math.max(f, nextStep));
      return nextStep;
    });
    return null;
  };


  // Change model function.
  const handleChangeModel = (model: string) => {
    setConfig(initialConfig[model]);
  };

  // Verify if an inquiry is individual.
  const verifyIfIndividualInquiry = (prop: string, value: any, individualRequestRanges: { min: number; max: number }, updateIndividualInquiry: boolean = true) => {
    const { min, max } = individualRequestRanges;
    let updatedInquiryItems = [...individualInquiryItems];
    if (value > max || value < min) {
      const existingIndex = updatedInquiryItems.findIndex(item => item.prop === prop);
      if (existingIndex !== -1) {
        if (!updatedInquiryItems[existingIndex].values.includes(value)) {
          updatedInquiryItems[existingIndex].values.push(value);
        }
      } else {
        updatedInquiryItems.push({ prop, values: [value], range: individualRequestRanges });
      }
    } else {
      updatedInquiryItems = updatedInquiryItems.filter(item => item.prop !== prop);
    }
    if(updatedInquiryItems) {
      setIndividualInquiryItems(updatedInquiryItems);
      setIndividualInquiry(updatedInquiryItems.length !== 0);
    }
  };

  // Change color function using the Three.js scene.
  const handleChangeColor = (value: string, meshes: string[], groups: string[], meshGroup?:string) => {
    console.log( scene, meshes, groups);
    updateColors('meshes', value, meshes);
    updateColors('groups', value, groups);
    if (scene) {
      scene.traverse((child) => {
        if (groups.length) {
          if (groups.includes(child.name)) {
            // console.log(child);
            child.children.forEach((meshPart: any) => {
              if (meshPart?.material?.name !== "_0130_Ga") {
                meshPart.material.color.set(value);
              }
            });
          }
        } else if (child instanceof Mesh && meshes.length) {
          if (meshes.includes(child.name)) {
            if (child.material) {
              let exclude = undefined;
              selectedModel?.defaultColorOptions.forEach((colorOption) => {
                if(colorOption.meshNames.includes(child.name)){
                  exclude = true;
                  return;
                }
              });
              if(!exclude){
                child.material = child.material.clone();
              }
              child.material.color.set(value);
            }
          }
        }
      });
    }
  };


  const getWallGroupName = (wallOptionValue: string, prop: string, wallOptions: any[]): string | undefined => {
    const option = wallOptions.find(opt => opt.value === wallOptionValue);
    const index = getWallGroupIndex(prop);
    return option?.groupNames?.[index];
  };

  // Handle selection of an option.
  const handleOnSelectOption = (
      prop: string,
      value: any,
      individualRequestRanges?: IIndividualRequestRanges,
      meshes: string[] = [],
      groups: string[] = [],
      type?: string,
      count?: number,
      additionalOptions?: { type: string; group: string; value: string }
  ) => {
    if (prop === "model") {
      handleChangeModel(value);
    } else if(type==="numeric"){
      setConfig(prev => {
        // @ts-ignore
        const prevConfig = prev?.[prop];
        if (prevConfig && typeof prevConfig === "object" && "value" in prevConfig) {
          if (prevConfig.value === value) {
            // If same option clicked and count is unchanged, remove from config
            if (prevConfig.count === count) {
              const newConfig = { ...prev };
              // @ts-ignore
              delete newConfig[prop]; // Remove the selection
              return newConfig;
            }
            // Otherwise, update count if provided
            if (count !== undefined) {
              return {
                ...prev,
                [prop]: { ...prevConfig, count }
              };
            }
            return prev; // No change if count is not provided.
          } else {
            // Different option selected: update value and reset count to provided count or 1.
            return {
              ...(prev || {}),
              [prop]: { value, count: count !== undefined ? count : 1 }
            };
          }
        } else {
          // No previous config or it's not in object form.
          return {
            ...(prev || {}),
            [prop]: { value, count: count !== undefined ? count : 1 }
          };
        }
      });
    }
    else if(type ==="wall"){
      handleWallSelection(
          prop,
          value,
          // @ts-ignore
          additionalOptions,
          prev => prev?.walls || {}
      );
    }
    else{
      if (prop.includes("_color")){
        handleChangeColor(value, meshes, groups);
      }
      if ((prop === "width" || prop === "length") && individualRequestRanges) {
        verifyIfIndividualInquiry(prop, value, individualRequestRanges);
      }
      setConfig(prev => ({ ...(prev || {}), [prop]: value }));
    }
  };


  const handleWallSelection = (
      prop: string,
      value: string,
      additionalOptions: { type: string; group: string; value: string },
      getPrevWalls: (prev: any) => Record<string, any>
  ) => {

    setConfig(prev => {
      const prevWalls = getPrevWalls(prev);
      const isBaseType = !value.includes('_attr');

      // Handle base wall type selection
      if (isBaseType) {
        return handleBaseWallType(prev, prevWalls, prop, value);
      }

      // Handle wall attributes (colors and options)
      return handleWallAttributes(prev, prevWalls, prop, additionalOptions);
    });
  };

  const handleBaseWallType = (prev: any, prevWalls: any, prop: string, value: string) => {
    const currentSpec = prevWalls[prop];
    const wallOptions = selectedModel?.wallOptions ?? [];

    // Get all existing groups for this wall position
    const allGroups = wallOptions
        .map(opt => getWallGroupName(opt.value, prop, wallOptions))
        .filter(Boolean) as string[];

    // Get previous and new group names
    const prevGroupName = currentSpec?.value
        ? getWallGroupName(currentSpec.value, prop, wallOptions)
        : null;
    const newGroupName = getWallGroupName(value, prop, wallOptions);

    // Always disable all groups for this wall position first
    toggleVisibility('disabled', 'groups', allGroups);
    console.log({prev, prevWalls, prop, value, newGroupName, allGroups, currentSpec, wallOptions});

    if (currentSpec?.value === value) {
      // Deselecting current wall
      const newWalls = { ...prevWalls };
      delete newWalls[prop];
      return { ...prev, walls: newWalls };
    }

    // Enable new group if valid
    if (newGroupName) {
      toggleVisibility('enabled', 'groups', [newGroupName]);
    }

    return {
      ...prev,
      walls: {
        ...prevWalls,
        [prop]: { value, additionalOptions: [], colors: [] }
      }
    };
  };
  const handleWallAttributes = (prev: any, prevWalls: any, prop: string, options?: any) => {
    const wallSpec = prevWalls[prop] || { value: '', additionalOptions: [], colors: [] };

    if (!options) return prev;

    // Handle color selection
    if (options.type === 'color') {
      return handleColorAttribute(prev, prevWalls, prop, wallSpec, options);
    }

    // Handle option selection
    if (options.type === 'option') {
      return handleOptionAttribute(prev, prevWalls, prop, wallSpec, options);
    }

    return prev;
  };
  const handleColorAttribute = (prev: any, prevWalls: any, prop: string, wallSpec: any, options: any) => {
    const newColors = [
      ...wallSpec.colors.filter((c: any) => c.name !== options.group),
      { name: options.group, value: options.value }
    ];
    console.log({prev, prevWalls, prop, wallSpec, options});

    handleChangeColor(options.value, options.meshes, [], options.meshGroup);

    return updateWallSpec(prev, prevWalls, prop, {
      ...wallSpec,
      colors: newColors
    });
  };
//   const handleColorAttribute = (prev: any, prevWalls: any, prop: string, wallSpec: any, options: any) => {
//     const existingColorIndex = wallSpec.colors.findIndex(
//         (c: any) => c.name === options.group
//     );
//     console.log({prev, prevWalls, prop, wallSpec, options, existingColorIndex});
//
//     // Toggle existing color
// //     if (existingColorIndex > -1) {
// //       const isSameColor = wallSpec.colors[existingColorIndex].value === options.value;
// //
// //       const newColors = isSameColor
// //           ? wallSpec.colors.filter((c: any) => c.name !== options.group)
// //           : [
// //             ...wallSpec.colors.filter((c: any) => c.name !== options.group),
// //             { name: options.group, value: options.value }
// //           ];
// //       const updated = updateWallSpec(prev, prevWalls, prop, {
// //         ...wallSpec,
// //         colors: newColors
// //       });
// //             console.log(options);
// //       handleChangeColor(options.value, options.meshes, []);
// //
// // // 🔥 This line applies color change to 3D
// //       return updated;
// //     }
//     // handleChangeColor(options.value, options.meshes, []);
//     // Add new color
//     handleChangeColor(options.value, options.meshes, []);
//
//     return updateWallSpec(prev, prevWalls, prop, {
//       ...wallSpec,
//       colors: [...wallSpec.colors, { name: options.group, value: options.value }]
//     });
//   };

  const handleOptionAttribute = (
      prev: any,
      prevWalls: any,
      prop: string,
      wallSpec: any,
      options: any
  ) => {
    // Check if this exact option already exists
    const existingOptionIndex = wallSpec.additionalOptions.findIndex(
        (o: any) =>
            o.optionGroup === options.group &&
            o.optionValue === options.value
    );

    let newOptions;

    if (existingOptionIndex > -1) {
      // Remove if clicking the same option (toggle off)
      newOptions = wallSpec.additionalOptions.filter(
          (o: any, index: number) => index !== existingOptionIndex
      );
    } else {
      // Replace any existing option in the same group with the new one
      newOptions = [
        ...wallSpec.additionalOptions.filter(
            (o: any) => o.optionGroup !== options.group
        ),
        { optionGroup: options.group, optionValue: options.value }
      ];
    }

    return updateWallSpec(prev, prevWalls, prop, {
      ...wallSpec,
      additionalOptions: newOptions
    });
  };

  const updateWallSpec = (prev: any, prevWalls: any, prop: string, newSpec: any) => ({
    ...prev,
    walls: {
      ...prevWalls,
      [prop]: newSpec
    }
  });


  const contextValue: AppContextType = {
    currentStep,
    // @ts-ignore
    config,
    individualInquiry,
    individualInquiryItems,
    selectedModel,
    selectedModelBroad,
    steps,
    furthestStepReached,
    goToStep,
    goToPrevStep,
    goToNextStep,
    handleChangeModel,
    verifyIfIndividualInquiry,
    handleChangeColor,
    handleOnSelectOption,
    generateDefaultColorOptions,
    threeDState,
    setThreeDState,
    updateColors,
    toggleVisibility
  };

  const disableAllWalls = () => {
    const wallOptions = selectedModel?.wallOptions ?? [];

    const allGroups = wallOptions.flatMap(opt => {
      const directionalGroups = [
        getWallGroupName(opt.value, 'north_wall', wallOptions),
        getWallGroupName(opt.value, 'west_wall', wallOptions),
        getWallGroupName(opt.value, 'south_wall', wallOptions),
        getWallGroupName(opt.value, 'east_wall', wallOptions),
      ];

      const alwaysDisabledGroups = opt.alwaysDisabled ?? [];

      return [...directionalGroups, ...alwaysDisabledGroups];
    }).filter(Boolean) as string[];

    const uniqueGroups = Array.from(new Set(allGroups)); // dedupe
    toggleVisibility('disabled', 'groups', uniqueGroups);
  };

  useEffect(()=>{
    disableAllWalls();
  }, [selectedModel])

  useEffect(() => {
    // Clean up 3D state when walls are removed from config
    const currentWallGroups = Object.entries(config?.walls ?? {})
        .map(([prop, spec]) =>
            spec?.value ? getWallGroupName(spec.value, prop as any, selectedModel?.wallOptions ?? []) : null
        )
        .filter(Boolean) as string[];

    // Get all possible groups
    const allGroups = (selectedModel?.wallOptions ?? [])
        .flatMap(opt => [
          getWallGroupName(opt.value, 'north_wall', selectedModel?.wallOptions ?? []),
          getWallGroupName(opt.value, 'west_wall', selectedModel?.wallOptions ?? []),
          getWallGroupName(opt.value, 'south_wall', selectedModel?.wallOptions ?? []),
          getWallGroupName(opt.value, 'east_wall', selectedModel?.wallOptions ?? [])
        ])
        .filter(Boolean) as string[];

    // Disable groups not in current config
    const groupsToDisable = allGroups.filter(g => !currentWallGroups.includes(g));
    toggleVisibility('disabled', 'groups', groupsToDisable);
  }, [config?.walls]);


  return <AppContext.Provider value={contextValue}>{children}</AppContext.Provider>;
};

// --------------------------------------
// App Component
// --------------------------------------
const App: React.FC = () => {
  const {
    currentStep,
    config,
    steps,
    selectedModel,
    selectedModelBroad,
    totalPrice,
    goToStep,
    goToPrevStep,
    goToNextStep,
    handleChangeModel,
    handleOnSelectOption,
    individualInquiry
  } = useAppContext();
  const [contactInquiry, setContactInquiry] = useState<string>("");
  const [productUrl, setProductUrl] = useState<string>("");
  const handleContactClick = () => {
    window.location.href = `mailto:info@yourcompany.com?subject=Užklausa dėl produkto&body=${encodeURIComponent(contactInquiry)}`;
  };

  const handleReserveClick = () => {
    if (productUrl) {
      window.open(productUrl, '_blank', 'noopener,noreferrer');
    } else {
      alert("Produktas dar neturi nuorodos. Patikrinkite konfigūraciją.");
    }
  };

  const isFirstStep = currentStep === 0;
  const isLastStep = currentStep === steps.length - 1;

  return (
      <div className="app">
        <Menu
            items={steps.map(step => step.name)}
            selectedItem={currentStep}
            onSelectItem={goToStep}
        />
        <main className="app-content">
          <Preview
              config={config}
              selectedModel={selectedModel}
              types={getModelTypes(selectedModelBroad)}
          />
          {/*)}*/}
          {isLastStep ? (
              <Summary selectedModel={selectedModel} individualInquiry={individualInquiry} config={config}                   types={getModelTypes(selectedModelBroad)} totalPrice={totalPrice} setContactInquiry={setContactInquiry} setProductUrl={setProductUrl} />
          ) : (
              <Settings config={config} settings={steps[currentStep].settings!} onSelectOption={handleOnSelectOption} />
          )}
        </main>
        <Footer
            totalPrice={totalPrice}
            disablePrev={isFirstStep}
            disableNext={isLastStep}
            individualInquiry={individualInquiry}
            onClickPrev={goToPrevStep}
            onClickNext={goToNextStep}
            // @ts-ignore
            onClickContact={handleContactClick}//should grab product url text and open an email with that text
            // @ts-ignore
            onClickReserve={handleReserveClick}//should grab productUrl and open in new page that url (dont overwrite existing one thx)
        />
      </div>
  );
};

// --------------------------------------
// Final Export: Wrap in SceneProvider and AppProvider
// --------------------------------------
const AppWithProviders: React.FC = () => (
    <SceneProvider>
      <AppProvider>
        <App />
      </AppProvider>
    </SceneProvider>
);

export default AppWithProviders;