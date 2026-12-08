export type MealType = 'cafe' | 'almoco' | 'lanche' | 'janta';

export const MEAL_ORDER: MealType[] = ['cafe', 'almoco', 'lanche', 'janta'];

export const MEAL_LABELS: Record<MealType, string> = {
  cafe: 'Café',
  almoco: 'Almoço',
  lanche: 'Lanche',
  janta: 'Janta',
};

export interface SavedMealFood {
  id: string;
  name: string;
  meals: MealType[];
  lastUnit?: 'g' | 'cubos';
  lastValue?: number;
  usageCount: number;
  updatedAt: number;
}

const SAVED_MEAL_FOODS_KEY = 'baby_john_saved_meal_foods_v1';

const STARTER_FOODS: SavedMealFood[] = [
  {
    id: 'starter-ovo',
    name: 'Ovo mexido',
    meals: ['cafe', 'almoco', 'janta'],
    lastUnit: 'g',
    lastValue: 60,
    usageCount: 3,
    updatedAt: 1,
  },
  {
    id: 'starter-papinha',
    name: 'Papinha de legumes e frango',
    meals: ['almoco', 'janta'],
    lastUnit: 'cubos',
    lastValue: 3,
    usageCount: 4,
    updatedAt: 1,
  },
  {
    id: 'starter-fruta',
    name: 'Fruta amassada (banana/mamão)',
    meals: ['cafe', 'lanche'],
    lastUnit: 'g',
    lastValue: 90,
    usageCount: 2,
    updatedAt: 1,
  },
  {
    id: 'starter-abobora',
    name: 'Purê de abóbora com carne',
    meals: ['almoco', 'janta'],
    lastUnit: 'cubos',
    lastValue: 2,
    usageCount: 2,
    updatedAt: 1,
  },
];

export function normalizeFoodName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ');
}

function sortMeals(meals: MealType[]): MealType[] {
  const unique = Array.from(new Set(meals));
  return MEAL_ORDER.filter((m) => unique.includes(m));
}

function persistFoods(foods: SavedMealFood[]): SavedMealFood[] {
  try {
    localStorage.setItem(SAVED_MEAL_FOODS_KEY, JSON.stringify(foods));
  } catch {
    // Ignora falhas de cota/armazenamento privado
  }
  return foods;
}

export function getSavedMealFoods(): SavedMealFood[] {
  try {
    const raw = localStorage.getItem(SAVED_MEAL_FOODS_KEY);
    if (raw === null) {
      return persistFoods(STARTER_FOODS);
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is SavedMealFood => Boolean(item && typeof item.name === 'string'))
      .map((item) => ({
        ...item,
        meals: Array.isArray(item.meals) ? sortMeals(item.meals) : [],
      }));
  } catch {
    return [];
  }
}

export function findSavedMealFood(foods: SavedMealFood[], name: string): SavedMealFood | undefined {
  const target = normalizeFoodName(name);
  if (!target) return undefined;
  return foods.find((f) => normalizeFoodName(f.name) === target);
}

export function upsertSavedMealFood(params: {
  name: string;
  meals: MealType[];
  lastUnit?: 'g' | 'cubos';
  lastValue?: number;
}): SavedMealFood[] {
  const trimmed = params.name.trim();
  if (!trimmed) return getSavedMealFoods();

  const current = getSavedMealFoods();
  const existing = findSavedMealFood(current, trimmed);
  const validMeals = sortMeals(params.meals.length > 0 ? params.meals : ['almoco']);
  const now = Date.now();

  if (existing) {
    const updated = current.map((item) =>
      item.id === existing.id
        ? {
            ...item,
            name: trimmed,
            meals: validMeals,
            lastUnit: params.lastUnit ?? item.lastUnit,
            lastValue: params.lastValue ?? item.lastValue,
            usageCount: item.usageCount + 1,
            updatedAt: now,
          }
        : item
    );
    return persistFoods(updated);
  }

  const created: SavedMealFood = {
    id: `food-${now}-${Math.random().toString(36).slice(2, 6)}`,
    name: trimmed,
    meals: validMeals,
    lastUnit: params.lastUnit,
    lastValue: params.lastValue,
    usageCount: 1,
    updatedAt: now,
  };

  return persistFoods([created, ...current]);
}

export function linkMealToSavedFood(foodId: string, meal: MealType): SavedMealFood[] {
  const current = getSavedMealFoods();
  const updated = current.map((item) => {
    if (item.id !== foodId) return item;
    return {
      ...item,
      meals: sortMeals([...item.meals, meal]),
      usageCount: item.usageCount + 1,
      updatedAt: Date.now(),
    };
  });
  return persistFoods(updated);
}

export function toggleMealOnSavedFood(foodId: string, meal: MealType): SavedMealFood[] {
  const current = getSavedMealFoods();
  const updated = current.map((item) => {
    if (item.id !== foodId) return item;
    const hasMeal = item.meals.includes(meal);
    if (hasMeal && item.meals.length <= 1) {
      return item; // Mantém ao menos uma refeição vinculada; exclusão completa usa o botão remover
    }
    const nextMeals = hasMeal
      ? item.meals.filter((m) => m !== meal)
      : [...item.meals, meal];
    return {
      ...item,
      meals: sortMeals(nextMeals),
      updatedAt: Date.now(),
    };
  });
  return persistFoods(updated);
}

export function recordSavedFoodUsage(
  name: string,
  unit: 'g' | 'cubos',
  value: number
): SavedMealFood[] {
  const current = getSavedMealFoods();
  const existing = findSavedMealFood(current, name);
  if (!existing) return current;

  const updated = current.map((item) =>
    item.id === existing.id
      ? {
          ...item,
          lastUnit: unit,
          lastValue: value,
          usageCount: item.usageCount + 1,
          updatedAt: Date.now(),
        }
      : item
  );
  return persistFoods(updated);
}

export function deleteSavedMealFood(foodId: string): SavedMealFood[] {
  const current = getSavedMealFoods();
  return persistFoods(current.filter((item) => item.id !== foodId));
}
