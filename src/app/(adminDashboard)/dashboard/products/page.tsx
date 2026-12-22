"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getImageUrl } from "@/redux/api/baseApi";
import {
  useCreateProductMutation,
  useDeleteProductMutation,
  useGetCategoriesQuery,
  useGetProductsQuery,
  useUpdateProductMutation,
} from "@/redux/service/ecommerceApi";

interface SizeRow {
  size: string;
  stock: number;
}

interface ProductItem {
  id: string;
  title: string;
  description: string;
  price: number;
  discountPercent: number;
  discountPrice?: number | null;
  primaryImage1: string;
  primaryImage2: string;
  galleryImages: string[];
  categoryId: string;
  subCategoryId?: string | null;
  isActive: boolean;
  shippingNote?: string | null;
  category?: { id: string; name: string };
  subCategory?: { id: string; name: string } | null;
  sizes: Array<{ size: string; stock: number; isSoldOut: boolean }>;
}

interface CategoryItem {
  id: string;
  name: string;
  subCategories?: Array<{ id: string; name: string }>;
}

export default function AdminProductsPage() {
  const [page, setPage] = useState(1);
  const { data: productsRes, isLoading } = useGetProductsQuery({
    page,
    limit: 10,
    includeInactive: true,
  });
  const { data: catRes } = useGetCategoriesQuery(true);

  const [createProduct, { isLoading: creating }] = useCreateProductMutation();
  const [updateProduct, { isLoading: updating }] = useUpdateProductMutation();
  const [deleteProduct] = useDeleteProductMutation();

  const products: ProductItem[] = productsRes?.data || [];
  const categories: CategoryItem[] = catRes?.data || [];

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ProductItem | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [discountPercent, setDiscountPercent] = useState("0");
  const [categoryId, setCategoryId] = useState("");
  const [subCategoryId, setSubCategoryId] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [shippingNote, setShippingNote] = useState("");
  const [sizes, setSizes] = useState<SizeRow[]>([
    { size: "S", stock: 10 },
    { size: "M", stock: 10 },
    { size: "L", stock: 10 },
  ]);

  const [primaryImage1File, setPrimaryImage1File] = useState<File | null>(null);
  const [primaryImage2File, setPrimaryImage2File] = useState<File | null>(null);
  const [existingPrimary1, setExistingPrimary1] = useState<string>("");
  const [existingPrimary2, setExistingPrimary2] = useState<string>("");
  const [galleryFiles, setGalleryFiles] = useState<File[]>([]);
  const [existingGallery, setExistingGallery] = useState<string[]>([]);

  const selectedCategory = categories.find((c) => c.id === categoryId);
  const subCategories = selectedCategory?.subCategories || [];

  const openCreateModal = () => {
    setEditing(null);
    setTitle("");
    setDescription("");
    setPrice("");
    setDiscountPercent("0");
    setCategoryId(categories[0]?.id || "");
    setSubCategoryId("");
    setIsActive(true);
    setShippingNote("");
    setSizes([
      { size: "S", stock: 10 },
      { size: "M", stock: 10 },
      { size: "L", stock: 10 },
    ]);
    setPrimaryImage1File(null);
    setPrimaryImage2File(null);
    setExistingPrimary1("");
    setExistingPrimary2("");
    setGalleryFiles([]);
    setExistingGallery([]);
    setModalOpen(true);
  };

  const openEditModal = (p: ProductItem) => {
    setEditing(p);
    setTitle(p.title);
    setDescription(p.description);
    setPrice(String(p.price));
    setDiscountPercent(String(p.discountPercent || 0));
    setCategoryId(p.categoryId);
    setSubCategoryId(p.subCategoryId || "");
    setIsActive(p.isActive);
    setShippingNote(p.shippingNote || "");
    setSizes(
      p.sizes.length > 0
        ? p.sizes.map((s) => ({ size: s.size, stock: s.stock }))
        : [{ size: "Free", stock: 10 }],
    );
    setPrimaryImage1File(null);
    setPrimaryImage2File(null);
    setExistingPrimary1(p.primaryImage1 || "");
    setExistingPrimary2(p.primaryImage2 || "");
    setGalleryFiles([]);
    setExistingGallery(p.galleryImages || []);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const hasImg1 = Boolean(primaryImage1File || existingPrimary1);
    const hasImg2 = Boolean(primaryImage2File || existingPrimary2);
    if (!hasImg1 || !hasImg2) {
      toast.error("Please provide both Primary Image 1 and Primary Image 2");
      return;
    }

    const fd = new FormData();
    fd.append("title", title);
    fd.append("description", description);
    fd.append("price", price);
    fd.append("discountPercent", discountPercent || "0");
    fd.append("categoryId", categoryId);
    if (subCategoryId) fd.append("subCategoryId", subCategoryId);
    fd.append("isActive", String(isActive));
    if (shippingNote) fd.append("shippingNote", shippingNote);
    fd.append("sizes", JSON.stringify(sizes));

    if (primaryImage1File) fd.append("primaryImage1", primaryImage1File);
    if (primaryImage2File) fd.append("primaryImage2", primaryImage2File);
    galleryFiles.forEach((f) => fd.append("galleryImages", f));
    if (editing) {
      fd.append("existingGalleryImages", JSON.stringify(existingGallery));
    }

    try {
      if (editing) {
        await updateProduct({ id: editing.id, body: fd }).unwrap();
        toast.success("Product updated successfully");
      } else {
        await createProduct(fd).unwrap();
        toast.success("Product created successfully");
      }
      setModalOpen(false);
    } catch (err: unknown) {
      toast.error(
        (err as { data?: { message?: string } })?.data?.message ||
          "Failed to save product",
      );
    }
  };

  const handleToggleActive = async (p: ProductItem) => {
    const fd = new FormData();
    fd.append("isActive", String(!p.isActive));
    try {
      await updateProduct({ id: p.id, body: fd }).unwrap();
      toast.success(`Product ${!p.isActive ? "activated" : "deactivated"}`);
    } catch {
      toast.error("Failed to toggle status");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this product?")) return;
    try {
      await deleteProduct(id).unwrap();
      toast.success("Product deleted");
    } catch {
      toast.error("Failed to delete product");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Products</h1>
          <p className="text-sm text-gray-500">
            Manage products, dual primary images, gallery, sizes, and discounts
          </p>
        </div>
        <Button onClick={openCreateModal} className="gap-2">
          <Plus className="w-4 h-4" />
          Add Product
        </Button>
      </div>

      {/* Products Table */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-gray-400">Loading products...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Sizes / Stock</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={getImageUrl(p.primaryImage1)}
                          alt={p.title}
                          className="w-10 h-12 object-cover rounded border"
                        />
                        <span className="font-semibold text-gray-900">
                          {p.title}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-600">
                      {p.category?.name}
                      {p.subCategory ? ` / ${p.subCategory.name}` : ""}
                    </td>
                    <td className="px-4 py-3">
                      {p.discountPercent > 0 ? (
                        <div>
                          <span className="font-bold text-primary">
                            ৳{p.discountPrice}
                          </span>
                          <span className="text-xs text-gray-400 line-through ml-1.5">
                            ৳{p.price}
                          </span>
                        </div>
                      ) : (
                        <span className="font-bold">৳{p.price}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {p.sizes.map((s) => `${s.size}:${s.stock}`).join(", ")}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(p)}
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                          p.isActive
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-gray-200 text-gray-600"
                        }`}
                      >
                        {p.isActive ? "Active" : "Inactive"}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(p)}
                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(p.id)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {(productsRes?.pagination?.totalPage || 1) > 1 && (
        <div className="flex justify-center gap-2">
          <Button
            size="sm"
            variant="outline"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Prev
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={page >= (productsRes?.pagination?.totalPage || 1)}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      )}

      {/* Add / Edit Product Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-xl max-w-2xl w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="text-lg font-bold">
                {editing ? "Edit Product" : "Add New Product"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 hover:bg-gray-100 rounded cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold">Title *</label>
                  <Input
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Price (৳) *</label>
                    <Input
                      required
                      type="number"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Discount %</label>
                    <Input
                      type="number"
                      min={0}
                      max={99}
                      value={discountPercent}
                      onChange={(e) => setDiscountPercent(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold">Category *</label>
                  <select
                    required
                    value={categoryId}
                    onChange={(e) => {
                      setCategoryId(e.target.value);
                      setSubCategoryId("");
                    }}
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                  >
                    <option value="">Select Category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold">Sub-Category</label>
                  <select
                    value={subCategoryId}
                    onChange={(e) => setSubCategoryId(e.target.value)}
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                  >
                    <option value="">None</option>
                    {subCategories.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold">Description *</label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-md border border-gray-300 p-2.5 text-sm"
                />
              </div>

              {/* 2 Separate Uploads for Primary Image 1 & 2 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t pt-3">
                <div className="space-y-2">
                  <label className="text-xs font-semibold">
                    Primary Image 1 * (Card Front)
                  </label>
                  {(primaryImage1File || existingPrimary1) && (
                    <div className="relative w-24 h-28 rounded border overflow-hidden bg-gray-50">
                      <img
                        src={
                          primaryImage1File
                            ? URL.createObjectURL(primaryImage1File)
                            : getImageUrl(existingPrimary1)
                        }
                        alt="Primary 1 preview"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setPrimaryImage1File(null);
                          setExistingPrimary1("");
                        }}
                        title="Remove image"
                        className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-0.5 shadow hover:bg-red-700 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      setPrimaryImage1File(e.target.files?.[0] || null)
                    }
                    className="block w-full text-xs"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold">
                    Primary Image 2 * (Card Hover)
                  </label>
                  {(primaryImage2File || existingPrimary2) && (
                    <div className="relative w-24 h-28 rounded border overflow-hidden bg-gray-50">
                      <img
                        src={
                          primaryImage2File
                            ? URL.createObjectURL(primaryImage2File)
                            : getImageUrl(existingPrimary2)
                        }
                        alt="Primary 2 preview"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setPrimaryImage2File(null);
                          setExistingPrimary2("");
                        }}
                        title="Remove image"
                        className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-0.5 shadow hover:bg-red-700 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      setPrimaryImage2File(e.target.files?.[0] || null)
                    }
                    className="block w-full text-xs"
                  />
                </div>
              </div>

              {/* Multiple Select Gallery Upload */}
              <div className="space-y-2">
                <label className="text-xs font-semibold">
                  Additional Gallery Images (Multiple Select)
                </label>

                {(existingGallery.length > 0 || galleryFiles.length > 0) && (
                  <div className="flex flex-wrap gap-2.5">
                    {existingGallery.map((imgPath, idx) => (
                      <div
                        key={`existing-${idx}`}
                        className="relative w-20 h-24 rounded border overflow-hidden bg-gray-50"
                      >
                        <img
                          src={getImageUrl(imgPath)}
                          alt={`Gallery ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setExistingGallery((prev) =>
                              prev.filter((_, i) => i !== idx),
                            )
                          }
                          title="Delete previous image"
                          className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-0.5 shadow hover:bg-red-700 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}

                    {galleryFiles.map((file, idx) => (
                      <div
                        key={`new-${idx}`}
                        className="relative w-20 h-24 rounded border border-blue-400 overflow-hidden bg-gray-50"
                      >
                        <img
                          src={URL.createObjectURL(file)}
                          alt={`New gallery ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setGalleryFiles((prev) =>
                              prev.filter((_, i) => i !== idx),
                            )
                          }
                          title="Remove selected image"
                          className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-0.5 shadow hover:bg-red-700 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => {
                    const picked = Array.from(e.target.files || []);
                    if (picked.length > 0) {
                      setGalleryFiles((prev) => [...prev, ...picked]);
                    }
                    e.target.value = "";
                  }}
                  className="block w-full text-xs"
                />
              </div>

              {/* Sizes & Stock */}
              <div className="space-y-2 border-t pt-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold">Sizes &amp; Stock</label>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setSizes((prev) => [...prev, { size: "", stock: 5 }])
                    }
                  >
                    + Add Size
                  </Button>
                </div>
                <div className="space-y-2">
                  {sizes.map((row, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <Input
                        placeholder="Size (e.g. M)"
                        value={row.size}
                        onChange={(e) => {
                          const copy = [...sizes];
                          copy[idx].size = e.target.value;
                          setSizes(copy);
                        }}
                      />
                      <Input
                        type="number"
                        min={0}
                        placeholder="Stock"
                        value={row.stock}
                        onChange={(e) => {
                          const copy = [...sizes];
                          copy[idx].stock = Number(e.target.value);
                          setSizes(copy);
                        }}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setSizes((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="text-red-500 p-1 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold">
                  Shipping &amp; Delivery Note
                </label>
                <Input
                  value={shippingNote}
                  onChange={(e) => setShippingNote(e.target.value)}
                  placeholder="Optional custom delivery note"
                />
              </div>

              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                />
                Product is Active
              </label>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={creating || updating}>
                  {creating || updating ? "Saving..." : "Save Product"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
