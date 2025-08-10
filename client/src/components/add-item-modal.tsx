import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import type { GroceryList } from "@shared/schema";

const units = [
  { value: "gram", label: "Gram" },
  { value: "kg", label: "Kilogram" },
  { value: "ml", label: "Milliliter" },
  { value: "liter", label: "Liter" },
];

interface AddItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedListId: string;
  groceryLists: GroceryList[];
}

export default function AddItemModal({ isOpen, onClose, selectedListId, groceryLists }: AddItemModalProps) {
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [unit, setUnit] = useState("gram");
  const [price, setPrice] = useState("");
  const listId = selectedListId;
  const { toast } = useToast();

  const addItemMutation = useMutation({
    mutationFn: async (data: { name: string; quantity: number; unit: string; listId: string; price?: number }) => {
      await apiRequest('POST', '/api/grocery-items', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/grocery-lists'] });
      queryClient.invalidateQueries({ queryKey: ['/api/grocery-items'] });
      toast({ title: "Item added successfully!" });
      resetForm();
      onClose();
    },
    onError: () => {
      toast({ title: "Failed to add item", variant: "destructive" });
    },
  });

  const resetForm = () => {
    setName("");
    setQuantity("");
    setUnit("gram");
    setPrice("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !quantity.trim() || !listId) return;
    
    addItemMutation.mutate({
      name: name.trim(),
      quantity: parseFloat(quantity),
      unit: unit,
      listId,
      price: price.trim() ? parseFloat(price) : undefined,
    });
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };



  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-black">Add Item</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="itemName" className="block text-sm font-medium text-gray-700 mb-2">
              Item Name
            </Label>
            <Input
              id="itemName"
              type="text"
              placeholder="Enter item name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 bg-gray-50 rounded-xl border-0 focus:ring-2 focus:ring-primary-green focus:bg-white transition-colors"
              data-testid="input-item-name"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="quantity" className="block text-sm font-medium text-gray-700 mb-2">
                Quantity
              </Label>
              <Input
                id="quantity"
                type="number"
                step="0.01"
                placeholder="1.0"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 rounded-xl border-0 focus:ring-2 focus:ring-primary-green focus:bg-white transition-colors"
                data-testid="input-quantity"
                required
              />
            </div>
            <div>
              <Label className="block text-sm font-medium text-gray-700 mb-2">Unit</Label>
              <Select value={unit} onValueChange={setUnit}>
                <SelectTrigger 
                  className="w-full px-4 py-3 bg-gray-50 rounded-xl border-0 focus:ring-2 focus:ring-primary-green focus:bg-white transition-colors"
                  data-testid="select-unit"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {units.map((unitOption) => (
                    <SelectItem key={unitOption.value} value={unitOption.value}>
                      {unitOption.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-2">
              Price (per unit)
            </Label>
            <Input
              id="price"
              type="number"
              step="0.01"
              placeholder="0.00"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full px-4 py-3 bg-gray-50 rounded-xl border-0 focus:ring-2 focus:ring-primary-green focus:bg-white transition-colors"
              data-testid="input-price"
            />
          </div>



          <div className="flex space-x-3 pt-4">
            <Button
              type="button"
              onClick={handleClose}
              variant="ghost"
              className="flex-1 py-3 bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-xl font-medium"
              data-testid="button-cancel-add"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={!name.trim() || !quantity.trim() || !listId || addItemMutation.isPending}
              className="flex-1 py-3 bg-primary-green hover:bg-primary-green/90 text-white rounded-xl font-medium"
              data-testid="button-submit-add"
            >
              {addItemMutation.isPending ? "Adding..." : "Add Item"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
