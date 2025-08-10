import { useQuery } from "@tanstack/react-query";
import type { GroceryList, GroceryItem } from "@shared/schema";

interface QuickStatsProps {
  groceryLists: GroceryList[];
}

export default function QuickStats({ groceryLists }: QuickStatsProps) {
  const { data: allItems = [] } = useQuery<GroceryItem[]>({
    queryKey: ['/api/grocery-items'],
  });

  const totalLists = groceryLists.length;
  const totalItems = allItems.length;
  const estimatedTotal = allItems.reduce((sum, item) => {
    return sum + (item.price ? parseFloat(item.price) : 0);
  }, 0);

  return (
    <div className="px-4 py-4">
      <div className="bg-card-white rounded-xl p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-2xl font-bold text-black" data-testid="text-total-lists">
              {totalLists}
            </span>
            <p className="text-sm text-gray-500">Active Lists</p>
          </div>
          <div>
            <span className="text-2xl font-bold text-primary-green" data-testid="text-total-items">
              {totalItems}
            </span>
            <p className="text-sm text-gray-500">Total Items</p>
          </div>
          <div>
            <span className="text-2xl font-bold text-accent-orange" data-testid="text-estimated-total">
              ${estimatedTotal.toFixed(2)}
            </span>
            <p className="text-sm text-gray-500">Estimated</p>
          </div>
        </div>
      </div>
    </div>
  );
}
