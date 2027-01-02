export type DishId = 'soup' | 'croque' | 'steak' | 'brulee' | 'tatin' | 'mousse';

export interface Dish {
  id: DishId;
  label: string;
  price: string;
}

/** A list of dishes with a name of its own, which opens from the one it's on. */
export interface Course {
  id: string;
  label: string;
  dishes: Dish[];
}

export const menu: (Dish | Course)[] = [
  {id: 'soup', label: 'Onion soup', price: '€9'},
  {id: 'croque', label: 'Croque monsieur', price: '€12'},
  {id: 'steak', label: 'Steak frites', price: '€24'},
  {
    id: 'desserts',
    label: 'Desserts',
    dishes: [
      {id: 'brulee', label: 'Crème brûlée', price: '€8'},
      {id: 'tatin', label: 'Tarte Tatin', price: '€9'},
      {id: 'mousse', label: 'Chocolate mousse', price: '€7'}
    ]
  }
];

/** What's on the plate, and what was on it before. */
export interface Service {
  dish: DishId | null;
  cleared: DishId | null;
  /** Counts the orders, so the same dish twice is still served twice. */
  count: number;
}

export const INITIAL_SERVICE: Service = {dish: null, cleared: null, count: 0};

const dishes = menu.flatMap(item => ('dishes' in item ? item.dishes : item));
export const findDish = (id: DishId) => dishes.find(dish => dish.id === id)!;
