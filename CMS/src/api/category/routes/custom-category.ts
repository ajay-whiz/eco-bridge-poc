import { factories } from '@strapi/strapi';
export default {
  routes: [
    {
      method: 'GET',
      path: '/category-tree',
      handler: 'category.findTree',  // :point_left: we'll add this new controller method
      config: {
        auth: false,
      },
    },
  ],
};