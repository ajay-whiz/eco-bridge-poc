/**
 * category controller
//  */

// import { factories } from '@strapi/strapi'

// export default factories.createCoreController('api::category.category');
import { factories } from '@strapi/strapi';
export default factories.createCoreController('api::category.category', ({ strapi }) => ({
  async findTree(ctx) {
    const { page = 1, pageSize = 100 } = ctx.query;
    // Fetch all categories flat
    const allCategories = await strapi.db.query('api::category.category').findMany({
      populate: { category: true },
      limit: Number(pageSize),
      offset: (Number(page) - 1) * Number(pageSize),
    });
    // Deduplicate by documentId → keep published if exists
    const uniqueMap = new Map<string, any>();
    for (const cat of allCategories) {
      const existing = uniqueMap.get(cat.documentId);
      if (!existing) {
        uniqueMap.set(cat.documentId, cat);
      } else {
        if (cat.publishedAt && !existing.publishedAt) {
          uniqueMap.set(cat.documentId, cat);
        }
      }
    }
    const uniqueCategories = Array.from(uniqueMap.values());
    // Build recursive children (omit "category")
    const buildTree = (category: any): any => {
      const children = uniqueCategories.filter(
        (c: any) => c.category?.id === category.id
      );
      const { category: _parent, ...rest } = category; // <-- remove parent ref
      return {
        ...rest,
        story_categories: children.map(buildTree),
      };
    };
    // Roots = categories without a parent
    const roots = uniqueCategories.filter((c: any) => !c.category);
    const tree = roots.map(buildTree);
    return {
      data: tree,
      meta: {
        pagination: {
          page: Number(page),
          pageSize: Number(pageSize),
          pageCount: 1,
          total: tree.length,
        },
      },
    };
  },
}));