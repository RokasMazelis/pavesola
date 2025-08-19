import React, { createContext, useContext } from 'react';
import './Option.scss';

// Define allowed types.
export type OptionType = 'text' | 'color' | 'image' | 'numeric';

// Define your explicit props.
export interface OptionProps {
  value: string;
  label: string;
  src?: string;
  type: string;
  price: string | number | null;
  active: boolean;
  onSelectOption: (value: string) => void;
  // Allow extra props if needed.
  [key: string]: any;
}

// Create a context for Option (if you need to provide defaults or shared functionality).
const OptionContext = createContext<Partial<OptionProps>>({});

export const Option: React.FC<OptionProps> = (props) => {
  // Destructure the props you want to explicitly control.
  let { value, label, src, type, price, active, onSelectOption, ...rest } = props;
  if(('othertype') in props){
    type = props.othertype;
  }
  // console.log('Option props:', props);

  // Only render if type is valid.
  if (!['text', 'color', 'image', 'numeric', 'wall'].includes(type)) return null;

  let classNames = `option ${type}-option`;
  if (active) {
    classNames += ' active';
  }
  // console.log(props);
  let showFromPrice=false;
  if (['pavilon', 'tende', 'gardena'].includes(props.value.toLowerCase())) {
    showFromPrice = true;
  }

  const renderContent = () => {
    switch (type) {
      case 'text':
        return (
            <>
              <span>{label}</span>
              {price ? (
                  <>
                    <span className="price">{showFromPrice && <span className="from-price">nuo</span>} {price} Є</span>
                  </>
              ) : null}
            </>
        );
      case 'image':
      case 'wall':
      case 'numeric':
        return <img src={src} alt={label} title={label} />;
      case 'color':
        return <div className={`hex-${value.replace('#', '')}`} title={label} />;
      default:
        return null;
    }
  };

  return (
      <OptionContext.Provider value={props}>
        <div
            role="button"
            className={classNames}
            onClick={() => onSelectOption(value)}
            {...rest}
        >
          {renderContent()}
        </div>
      </OptionContext.Provider>
  );
};

export default Option;
