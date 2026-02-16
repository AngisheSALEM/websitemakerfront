/**
 * Templates de schémas Prisma pour les projets
 * Ces schémas seront stockés dans la base de données (champ databaseSchema)
 */

export const PRISMA_SCHEMA_TEMPLATES = {
  BLOG: {
    name: "Blog",
    description: "Schéma pour un blog avec articles, catégories et commentaires",
    models: [
      {
        name: "Post",
        displayName: "Article",
        icon: "ri-article-line",
        fields: [
          { name: "id", type: "String", isPrimary: true, default: "uuid()" },
          { name: "title", type: "String", required: true, label: "Titre" },
          { name: "slug", type: "String", required: true, unique: true, label: "URL" },
          { name: "content", type: "Text", required: true, label: "Contenu" },
          { name: "published", type: "Boolean", default: false, label: "Publié" },
          { name: "createdAt", type: "DateTime", default: "now()" }
        ]
      },
      {
        name: "Category",
        displayName: "Catégorie",
        icon: "ri-folder-line",
        fields: [
          { name: "id", type: "String", isPrimary: true, default: "uuid()" },
          { name: "name", type: "String", required: true, label: "Nom" },
          { name: "slug", type: "String", required: true, unique: true, label: "URL" },
          { name: "createdAt", type: "DateTime", default: "now()" }
        ]
      },
      {
        name: "Comment",
        displayName: "Commentaire",
        icon: "ri-chat-3-line",
        fields: [
          { name: "id", type: "String", isPrimary: true, default: "uuid()" },
          { name: "content", type: "Text", required: true, label: "Contenu" },
          { name: "authorName", type: "String", required: true, label: "Auteur" },
          { name: "authorEmail", type: "String", required: true, label: "Email" },
          { name: "approved", type: "Boolean", default: false, label: "Approuvé" },
          { name: "createdAt", type: "DateTime", default: "now()" },
          { name: "post", relation: "Post", relationField: "postId" }
        ]
      }
    ]
  },

  PORTFOLIO: {
    name: "Portfolio",
    description: "Schéma pour un portfolio",
    models: [
      {
        name: "PortfolioProject",
        displayName: "Projet",
        icon: "ri-briefcase-line",
        fields: [
          { name: "id", type: "String", isPrimary: true, default: "uuid()" },
          { name: "title", type: "String", required: true, label: "Titre" },
          { name: "slug", type: "String", required: true, unique: true, label: "URL" },
          { name: "description", type: "Text", required: true, label: "Description" },
          { name: "createdAt", type: "DateTime", default: "now()" }
        ]
      }
    ]
  },

  ECOMMERCE: {
    name: "E-commerce",
    description: "Schéma pour un site e-commerce",
    models: [
      {
        name: "Product",
        displayName: "Produit",
        icon: "ri-shopping-bag-line",
        fields: [
          { name: "id", type: "String", isPrimary: true, default: "uuid()" },
          { name: "name", type: "String", required: true, label: "Nom" },
          { name: "slug", type: "String", required: true, unique: true, label: "URL" },
          { name: "description", type: "Text", required: true, label: "Description" },
          { name: "price", type: "Float", required: true, label: "Prix" },
          { name: "stock", type: "Int", default: 0, label: "Stock" },
          { name: "createdAt", type: "DateTime", default: "now()" }
        ]
      }
    ]
  },

  LANDING: {
    name: "Landing Page",
    description: "Schéma pour une page de destination",
    models: [
      {
        name: "Lead",
        displayName: "Lead",
        icon: "ri-user-star-line",
        fields: [
          { name: "id", type: "String", isPrimary: true, default: "uuid()" },
          { name: "name", type: "String", required: true, label: "Nom" },
          { name: "email", type: "String", required: true, label: "Email" },
          { name: "phone", type: "String", required: false, label: "Téléphone" },
          { name: "message", type: "Text", required: false, label: "Message" },
          { name: "status", type: "String", default: "NEW", label: "Statut" },
          { name: "createdAt", type: "DateTime", default: "now()" }
        ]
      }
    ]
  },

  BLANK: {
    name: "Vide",
    description: "Projet sans schéma prédéfini",
    models: []
  }
};

export default PRISMA_SCHEMA_TEMPLATES;