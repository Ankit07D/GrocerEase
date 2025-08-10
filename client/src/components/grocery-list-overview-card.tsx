import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { MoreHorizontal, Trash2, ChevronRight } from "lucide-react";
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

interface GroceryListOverviewCardProps {
  list: GroceryList;
}

export default function GroceryListOverviewCard({ list }: GroceryListOverviewCardProps) {
  const { toast } = useToast();

  const { data: items = [] } = useQuery<GroceryItem[]>({
    queryKey: ['/api/grocery-lists', list.id, 'items'],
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

  const handleDeleteList = () => {
    deleteListMutation.mutate();
  };

  const totalCost = items.reduce((sum, item) => {
    return sum + (item.price ? parseFloat(item.price) : 0);
  }, 0);

  const completedCount = items.filter(item => item.completed).length;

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
    <Link href={`/lists/${list.id}`}>
      <div className="bg-card-white rounded-xl shadow-sm overflow-hidden cursor-pointer hover:shadow-md transition-shadow" data-testid={`card-list-${list.id}`}>
        <div className="p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-3 flex-1">
              <div 
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: list.color }}
              ></div>
              <h3 className="text-lg font-semibold text-black" data-testid={`text-list-name-${list.id}`}>
                {list.name}
              </h3>
            </div>
            <div className="flex items-center space-x-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild onClick={(e) => e.preventDefault()}>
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
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </div>
          </div>

          <p className="text-sm text-gray-500 mb-4" data-testid={`text-last-updated-${list.id}`}>
            Last updated {formatTimeAgo(new Date(list.updatedAt))}
          </p>

          {/* List Stats */}
          <div className="flex justify-between items-center">
            <div className="flex space-x-6">
              <div>
                <span className="text-lg font-semibold text-black" data-testid={`text-item-count-${list.id}`}>
                  {items.length}
                </span>
                <p className="text-xs text-gray-500">Items</p>
              </div>
              {items.length > 0 && (
                <div>
                  <span className="text-lg font-semibold text-primary-green" data-testid={`text-completed-count-${list.id}`}>
                    {completedCount}
                  </span>
                  <p className="text-xs text-gray-500">Done</p>
                </div>
              )}
            </div>
            {totalCost > 0 && (
              <div className="text-right">
                <span className="text-lg font-semibold text-accent-orange" data-testid={`text-list-total-${list.id}`}>
                  ${totalCost.toFixed(2)}
                </span>
                <p className="text-xs text-gray-500">Total</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}