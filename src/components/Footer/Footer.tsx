import React from 'react';
import PropTypes from 'prop-types';
import { formatPrice } from '../../utils';
// Styles
import './Footer.css';
// Icons
import { MdNavigateBefore, MdNavigateNext } from 'react-icons/md';


/*
 * TODO
 *
 * Requirements:
 * - use React hooks if needed
 * - use performance optimization if needed
 *
 */
const Footer = ({
  totalPrice = 0,
  disablePrev = true,
  disableNext = true,
    individualInquiry = false,
  onClickPrev = () => null,
  onClickNext = () => null,
          onClickReserve = () => null,
                  onClickContact = () => null
}) => (
  <div className="footer">
      {/*{console.log(individualInquiry)}*/}
    <div>
      <button
        onClick={onClickPrev}
        disabled={disablePrev}
      >
        <MdNavigateBefore />
        <span>Atgal</span>
      </button>
    </div>
      {/*<div>*/}
      {/*    <span>{!individualInquiry && formatPrice(totalPrice, '-')}</span>*/}
      {/*    <span>{individualInquiry && "Individuali užklausa"}</span>*/}
      {/*</div>*/}
      {!disableNext &&(
    <div>
      <button
        onClick={onClickNext}
        disabled={disableNext}
      >
        <span>Kitas</span>
        <MdNavigateNext />
      </button>
    </div>
      )}
      {!individualInquiry && disableNext &&(
          <div>
              <button
                  onClick={onClickReserve}
                  disabled={!disableNext}
              >
                  <span>Rezervuoti</span>
              </button>
          </div>
      )}
      {individualInquiry && disableNext &&(
          <div>
              <button
                  onClick={onClickContact}
                  disabled={!disableNext}
              >
                  <span>Individuali užklausa</span>
              </button>
          </div>
      )}
  </div>
);

Footer.propTypes = {
  totalPrice: PropTypes.number,
  disablePrev: PropTypes.bool,
  disableNext: PropTypes.bool,
    individualInquiry: PropTypes.bool,
  onClickPrev: PropTypes.func,
    onClickNext: PropTypes.func,
    onClickReserve: PropTypes.func,
    onClickContact: PropTypes.func
};

export default Footer;
