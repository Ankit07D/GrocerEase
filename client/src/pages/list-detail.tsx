import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { ArrowLeft, MoreHorizontal, Plus, Edit, Trash2 } from "lucide-react";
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
import AddItemModal from "@/components/add-item-modal";
import EditItemModal from "@/components/edit-item-modal";
import type { GroceryList, GroceryItem } from "@shared/schema";

export default function ListDetail() {
  const [, params] = useRoute("/lists/:id");
  const listId = params?.id || "";
  const [isAddItemModalOpen, setIsAddItemModalOpen] = useState(false);
  const [isEditItemModalOpen, setIsEditItemModalOpen] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState<string>("");
  const { toast } = useToast();

  const { data: list } = useQuery<GroceryList>({
    queryKey: ['/api/grocery-lists', listId],
    enabled: !!listId,
  });

  const { data: items = [] } = useQuery<GroceryItem[]>({
    queryKey: ['/api/grocery-lists', listId, 'items'],
    enabled: !!listId,
  });

  const toggleItemMutation = useMutation({
    mutationFn: async ({ itemId, completed }: { itemId: string; completed: boolean }) => {
      await apiRequest('PATCH', `/api/grocery-items/${itemId}`, { completed });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/grocery-lists', listId, 'items'] });
    },
  });

  const deleteItemMutation = useMutation({
    mutationFn: async (itemId: string) => {
      await apiRequest('DELETE', `/api/grocery-items/${itemId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/grocery-lists', listId, 'items'] });
      queryClient.invalidateQueries({ queryKey: ['/api/grocery-items'] });
      toast({ title: "Item deleted successfully" });
    },
  });

  const handleToggleItem = (item: GroceryItem) => {
    toggleItemMutation.mutate({ itemId: item.id, completed: !item.completed });
  };

  const handleDeleteItem = (itemId: string) => {
    deleteItemMutation.mutate(itemId);
  };

  const handleEditItem = (itemId: string) => {
    setSelectedItemId(itemId);
    setIsEditItemModalOpen(true);
  };

  const totalCost = items.reduce((sum, item) => {
    return sum + (item.price ? parseFloat(item.price) : 0);
  }, 0);

  const completedCount = items.filter(item => item.completed).length;

  if (!list) {
    return (
      <div className="min-h-screen bg-light-grey">
        <div className="animate-pulse">
          <div className="bg-card-white h-16 mb-4"></div>
          <div className="px-4 py-4">
            <div className="bg-card-white h-40 rounded-xl"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-light-grey">
      {/* Header */}
      <header className="bg-card-white shadow-sm border-b border-gray-100 sticky top-0 z-40">
        <div className="px-4 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Link href="/">
              <Button 
                variant="ghost" 
                size="sm" 
                className="w-8 h-8 p-0 rounded-full"
                data-testid="button-back"
              >
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <div 
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: list.color }}
            ></div>
            <h1 className="text-xl font-semibold text-black" data-testid="text-list-name">
              {list.name}
            </h1>
          </div>
        </div>
      </header>

      <main className="pb-20">
        {/* List Stats */}
        <div className="px-4 py-4">
          <div className="bg-card-white rounded-xl p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-2xl font-bold text-black" data-testid="text-total-items">
                  {items.length}
                </span>
                <p className="text-sm text-gray-500">Total Items</p>
              </div>
              <div>
                <span className="text-2xl font-bold text-primary-green" data-testid="text-completed-items">
                  {completedCount}
                </span>
                <p className="text-sm text-gray-500">Completed</p>
              </div>
              <div>
                <span className="text-2xl font-bold text-accent-orange" data-testid="text-estimated-total">
                  ${totalCost.toFixed(2)}
                </span>
                <p className="text-sm text-gray-500">Estimated</p>
              </div>
            </div>
          </div>
        </div>

        {/* Items List */}
        <div className="px-4">
          {items.length === 0 ? (
            <div className="bg-card-white rounded-xl p-8 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Plus className="text-gray-400 w-6 h-6" />
              </div>
              <h3 className="text-lg font-semibold text-black mb-2">No Items Yet</h3>
              <p className="text-gray-500 mb-6">Add your first item to this list</p>
              <Button
                onClick={() => setIsAddItemModalOpen(true)}
                className="bg-primary-green hover:bg-primary-green/90 text-white px-6 py-3 rounded-xl font-medium"
                data-testid="button-add-first-item"
              >
                Add First Item
              </Button>
            </div>
          ) : (
            <div className="bg-card-white rounded-xl shadow-sm overflow-hidden">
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
                            <MoreHorizontal className="w-3 h-3 text-gray-600" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                          <DropdownMenuItem 
                            onClick={() => handleEditItem(item.id)}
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
              
              {/* Add Item Button */}
              <div className="p-4 border-t border-gray-100">
                <Button
                  onClick={() => setIsAddItemModalOpen(true)}
                  variant="ghost"
                  className="w-full flex items-center justify-center space-x-2 py-3 text-system-blue hover:bg-blue-50 font-medium"
                  data-testid="button-add-item"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Item</span>
                </Button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Floating Action Button */}
      <div className="fixed bottom-6 right-4">
        <Button
          onClick={() => setIsAddItemModalOpen(true)}
          className="w-14 h-14 bg-primary-green hover:bg-primary-green/90 rounded-full p-0 shadow-lg"
          data-testid="button-quick-add-item"
        >
          <Plus className="w-6 h-6 text-white" />
        </Button>
      </div>

      {/* Modals */}
      <AddItemModal
        isOpen={isAddItemModalOpen}
        onClose={() => setIsAddItemModalOpen(false)}
        selectedListId={listId}
        groceryLists={list ? [list] : []}
      />

      <EditItemModal
        isOpen={isEditItemModalOpen}
        onClose={() => setIsEditItemModalOpen(false)}
        itemId={selectedItemId}
      />
    </div>
  );
}