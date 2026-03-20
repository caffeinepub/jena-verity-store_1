import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Loader2, Package, Pencil, Plus, Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { ExternalBlob } from "../backend";
import type { Product } from "../backend.d";
import {
  useAddProduct,
  useDeleteProduct,
  useGetAllProducts,
  useUpdateProduct,
} from "../hooks/useQueries";

const CATEGORIES = [
  "Sweets",
  "Snacks",
  "Beverages",
  "Bakery",
  "Dairy",
  "Other",
];

const SAMPLE_PRODUCTS: Product[] = [
  {
    id: "s1",
    name: "Chocolate",
    category: "Sweets",
    price: 40,
    quantity: BigInt(50),
    inStock: true,
    photoId: undefined,
  },
  {
    id: "s2",
    name: "Kukura",
    category: "Snacks",
    price: 20,
    quantity: BigInt(100),
    inStock: true,
    photoId: undefined,
  },
  {
    id: "s3",
    name: "Cold Drink",
    category: "Beverages",
    price: 35,
    quantity: BigInt(80),
    inStock: true,
    photoId: undefined,
  },
  {
    id: "s4",
    name: "Pan",
    category: "Snacks",
    price: 10,
    quantity: BigInt(200),
    inStock: true,
    photoId: undefined,
  },
  {
    id: "s5",
    name: "Coffee",
    category: "Beverages",
    price: 60,
    quantity: BigInt(60),
    inStock: true,
    photoId: undefined,
  },
  {
    id: "s6",
    name: "Tea",
    category: "Beverages",
    price: 15,
    quantity: BigInt(150),
    inStock: true,
    photoId: undefined,
  },
  {
    id: "s7",
    name: "Biscuit",
    category: "Snacks",
    price: 25,
    quantity: BigInt(120),
    inStock: true,
    photoId: undefined,
  },
  {
    id: "s8",
    name: "Ice Cream",
    category: "Dairy",
    price: 50,
    quantity: BigInt(30),
    inStock: false,
    photoId: undefined,
  },
];

const CATEGORY_COLORS: Record<string, string> = {
  Sweets: "oklch(0.62 0.15 290)",
  Snacks: "oklch(0.655 0.165 60)",
  Beverages: "oklch(0.52 0.195 258)",
  Bakery: "oklch(0.60 0.16 40)",
  Dairy: "oklch(0.580 0.160 162)",
  Other: "oklch(0.525 0.009 260)",
};

function ProductAvatar({
  name,
  photoId,
  size = 40,
}: { name: string; photoId?: string; size?: number }) {
  if (photoId) {
    return (
      <img
        src={ExternalBlob.fromURL(photoId).getDirectURL()}
        alt={name}
        className="object-cover rounded-lg"
        style={{ width: size, height: size }}
      />
    );
  }
  const color = CATEGORY_COLORS.Other;
  return (
    <div
      className="rounded-lg flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
      style={{ width: size, height: size, background: color }}
    >
      {name[0]?.toUpperCase()}
    </div>
  );
}

interface ProductFormState {
  name: string;
  category: string;
  price: string;
  quantity: string;
  inStock: boolean;
  photoFile: File | null;
  photoPreview: string | null;
  existingPhotoId: string | null;
}

const EMPTY_FORM: ProductFormState = {
  name: "",
  category: "Sweets",
  price: "",
  quantity: "",
  inStock: true,
  photoFile: null,
  photoPreview: null,
  existingPhotoId: null,
};

function fmt(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

interface InventoryProps {
  isAdmin: boolean;
}

export default function Inventory({ isAdmin }: InventoryProps) {
  const { data: productsData, isLoading } = useGetAllProducts();
  const addProduct = useAddProduct();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();

  const products =
    productsData && productsData.length > 0 ? productsData : SAMPLE_PRODUCTS;
  const isUsingSampleData = !productsData || productsData.length === 0;

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const openAdd = () => {
    setEditingProduct(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (product: Product) => {
    setEditingProduct(product);
    setForm({
      name: product.name,
      category: product.category,
      price: String(product.price),
      quantity: String(product.quantity),
      inStock: product.inStock,
      photoFile: null,
      photoPreview: null,
      existingPhotoId: product.photoId ?? null,
    });
    setModalOpen(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setForm((prev) => ({
      ...prev,
      photoFile: file,
      photoPreview: URL.createObjectURL(file),
    }));
  };

  const handleSubmit = async () => {
    if (!form.name.trim() || !form.price || !form.quantity) {
      toast.error("Please fill in all required fields");
      return;
    }

    let photoId: string | null = form.existingPhotoId;

    if (form.photoFile) {
      try {
        setIsUploading(true);
        const buffer = await form.photoFile.arrayBuffer();
        const bytes = new Uint8Array(buffer);
        const blob = ExternalBlob.fromBytes(bytes).withUploadProgress((p) =>
          setUploadProgress(p),
        );
        photoId = blob.getDirectURL();
      } catch (_err) {
        toast.error("Photo upload failed");
        setIsUploading(false);
        return;
      } finally {
        setIsUploading(false);
        setUploadProgress(0);
      }
    }

    const args = {
      id: editingProduct?.id ?? crypto.randomUUID(),
      name: form.name.trim(),
      category: form.category,
      price: Number.parseFloat(form.price),
      quantity: BigInt(Number.parseInt(form.quantity, 10)),
      photoId,
    };

    if (editingProduct) {
      updateProduct.mutate(args, {
        onSuccess: () => {
          toast.success("Product updated");
          setModalOpen(false);
        },
        onError: () => toast.error("Failed to update product"),
      });
    } else {
      addProduct.mutate(args, {
        onSuccess: () => {
          toast.success("Product added");
          setModalOpen(false);
        },
        onError: () => toast.error("Failed to add product"),
      });
    }
  };

  const handleDelete = () => {
    if (!deleteId) return;
    deleteProduct.mutate(deleteId, {
      onSuccess: () => {
        toast.success("Product deleted");
        setDeleteId(null);
      },
      onError: () => toast.error("Failed to delete product"),
    });
  };

  const totalProducts = products.length;
  const outOfStockCount = products.filter((p) => !p.inStock).length;
  const totalValue = products.reduce(
    (sum, p) => sum + p.price * Number(p.quantity),
    0,
  );
  const inStockCount = products.filter((p) => p.inStock).length;

  const isSaving =
    addProduct.isPending || updateProduct.isPending || isUploading;

  return (
    <div className="space-y-5" data-ocid="inventory.section">
      {isUsingSampleData && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-2.5 text-sm text-amber-700">
          Showing sample products. Add your first product to get started.
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-4 gap-4">
        {[
          {
            label: "Total Products",
            value: totalProducts,
            color: "oklch(0.52 0.195 258)",
          },
          {
            label: "In Stock",
            value: inStockCount,
            color: "oklch(0.580 0.160 162)",
          },
          {
            label: "Out of Stock",
            value: outOfStockCount,
            color: "oklch(0.550 0.215 27)",
          },
          {
            label: "Total Stock Value",
            value: fmt(totalValue),
            color: "oklch(0.655 0.165 60)",
          },
        ].map(({ label, value, color }, i) => (
          <div
            key={label}
            className="bg-card border border-border rounded-xl p-4 shadow-xs"
            data-ocid={`inventory.kpi.card.${i + 1}`}
          >
            <p className="text-xs font-medium text-muted-foreground">{label}</p>
            <p className="text-xl font-bold mt-1" style={{ color }}>
              {value}
            </p>
          </div>
        ))}
      </div>

      {/* Actions row */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-foreground">Product Inventory</h2>
        {isAdmin && (
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              data-ocid="inventory.export.button"
            >
              Export
            </Button>
            <Button
              size="sm"
              onClick={openAdd}
              data-ocid="inventory.add.primary_button"
            >
              <Plus className="w-4 h-4 mr-1" /> Add New Product
            </Button>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-xl shadow-xs overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead className="w-14 text-xs font-semibold">
                Photo
              </TableHead>
              <TableHead className="text-xs font-semibold">
                Product Name
              </TableHead>
              <TableHead className="text-xs font-semibold">Category</TableHead>
              <TableHead className="text-xs font-semibold">Price</TableHead>
              <TableHead className="text-xs font-semibold">
                Stock Status
              </TableHead>
              <TableHead className="text-xs font-semibold text-right">
                Quantity
              </TableHead>
              {isAdmin && (
                <TableHead className="text-xs font-semibold text-right">
                  Actions
                </TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              (["sk1", "sk2", "sk3", "sk4", "sk5"] as const).map((key) => (
                <TableRow key={key}>
                  <TableCell>
                    <Skeleton className="w-10 h-10 rounded-lg" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-32" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-20" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-16" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-6 w-20 rounded-full" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-10 ml-auto" />
                  </TableCell>
                  {isAdmin && <TableCell />}
                </TableRow>
              ))
            ) : products.length === 0 ? (
              <TableRow>
                <TableCell colSpan={isAdmin ? 7 : 6} className="h-40">
                  <div
                    className="flex flex-col items-center justify-center text-muted-foreground"
                    data-ocid="inventory.empty_state"
                  >
                    <Package className="w-10 h-10 mb-2 opacity-30" />
                    <p className="text-sm">No products yet</p>
                    {isAdmin && (
                      <Button size="sm" className="mt-3" onClick={openAdd}>
                        Add First Product
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              products.map((product, idx) => (
                <TableRow
                  key={product.id}
                  className="h-16"
                  data-ocid={`inventory.item.${idx + 1}`}
                >
                  <TableCell>
                    <ProductAvatar
                      name={product.name}
                      photoId={product.photoId}
                      size={40}
                    />
                  </TableCell>
                  <TableCell>
                    <p className="font-semibold text-sm text-foreground">
                      {product.name}
                    </p>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">
                      {product.category}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm font-medium">
                      {fmt(product.price)}
                    </span>
                  </TableCell>
                  <TableCell>
                    {product.inStock ? (
                      <Badge
                        className="text-xs font-semibold border-0"
                        style={{
                          background: "oklch(0.958 0.040 162)",
                          color: "oklch(0.480 0.140 162)",
                        }}
                      >
                        In Stock
                      </Badge>
                    ) : (
                      <Badge
                        className="text-xs font-semibold border-0"
                        style={{
                          background: "oklch(0.960 0.050 27)",
                          color: "oklch(0.450 0.180 27)",
                        }}
                      >
                        Out of Stock
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <span className="text-sm font-medium">
                      {String(product.quantity)}
                    </span>
                  </TableCell>
                  {isAdmin && (
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          data-ocid={`inventory.edit_button.${idx + 1}`}
                          onClick={() => openEdit(product)}
                          className="w-8 h-8 rounded-lg border border-border flex items-center justify-center hover:border-primary/50 transition-colors"
                          style={{ color: "oklch(0.52 0.195 258)" }}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          data-ocid={`inventory.delete_button.${idx + 1}`}
                          onClick={() => setDeleteId(product.id)}
                          className="w-8 h-8 rounded-lg border border-border flex items-center justify-center hover:border-destructive/50 transition-colors"
                          style={{ color: "oklch(0.550 0.215 27)" }}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Add/Edit Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-md" data-ocid="inventory.dialog">
          <DialogHeader>
            <DialogTitle>
              {editingProduct ? "Edit Product" : "Add New Product"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {/* Photo upload */}
            <div className="flex items-center gap-4">
              <button
                type="button"
                className="w-20 h-20 rounded-xl border-2 border-dashed border-border flex items-center justify-center overflow-hidden cursor-pointer hover:border-primary/50 transition-colors"
                onClick={() => fileInputRef.current?.click()}
                data-ocid="inventory.dropzone"
              >
                {form.photoPreview || form.existingPhotoId ? (
                  <img
                    src={
                      form.photoPreview ??
                      (form.existingPhotoId
                        ? ExternalBlob.fromURL(
                            form.existingPhotoId,
                          ).getDirectURL()
                        : "")
                    }
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-1 text-muted-foreground">
                    <Upload className="w-6 h-6" />
                    <span className="text-xs">Photo</span>
                  </div>
                )}
              </button>
              <div className="flex-1">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  data-ocid="inventory.upload_button"
                >
                  <Upload className="w-3.5 h-3.5 mr-1.5" />
                  {form.photoFile ? form.photoFile.name : "Choose Photo"}
                </Button>
                {isUploading && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Uploading... {uploadProgress}%
                  </p>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <Label htmlFor="p-name">Product Name *</Label>
                <Input
                  id="p-name"
                  data-ocid="inventory.input"
                  className="mt-1"
                  placeholder="e.g. Dark Chocolate"
                  value={form.name}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, name: e.target.value }))
                  }
                />
              </div>
              <div>
                <Label htmlFor="p-category">Category</Label>
                <Select
                  value={form.category}
                  onValueChange={(v) => setForm((p) => ({ ...p, category: v }))}
                >
                  <SelectTrigger
                    id="p-category"
                    className="mt-1"
                    data-ocid="inventory.select"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="p-price">Price (₹) *</Label>
                <Input
                  id="p-price"
                  type="number"
                  min="0"
                  step="0.01"
                  className="mt-1"
                  placeholder="0.00"
                  value={form.price}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, price: e.target.value }))
                  }
                />
              </div>
              <div>
                <Label htmlFor="p-qty">Quantity *</Label>
                <Input
                  id="p-qty"
                  type="number"
                  min="0"
                  className="mt-1"
                  placeholder="0"
                  value={form.quantity}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, quantity: e.target.value }))
                  }
                />
              </div>
              <div className="flex items-center gap-3 pt-2">
                <Switch
                  id="p-stock"
                  data-ocid="inventory.switch"
                  checked={form.inStock}
                  onCheckedChange={(v) =>
                    setForm((p) => ({ ...p, inStock: v }))
                  }
                />
                <Label htmlFor="p-stock">
                  {form.inStock ? "In Stock" : "Out of Stock"}
                </Label>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setModalOpen(false)}
              data-ocid="inventory.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={isSaving}
              data-ocid="inventory.save_button"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...
                </>
              ) : editingProduct ? (
                "Update"
              ) : (
                "Add Product"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog
        open={!!deleteId}
        onOpenChange={(open) => !open && setDeleteId(null)}
      >
        <AlertDialogContent data-ocid="inventory.modal">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Product?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The product will be permanently
              removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="inventory.cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              data-ocid="inventory.confirm_button"
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteProduct.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
