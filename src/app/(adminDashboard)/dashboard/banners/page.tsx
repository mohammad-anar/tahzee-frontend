"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getImageUrl } from "@/redux/api/baseApi";
import {
  useCreateBannerMutation,
  useDeleteBannerMutation,
  useGetBannersQuery,
  useGetProductsQuery,
  useUpdateBannerMutation,
} from "@/redux/service/ecommerceApi";

interface BannerRow {
  id: string;
  image: string;
  link?: string | null;
  isActive: boolean;
  sortOrder: number;
}

interface ProductOption {
  id: string;
  title: string;
  slug: string;
}

export default function AdminBannersPage() {
  const { data: bannersRes, isLoading } = useGetBannersQuery(true);
  const { data: productsRes } = useGetProductsQuery({
    page: 1,
    limit: 50,
    includeInactive: true,
  });

  const [createBanner, { isLoading: creating }] = useCreateBannerMutation();
  const [updateBanner, { isLoading: updating }] = useUpdateBannerMutation();
  const [deleteBanner] = useDeleteBannerMutation();

  const banners: BannerRow[] = bannersRes?.data || [];
  const products: ProductOption[] = productsRes?.data || [];

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<BannerRow | null>(null);
  const [link, setLink] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [isActive, setIsActive] = useState(true);
  const [imageFile, setImageFile] = useState<File | null>(null);

  const openCreate = () => {
    setEditing(null);
    setLink(products[0] ? `/products/${products[0].slug || products[0].id}` : "");
    setSortOrder("0");
    setIsActive(true);
    setImageFile(null);
    setModalOpen(true);
  };

  const openEdit = (b: BannerRow) => {
    setEditing(b);
    setLink(b.link || "");
    setSortOrder(String(b.sortOrder || 0));
    setIsActive(b.isActive);
    setImageFile(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing && !imageFile) {
      toast.error("Banner image is required");
      return;
    }

    const fd = new FormData();
    fd.append("link", link);
    fd.append("sortOrder", sortOrder);
    fd.append("isActive", String(isActive));
    if (imageFile) fd.append("bannerImage", imageFile);

    try {
      if (editing) {
        await updateBanner({ id: editing.id, body: fd }).unwrap();
        toast.success("Banner updated");
      } else {
        await createBanner(fd).unwrap();
        toast.success("Banner created");
      }
      setModalOpen(false);
    } catch {
      toast.error("Failed to save banner");
    }
  };

  const getLinkedProductTitle = (bannerLink?: string | null) => {
    if (!bannerLink) return "No product linked";
    const found = products.find(
      (p) => `/products/${p.slug}` === bannerLink || `/products/${p.id}` === bannerLink,
    );
    return found ? `Linked: ${found.title}` : `Link: ${bannerLink}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Hero Banners</h1>
          <p className="text-sm text-gray-500">
            Upload banner images and link each banner to a product (1 active banner = static, &gt;1 = Swiper slider)
          </p>
        </div>
        <Button onClick={openCreate} className="gap-2">
          <Plus className="w-4 h-4" />
          Add Banner
        </Button>
      </div>

      {isLoading ? (
        <div className="p-8 text-center text-gray-400">Loading banners...</div>
      ) : banners.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-10 text-center text-gray-500">
          No banners uploaded yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {banners.map((b) => (
            <div
              key={b.id}
              className="bg-white border border-gray-200 rounded-xl overflow-hidden"
            >
              <img
                src={getImageUrl(b.image)}
                alt="Banner"
                className="w-full h-48 object-cover"
              />
              <div className="p-4 flex items-center justify-between gap-3">
                <p className="text-xs font-medium text-gray-600 truncate">
                  {getLinkedProductTitle(b.link)}
                </p>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      const fd = new FormData();
                      fd.append("isActive", String(!b.isActive));
                      updateBanner({ id: b.id, body: fd });
                    }}
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                      b.isActive
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-gray-200 text-gray-600"
                    }`}
                  >
                    {b.isActive ? "Active" : "Inactive"}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(b)}
                    className="p-1.5 text-blue-600 hover:bg-blue-50 rounded cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      deleteBanner(b.id)
                        .unwrap()
                        .then(() => toast.success("Deleted"))
                    }
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-2">
              <h2 className="text-lg font-bold">
                {editing ? "Edit Banner" : "Add Banner"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold">
                  Banner Image {!editing && "*"}
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                  className="block w-full text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold">
                  Link to Product
                </label>
                <select
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm bg-white"
                >
                  <option value="">No product link</option>
                  {products.map((p) => {
                    const productUrl = `/products/${p.slug || p.id}`;
                    return (
                      <option key={p.id} value={productUrl}>
                        {p.title}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold">Sort Order</label>
                <Input
                  type="number"
                  placeholder="Sort Order"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                />
              </div>

              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                />
                Active
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={creating || updating}>
                  {creating || updating ? "Saving..." : "Save Banner"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
