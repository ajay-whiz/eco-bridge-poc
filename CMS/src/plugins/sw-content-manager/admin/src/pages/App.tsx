import { Page } from '@strapi/strapi/admin';
import { Routes, Route } from 'react-router-dom';
import { SidebarPage } from './SidebarPage';
import { MainDiv } from '../style-component/sw-global.style';
import GlobalTagFormPage from './GlobalTagPage';
import GlobalCategoryPage from './GlobalCategoryPage';

const App = () => {
  return (
    <MainDiv>
    <SidebarPage></SidebarPage><Routes>
      <Route path="/global-tag" element={<GlobalTagFormPage />} /> 
      <Route path="/global-category" element={<GlobalCategoryPage />} /> 
      <Route path="*" element={<Page.Error />} />
    </Routes>
    </MainDiv>
  );
};

export { App };
