import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import QuickStats from "@/components/quick-stats";
import GroceryListOverviewCard from "@/components/grocery-list-overview-card";
import CreateListModal from "@/components/create-list-modal";
import type { GroceryList } from "@shared/schema";

export default function Home() {
  const [isCreateListModalOpen, setIsCreateListModalOpen] = useState(false);

  const { data: groceryLists = [], isLoading } = useQuery<GroceryList[]>({
    queryKey: ['/api/grocery-lists'],
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-light-grey">
        <div className="animate-pulse">
          <div className="bg-card-white h-16 mb-4"></div>
          <div className="px-4 py-4">
            <div className="bg-card-white h-20 rounded-xl mb-4"></div>
            <div className="space-y-4">
              <div className="bg-card-white h-40 rounded-xl"></div>
              <div className="bg-card-white h-40 rounded-xl"></div>
            </div>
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
            <div className="w-8 h-8 bg-primary-green rounded-lg flex items-center justify-center">
              <ShoppingCart className="text-white w-4 h-4" />
            </div>
            <h1 className="text-xl font-semibold text-black">GroceryPal</h1>
          </div>
        </div>
      </header>

      <main className="pb-20">
        {/* Grocery Lists */}
        <div className="px-4 space-y-4">
          {groceryLists.length === 0 ? (
            <div className="px-4 py-16 text-center">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <ShoppingCart className="text-gray-400 w-8 h-8" />
              </div>
              <h3 className="text-lg font-semibold text-black mb-2">No Shopping Lists Yet</h3>
              <p className="text-gray-500 mb-6">Create your first grocery list to get started</p>
              <Button
                onClick={() => setIsCreateListModalOpen(true)}
                className="bg-primary-green hover:bg-primary-green/90 text-white px-6 py-3 rounded-xl font-medium"
                data-testid="button-create-first-list"
              >
                Create Your First List
              </Button>
            </div>
          ) : (
            groceryLists.map((list) => (
              <GroceryListOverviewCard
                key={list.id}
                list={list}
              />
            ))
          )}
        </div>
      </main>

      {/* Floating Action Button */}
      <div className="fixed bottom-6 right-4">
        <Button
          onClick={() => setIsCreateListModalOpen(true)}
          className="w-14 h-14 bg-primary-green hover:bg-primary-green/90 rounded-full p-0 shadow-lg"
          data-testid="button-create-list"
        >
          <Plus className="w-6 h-6 text-white" />
        </Button>
      </div>

      {/* Modals */}
      <CreateListModal
        isOpen={isCreateListModalOpen}
        onClose={() => setIsCreateListModalOpen(false)}
      />
    </div>
  );
}
