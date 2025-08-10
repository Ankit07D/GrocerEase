import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import type { GroceryItem } from "@shared/schema";

interface EditItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  itemId: string;
}

const units = [
  { value: "gram", label: "Gram" },
  { value: "kg", label: "Kilogram" },
  { value: "ml", label: "Milliliter" },
  { value: "liter", label: "Liter" },
];

export default function EditItemModal({ isOpen, onClose, itemId }: EditItemModalProps) {
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [unit, setUnit] = useState("gram");
  const [price, setPrice] = useState("");
  const { toast } = useToast();

  const { data: item } = useQuery<GroceryItem>({
    queryKey: ['/api/grocery-items', itemId],
    enabled: !!itemId && isOpen,
  });

  useEffect(() => {
    if (item) {
      setName(item.name);
      setQuantity(item.quantity ? item.quantity.toString() : "");
      setUnit(item.unit || "gram");
      setPrice(item.price ? item.price : "");
    }
  }, [item]);

  const updateItemMutation = useMutation({
    mutationFn: async (data: { name: string; quantity: number; unit: string; price?: number }) => {
      await apiRequest('PATCH', `/api/grocery-items/${itemId}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/grocery-lists'] });
      queryClient.invalidateQueries({ queryKey: ['/api/grocery-items'] });
      toast({ title: "Item updated successfully!" });
      onClose();
    },
    onError: () => {
      toast({ title: "Failed to update item", variant: "destructive" });
    },
  });

  const deleteItemMutation = useMutation({
    mutationFn: async () => {
      await apiRequest('DELETE', `/api/grocery-items/${itemId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/grocery-lists'] });
      queryClient.invalidateQueries({ queryKey: ['/api/grocery-items'] });
      toast({ title: "Item deleted successfully!" });
      onClose();
    },
    onError: () => {
      toast({ title: "Failed to delete item", variant: "destructive" });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !quantity.trim()) return;
    
    updateItemMutation.mutate({
      name: name.trim(),
      quantity: parseFloat(quantity),
      unit: unit,
      price: price.trim() ? parseFloat(price) : undefined,
    });
  };

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this item?")) {
      deleteItemMutation.mutate();
    }
  };

  if (!item && isOpen) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-md">
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-green"></div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-black">Edit Item</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="editItemName" className="block text-sm font-medium text-gray-700 mb-2">
              Item Name
            </Label>
            <Input
              id="editItemName"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 bg-gray-50 rounded-xl border-0 focus:ring-2 focus:ring-primary-green focus:bg-white transition-colors"
              data-testid="input-edit-name"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="editQuantity" className="block text-sm font-medium text-gray-700 mb-2">
                Quantity
              </Label>
              <Input
                id="editQuantity"
                type="number"
                step="0.01"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 rounded-xl border-0 focus:ring-2 focus:ring-primary-green focus:bg-white transition-colors"
                data-testid="input-edit-quantity"
                required
              />
            </div>
            <div>
              <Label className="block text-sm font-medium text-gray-700 mb-2">Unit</Label>
              <Select value={unit} onValueChange={setUnit}>
                <SelectTrigger 
                  className="w-full px-4 py-3 bg-gray-50 rounded-xl border-0 focus:ring-2 focus:ring-primary-green focus:bg-white transition-colors"
                  data-testid="select-edit-unit"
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
            <Label htmlFor="editPrice" className="block text-sm font-medium text-gray-700 mb-2">
              Price (per unit)
            </Label>
            <Input
              id="editPrice"
              type="number"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full px-4 py-3 bg-gray-50 rounded-xl border-0 focus:ring-2 focus:ring-primary-green focus:bg-white transition-colors"
              data-testid="input-edit-price"
              placeholder="0.00"
            />
          </div>

          <div className="flex space-x-3 pt-4">
            <Button
              type="button"
              onClick={handleDelete}
              variant="destructive"
              className="px-4 py-3 bg-red-500 hover:bg-red-600 text-white rounded-xl font-medium"
              disabled={deleteItemMutation.isPending}
              data-testid="button-delete-item"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
            <Button
              type="button"
              onClick={onClose}
              variant="ghost"
              className="flex-1 py-3 bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-xl font-medium"
              data-testid="button-cancel-edit"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={!name.trim() || !quantity.trim() || updateItemMutation.isPending}
              className="flex-1 py-3 bg-primary-green hover:bg-primary-green/90 text-white rounded-xl font-medium"
              data-testid="button-submit-edit"
            >
              {updateItemMutation.isPending ? "Saving..." : "Save"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
