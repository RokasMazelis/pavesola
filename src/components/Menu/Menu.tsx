import React from 'react';
import './Menu.css';
import {useAppContext} from "../App/App";

interface MenuProps {
  items: string[];
  selectedItem: number;
  onSelectItem: (index: number) => void;
}

const Menu: React.FC<MenuProps> = ({ items, selectedItem, onSelectItem }) => {
  const { furthestStepReached } = useAppContext();

  const isDev = process.env.NODE_ENV === 'development';

  const brandLogo = `${process.env.PUBLIC_URL}/logo_white.png`;

  return (
      <div className="menu-container">
        <a href="https://pergolaterasai.lt" className="logo">
          <img src={brandLogo} alt="Pavesola" />
        </a>

        <ul className="menu-nav">
          {items.map((item, i) => {
            const isAccessible = isDev || i <= furthestStepReached;
            const isSelected = selectedItem === i;

            return (
                <li
                    key={item}
                    className={`${isSelected ? 'selected' : ''} ${!isAccessible ? 'disabled' : ''}`}
                    onClick={() => isAccessible && onSelectItem(i)}
                    title={!isAccessible ? "Prašome naudotis ‘Kitas’ mygtuku" : ''}
                    style={{ cursor: isAccessible ? 'pointer' : 'not-allowed' }}
                >
                    <h2>{item}</h2>
                </li>

            );
          })}
        </ul>
      </div>
  );
};

export default Menu;
