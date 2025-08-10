import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";

interface CreateListModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const colors = [
  "#34C759", // Primary green
  "#007AFF", // System blue
  "#FF9500", // Accent orange
  "#FF3B30", // Red
  "#AF52DE", // Purple
];

export default function CreateListModal({ isOpen, onClose }: CreateListModalProps) {
  const [name, setName] = useState("");
  const [selectedColor, setSelectedColor] = useState(colors[0]);
  const { toast } = useToast();

  const createListMutation = useMutation({
    mutationFn: async (data: { name: string; color: string }) => {
      await apiRequest('POST', '/api/grocery-lists', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/grocery-lists'] });
      toast({ title: "List created successfully!" });
      setName("");
      setSelectedColor(colors[0]);
      onClose();
    },
    onError: () => {
      toast({ title: "Failed to create list", variant: "destructive" });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    
    createListMutation.mutate({
      name: name.trim(),
      color: selectedColor,
    });
  };

  const handleClose = () => {
    setName("");
    setSelectedColor(colors[0]);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-black">Create New List</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="listName" className="block text-sm font-medium text-gray-700 mb-2">
              List Name
            </Label>
            <Input
              id="listName"
              type="text"
              placeholder="Enter list name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 bg-gray-50 rounded-xl border-0 focus:ring-2 focus:ring-primary-green focus:bg-white transition-colors"
              data-testid="input-list-name"
              required
            />
          </div>

          <div>
            <Label className="block text-sm font-medium text-gray-700 mb-2">Color</Label>
            <div className="flex space-x-3">
              {colors.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setSelectedColor(color)}
                  className={`w-8 h-8 rounded-full border-2 ${
                    selectedColor === color ? 'border-gray-400' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: color }}
                  data-testid={`button-color-${color}`}
                />
              ))}
            </div>
          </div>

          <div className="flex space-x-3 pt-4">
            <Button
              type="button"
              onClick={handleClose}
              variant="ghost"
              className="flex-1 py-3 bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-xl font-medium"
              data-testid="button-cancel-create"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={!name.trim() || createListMutation.isPending}
              className="flex-1 py-3 bg-primary-green hover:bg-primary-green/90 text-white rounded-xl font-medium"
              data-testid="button-submit-create"
            >
              {createListMutation.isPending ? "Creating..." : "Create List"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
