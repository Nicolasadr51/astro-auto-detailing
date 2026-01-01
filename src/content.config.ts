/**
 * Configuration des Content Collections pour Astro 5
 * 
 * Ce fichier définit les collections de contenu du site.
 * Les collections permettent de gérer du contenu structuré (articles, services, etc.)
 * avec validation automatique des données et typage TypeScript.
 */

// Import des outils Astro pour définir les collections
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/**
 * Collection "blog" - Pour les articles de blog
 * 
 * Chaque article doit avoir un fichier .md ou .mdx dans src/content/blog/
 * avec les propriétés définies dans le schéma ci-dessous.
 */
const blog = defineCollection({
  // Le loader cherche tous les fichiers Markdown dans le dossier blog
  // Le pattern '[^_]*' exclut les fichiers commençant par underscore (brouillons)
  loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: './src/content/blog' }),
  
  // Schéma de validation des données (frontmatter) de chaque article
  schema: z.object({
    // Titre de l'article (obligatoire)
    title: z.string(),
    
    // Description courte pour le SEO (obligatoire)
    description: z.string(),
    
    // Date de publication (obligatoire, convertie automatiquement en Date)
    pubDate: z.coerce.date(),
    
    // Date de mise à jour (optionnel)
    updatedDate: z.coerce.date().optional(),
    
    // Image de couverture (optionnel)
    heroImage: z.string().optional(),
    
    // Catégorie de l'article (optionnel)
    category: z.string().optional(),
    
    // Tags pour le référencement (optionnel)
    tags: z.array(z.string()).optional(),
    
    // Auteur de l'article (optionnel)
    author: z.string().optional(),
    
    // Brouillon - si true, l'article n'est pas publié (optionnel, défaut: false)
    draft: z.boolean().optional().default(false),
  }),
});

/**
 * Collection "services" - Pour les fiches de services
 * 
 * Chaque service doit avoir un fichier .md dans src/content/services/
 * avec les propriétés définies dans le schéma ci-dessous.
 */
const services = defineCollection({
  // Le loader cherche tous les fichiers Markdown dans le dossier services
  loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: './src/content/services' }),
  
  // Schéma de validation des données de chaque service
  schema: z.object({
    // Nom du service (obligatoire)
    title: z.string(),
    
    // Description courte du service (obligatoire)
    description: z.string(),
    
    // Icône du service (optionnel, nom de l'icône ou chemin)
    icon: z.string().optional(),
    
    // Image principale du service (optionnel)
    image: z.string().optional(),
    
    // Prix indicatif (optionnel)
    price: z.string().optional(),
    
    // Durée estimée de la prestation (optionnel)
    duration: z.string().optional(),
    
    // Ordre d'affichage (optionnel, pour trier les services)
    order: z.number().optional(),
    
    // Service mis en avant sur la page d'accueil (optionnel)
    featured: z.boolean().optional().default(false),
  }),
});

/**
 * Export des collections
 * 
 * Toutes les collections doivent être exportées ici pour être
 * reconnues par Astro.
 */
export const collections = {
  blog,
  services,
};
