import { useIntl } from 'react-intl';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { SwSidebarWrap, SwSidebar,SwMenuItems,SwHeading1 } from '../style-component/sw-global.style';
import { useEffect, useState } from 'react';

const SidebarPage = () => {
  const [isAddressOpen, setAddressOpen] = useState(false);
  const [isGlobalOpen, setGlobalOpen] = useState(false);
  const location:any = useLocation();

   useEffect(() => {
    toggleAddress()
   }, [])
  const toggleAddress = () => {
    setAddressOpen(prev => !prev);
  }

  const toggleGlobal = () => {
    setGlobalOpen(prev => !prev);
  }
  return (
    <SwSidebarWrap>
      <SwSidebar>
        <SwHeading1 style={{marginBottom: "0"}}>SW Content Manager</SwHeading1>
        <SwMenuItems>
          <li className={isGlobalOpen ? "active" : ""}><Link to={'global-tag'} onClick={() => toggleGlobal()}>
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="18px" height="18px" fill="#8e8ea9"><path d="M16 2A11.013 11.013 0 0 0 5 13c0 9.413 10 16.521 10.426 16.819a1 1 0 0 0 1.148 0C17 29.52 27 22.413 27 13A11.01 11.01 0 0 0 16 2m0 7a4 4 0 1 1 0 8 4 4 0 0 1 0-8"></path></svg> 
              <span >Global</span> 
            </Link>
            <svg onClick={() => toggleGlobal()} className={isGlobalOpen ? "toggleIcon iconRotate" : "toggleIcon"} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="16px" height="16px" fill="#8e8ea9"><path d="m27.061 13.061-10 10a1.503 1.503 0 0 1-2.125 0l-10-10a1.503 1.503 0 1 1 2.125-2.125L16 19.875l8.939-8.94a1.502 1.502 0 1 1 2.125 2.125z"></path></svg>
            <ul className={isGlobalOpen ? "active" : ""}>             
              <li className={location.pathname === "/plugins/sw-content-manager/global-tag" ? "active" : ""}><Link to='global-tag'>Global Tag</Link></li>
              <li className={location.pathname === "/plugins/sw-content-manager/global-category" ? "active" : ""}><Link to='global-category'>Global Category</Link></li> 
            </ul>
          </li>    
        </SwMenuItems>
      </SwSidebar>
    </SwSidebarWrap>
  );
};

export { SidebarPage };
