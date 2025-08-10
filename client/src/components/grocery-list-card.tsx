import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { MoreHorizontal, Plus, Edit, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import type { GroceryList, GroceryItem } from "@shared/schema";

interface GroceryListCardProps {
  list: GroceryList;
  onAddItem: (listId: string) => void;
  onEditItem: (itemId: string) => void;
}

export default function GroceryListCard({ list, onAddItem, onEditItem }: GroceryListCardProps) {
  const { toast } = useToast();

  const { data: items = [] } = useQuery<GroceryItem[]>({
    queryKey: ['/api/grocery-lists', list.id, 'items'],
  });

  const toggleItemMutation = useMutation({
    mutationFn: async ({ itemId, completed }: { itemId: string; completed: boolean }) => {
      await apiRequest('PATCH', `/api/grocery-items/${itemId}`, { completed });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/grocery-lists', list.id, 'items'] });
    },
  });

  const deleteItemMutation = useMutation({
    mutationFn: async (itemId: string) => {
      await apiRequest('DELETE', `/api/grocery-items/${itemId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/grocery-lists', list.id, 'items'] });
      queryClient.invalidateQueries({ queryKey: ['/api/grocery-items'] });
      toast({ title: "Item deleted successfully" });
    },
  });

  const deleteListMutation = useMutation({
    mutationFn: async () => {
      await apiRequest('DELETE', `/api/grocery-lists/${list.id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/grocery-lists'] });
      queryClient.invalidateQueries({ queryKey: ['/api/grocery-items'] });
      toast({ title: "List deleted successfully" });
    },
  });

  const handleToggleItem = (item: GroceryItem) => {
    toggleItemMutation.mutate({ itemId: item.id, completed: !item.completed });
  };

  const handleDeleteItem = (itemId: string) => {
    deleteItemMutation.mutate(itemId);
  };

  const handleDeleteList = () => {
    deleteListMutation.mutate();
  };

  const totalCost = items.reduce((sum, item) => {
    return sum + (item.price ? parseFloat(item.price) : 0);
  }, 0);

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return "Just now";
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays === 1) return "Yesterday";
    return `${diffInDays} days ago`;
  };

  return (
    <div className="bg-card-white rounded-xl shadow-sm overflow-hidden" data-testid={`card-list-${list.id}`}>
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div 
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: list.color }}
            ></div>
            <h3 className="text-lg font-semibold text-black" data-testid={`text-list-name-${list.id}`}>
              {list.name}
            </h3>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-500" data-testid={`text-item-count-${list.id}`}>
              {items.length} items
            </span>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 p-0"
                  data-testid={`button-list-menu-${list.id}`}
                >
                  <MoreHorizontal className="w-4 h-4 text-gray-600" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem 
                  onClick={handleDeleteList}
                  className="text-red-600"
                  data-testid={`button-delete-list-${list.id}`}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete List
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        <p className="text-sm text-gray-500 mt-1" data-testid={`text-last-updated-${list.id}`}>
          Last updated {formatTimeAgo(new Date(list.updatedAt))}
        </p>
      </div>

      {/* List Items */}
      {items.length > 0 && (
        <div className="divide-y divide-gray-50">
          {items.map((item) => (
            <div 
              key={item.id} 
              className="p-4 flex items-center justify-between"
              data-testid={`row-item-${item.id}`}
            >
              <div className="flex items-center space-x-3 flex-1">
                <Button
                  onClick={() => handleToggleItem(item)}
                  variant="ghost"
                  size="sm"
                  className={`w-6 h-6 rounded-full border-2 p-0 ${
                    item.completed 
                      ? 'border-primary-green bg-primary-green' 
                      : 'border-gray-300 hover:border-primary-green'
                  }`}
                  data-testid={`button-toggle-item-${item.id}`}
                >
                  {item.completed && (
                    <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  )}
                </Button>
                <div className="flex-1">
                  <p 
                    className={`text-base ${item.completed ? 'text-gray-400 line-through' : 'text-black'}`}
                    data-testid={`text-item-name-${item.id}`}
                  >
                    {item.name}
                  </p>
                  <p 
                    className={`text-sm ${item.completed ? 'text-gray-400' : 'text-gray-500'}`}
                    data-testid={`text-item-quantity-${item.id}`}
                  >
                    {item.quantity} {item.unit}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                {item.price && (
                  <span 
                    className={`text-base font-medium ${item.completed ? 'text-gray-400' : 'text-black'}`}
                    data-testid={`text-item-price-${item.id}`}
                  >
                    ${parseFloat(item.price).toFixed(2)}
                  </span>
                )}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 p-0"
                      data-testid={`button-item-menu-${item.id}`}
                    >
                      <Edit className="w-3 h-3 text-gray-600" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem 
                      onClick={() => onEditItem(item.id)}
                      data-testid={`button-edit-item-${item.id}`}
                    >
                      <Edit className="w-4 h-4 mr-2" />
                      Edit Item
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={() => handleDeleteItem(item.id)}
                      className="text-red-600"
                      data-testid={`button-delete-item-${item.id}`}
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete Item
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Item Button */}
      <div className="p-4 border-t border-gray-100">
        <Button
          onClick={() => onAddItem(list.id)}
          variant="ghost"
          className="w-full flex items-center justify-center space-x-2 py-3 text-system-blue hover:bg-blue-50 font-medium"
          data-testid={`button-add-item-${list.id}`}
        >
          <Plus className="w-4 h-4" />
          <span>Add Item</span>
        </Button>
      </div>

      {/* List Summary */}
      {items.length > 0 && (
        <div className="px-4 pb-4">
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Estimated Total:</span>
              <span className="font-semibold text-black" data-testid={`text-list-total-${list.id}`}>
                ${totalCost.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
