export type MealCategory = 'breakfast' | 'lunch' | 'snack' | 'dinner';

export type FoodQuality = 'craque' | 'drible' | 'var';

export type PigMood =
  | 'faminto'
  | 'aquecendo'
  | 'craque'
  | 'campeao'
  | 'prorrogacao'
  | 'estufado';

export type PigAccessory = 'none' | 'crown' | 'shades' | 'headband';

export interface FoodItem {
  id: string;
  name: string;
  emoji: string;
  portionLabel: string;
  defaultCategory: MealCategory;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  quality: FoodQuality;
  keywords: string[];
  porcoComment: string;
}

export interface LoggedMeal {
  id: string;
  date: string; // YYYY-MM-DD
  timestamp: number;
  category: MealCategory;
  name: string;
  emoji: string;
  portionMultiplier: number;
  portionLabel: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  quality: FoodQuality;
  reactionQuote: string;
}

export interface UserProfile {
  userName: string;
  pigName: string;
  calorieGoal: number;
  proteinGoal: number;
  carbsGoal: number;
  fatGoal: number;
  waterGoal: number; // copos de 250ml
  accessory: PigAccessory;
}

export interface DaySummary {
  date: string;
  meals: LoggedMeal[];
  waterGlasses: number;
}
