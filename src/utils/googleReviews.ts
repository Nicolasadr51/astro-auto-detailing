import { GOOGLE_CONFIG } from '../config/google';
import * as fs from 'fs';
import * as path from 'path';

export interface GoogleReview {
  author_name: string;
  rating: number;
  relative_time_description: string;
  text: string;
  profile_photo_url?: string;
  time: number;
}

export interface PlaceDetails {
  name: string;
  rating: number;
  user_ratings_total: number;
  reviews: GoogleReview[];
}

export interface CachedReviews {
  reviews: GoogleReview[];
  averageRating: number;
  totalReviews: number;
  cachedAt: number;
}

// Durée du cache en millisecondes (14 jours = 2 semaines)
const CACHE_DURATION = 14 * 24 * 60 * 60 * 1000;
const CACHE_FILE = 'src/data/reviews-cache.json';

/**
 * Récupère les avis depuis le cache s'il est valide
 */
function getCachedReviews(): CachedReviews | null {
  try {
    const cachePath = path.resolve(CACHE_FILE);
    if (fs.existsSync(cachePath)) {
      const data = JSON.parse(fs.readFileSync(cachePath, 'utf-8'));
      const now = Date.now();
      
      // Vérifier si le cache est encore valide
      if (data.cachedAt && (now - data.cachedAt) < CACHE_DURATION) {
        console.log('✓ Utilisation du cache des avis Google (valide encore', 
          Math.round((CACHE_DURATION - (now - data.cachedAt)) / (24 * 60 * 60 * 1000)), 'jours)');
        return data;
      }
      console.log('⚠️ Cache expiré, récupération des nouveaux avis...');
    }
  } catch (error) {
    console.log('ℹ️ Pas de cache trouvé');
  }
  return null;
}

/**
 * Sauvegarde les avis dans le cache
 */
function saveToCache(data: Omit<CachedReviews, 'cachedAt'>): void {
  try {
    const cacheData: CachedReviews = {
      ...data,
      cachedAt: Date.now()
    };
    
    // Créer le dossier data s'il n'existe pas
    const dir = path.dirname(CACHE_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    
    fs.writeFileSync(CACHE_FILE, JSON.stringify(cacheData, null, 2));
    console.log('✓ Avis Google sauvegardés en cache pour 7 jours');
  } catch (error) {
    console.error('Erreur lors de la sauvegarde du cache:', error);
  }
}

/**
 * Récupère les avis Google via l'API Places avec cache
 */
export async function fetchGoogleReviews(): Promise<{
  reviews: GoogleReview[];
  averageRating: number;
  totalReviews: number;
}> {
  // 1. Essayer le cache en premier
  const cached = getCachedReviews();
  if (cached) {
    return {
      reviews: cached.reviews,
      averageRating: cached.averageRating,
      totalReviews: cached.totalReviews
    };
  }

  const { apiKey, placeId, minRating, maxReviews } = GOOGLE_CONFIG;
  
  // 2. Vérification de la configuration
  if (apiKey === 'VOTRE_CLE_API_GOOGLE' || placeId === 'VOTRE_PLACE_ID') {
    console.warn('⚠️ Configuration Google API non remplie. Utilisation des avis par défaut.');
    return getDefaultReviews();
  }
  
  // 3. Appel API
  try {
    console.log('🔄 Récupération des avis depuis Google Places API...');
    const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=name,rating,user_ratings_total,reviews&language=fr&key=${apiKey}`;
    
    const response = await fetch(url);
    const data = await response.json();
    
    if (data.status !== 'OK') {
      console.error('❌ Erreur API Google Places:', data.status, data.error_message);
      return getDefaultReviews();
    }
    
    const place: PlaceDetails = data.result;
    
    // Filtrer les avis: note >= minRating uniquement
    const filteredReviews = (place.reviews || [])
      .filter(review => review.rating >= minRating)
      .slice(0, maxReviews);
    
    const result = {
      reviews: filteredReviews,
      averageRating: place.rating,
      totalReviews: place.user_ratings_total
    };

    // 4. Sauvegarder en cache
    saveToCache(result);
    
    console.log(`✓ ${filteredReviews.length} avis récupérés (${place.user_ratings_total} au total)`);
    return result;
  } catch (error) {
    console.error('❌ Erreur lors de la récupération des avis:', error);
    return getDefaultReviews();
  }
}

/**
 * Avis par défaut si l'API n'est pas configurée ou en erreur
 */
function getDefaultReviews() {
  return {
    reviews: [
      {
        author_name: "Vincent M.",
        rating: 5,
        relative_time_description: "Il y a 2 semaines",
        text: "Travail remarquable sur ma BMW M4. Le traitement céramique Gtechniq est impressionnant, la brillance est exceptionnelle. Équipe professionnelle et passionnée.",
        time: Date.now()
      },
      {
        author_name: "Sophie L.",
        rating: 5,
        relative_time_description: "Il y a 1 mois",
        text: "Film PPF XPEL posé sur l'avant de mon Porsche Cayenne. Résultat parfait, invisible et protection optimale. Je recommande vivement !",
        time: Date.now()
      },
      {
        author_name: "Thomas D.",
        rating: 5,
        relative_time_description: "Il y a 1 mois",
        text: "Rénovation RestorFX sur ma Mercedes Classe C. La voiture a retrouvé son éclat d'origine. Service client au top, merci à toute l'équipe.",
        time: Date.now()
      },
      {
        author_name: "Marie-Claire B.",
        rating: 5,
        relative_time_description: "Il y a 2 mois",
        text: "Vitres teintées sur mon Audi Q5. Travail propre et soigné. Le rendu est superbe et la chaleur dans l'habitacle a bien diminué.",
        time: Date.now()
      }
    ],
    averageRating: 5.0,
    totalReviews: 50
  };
}
