"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Trash2, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  useCreateCategoryMutation,
  useCreateSubCategoryMutation,
  useDeleteCategoryMutation,
  useDeleteSubCategoryMutation,
  useGetCategoriesQuery,
  useGetSubCategoriesQuery,
  useUpdateCategoryMutation,
  useUpdateSubCategoryMutation,
} from "@/redux/service/ecommerceApi";

interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
  showInNav: boolean;
}

interface SubCategoryRow {
  id: string;
  name: string;
  slug: string;
  categoryId: string;
  isActive: boolean;
  showInNav: boolean;
  category?: { id: string; name: string };
}

export default function AdminCategoriesPage() {
  const { data: catRes } = useGetCategoriesQuery(true);
  const { data: subRes } = useGetSubCategoriesQuery({ includeInactive: true });

  const [createCategory] = useCreateCategoryMutation();
  const [updateCategory] = useUpdateCategoryMutation();
  const [deleteCategory] = useDeleteCategoryMutation();

  const [createSubCategory] = useCreateSubCategoryMutation();
  const [updateSubCategory] = useUpdateSubCategoryMutation();
  const [deleteSubCategory] = useDeleteSubCategoryMutation();

  const categories: CategoryRow[] = catRes?.data || [];
  const subCategories: SubCategoryRow[] = subRes?.data || [];

  // Category Form
  const [catName, setCatName] = useState("");
  const [catShowInNav, setCatShowInNav] = useState(false);
  const [editingCat, setEditingCat] = useState<CategoryRow | null>(null);

  // SubCategory Form
  const [subName, setSubName] = useState("");
  const [subParentId, setSubParentId] = useState("");
  const [subShowInNav, setSubShowInNav] = useState(false);
  const [editingSub, setEditingSub] = useState<SubCategoryRow | null>(null);

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingCat) {
        await updateCategory({
          id: editingCat.id,
          body: { name: catName, showInNav: catShowInNav },
        }).unwrap();
        toast.success("Category updated");
        setEditingCat(null);
      } else {
        await createCategory({ name: catName, showInNav: catShowInNav }).unwrap();
        toast.success("Category created");
      }
      setCatName("");
      setCatShowInNav(false);
    } catch (err: unknown) {
      toast.error(
        (err as { data?: { message?: string } })?.data?.message ||
          "Failed to save category",
      );
    }
  };

  const handleSaveSubCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const parentId = subParentId || categories[0]?.id;
    if (!parentId) {
      toast.error("Please create a main category first");
      return;
    }
    try {
      if (editingSub) {
        await updateSubCategory({
          id: editingSub.id,
          body: {
            name: subName,
            categoryId: parentId,
            showInNav: subShowInNav,
          },
        }).unwrap();
        toast.success("Sub-category updated");
        setEditingSub(null);
      } else {
        await createSubCategory({
          name: subName,
          categoryId: parentId,
          showInNav: subShowInNav,
        }).unwrap();
        toast.success("Sub-category created");
      }
      setSubName("");
      setSubShowInNav(false);
    } catch (err: unknown) {
      toast.error(
        (err as { data?: { message?: string } })?.data?.message ||
          "Failed to save sub-category",
      );
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Categories &amp; Sub-Categories
        </h1>
        <p className="text-sm text-gray-500">
          Manage categories (e.g. Women) and sub-categories (e.g. Three Piece, Two Piece) and navbar visibility
        </p>
      </div>

      <Tabs defaultValue="categories" className="w-full">
        <TabsList>
          <TabsTrigger value="categories">Categories</TabsTrigger>
          <TabsTrigger value="subcategories">Sub-Categories</TabsTrigger>
        </TabsList>

        {/* Categories Tab */}
        <TabsContent value="categories" className="mt-6 space-y-6">
          <form
            onSubmit={handleSaveCategory}
            className="bg-white border border-gray-200 rounded-xl p-5 flex flex-wrap items-center gap-4"
          >
            <Input
              required
              placeholder="Category Name (e.g. Women)"
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              className="max-w-xs"
            />
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={catShowInNav}
                onChange={(e) => setCatShowInNav(e.target.checked)}
              />
              Add to Navbar
            </label>
            <Button type="submit">
              {editingCat ? "Update Category" : "Add Category"}
            </Button>
            {editingCat && (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setEditingCat(null);
                  setCatName("");
                  setCatShowInNav(false);
                }}
              >
                Cancel
              </Button>
            )}
          </form>

          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Show in Navbar</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {categories.map((c) => (
                  <tr key={c.id}>
                    <td className="px-4 py-3 font-semibold">{c.name}</td>
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={c.showInNav}
                        onChange={() =>
                          updateCategory({
                            id: c.id,
                            body: { showInNav: !c.showInNav },
                          })
                        }
                        className="cursor-pointer"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() =>
                          updateCategory({
                            id: c.id,
                            body: { isActive: !c.isActive },
                          })
                        }
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                          c.isActive
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-gray-200 text-gray-600"
                        }`}
                      >
                        {c.isActive ? "Active" : "Inactive"}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCat(c);
                          setCatName(c.name);
                          setCatShowInNav(c.showInNav);
                        }}
                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          deleteCategory(c.id)
                            .unwrap()
                            .then(() => toast.success("Deleted"))
                            .catch((err: { data?: { message?: string } }) =>
                              toast.error(err?.data?.message || "Cannot delete"),
                            )
                        }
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
        </TabsContent>

        {/* SubCategories Tab */}
        <TabsContent value="subcategories" className="mt-6 space-y-6">
          <form
            onSubmit={handleSaveSubCategory}
            className="bg-white border border-gray-200 rounded-xl p-5 flex flex-wrap items-center gap-4"
          >
            <select
              value={subParentId || categories[0]?.id || ""}
              onChange={(e) => setSubParentId(e.target.value)}
              className="rounded-md border border-gray-300 px-3 py-2 text-sm"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <Input
              required
              placeholder="Sub-Category (e.g. Three Piece)"
              value={subName}
              onChange={(e) => setSubName(e.target.value)}
              className="max-w-xs"
            />
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={subShowInNav}
                onChange={(e) => setSubShowInNav(e.target.checked)}
              />
              Add to Navbar
            </label>
            <Button type="submit">
              {editingSub ? "Update Sub-Category" : "Add Sub-Category"}
            </Button>
            {editingSub && (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setEditingSub(null);
                  setSubName("");
                  setSubShowInNav(false);
                }}
              >
                Cancel
              </Button>
            )}
          </form>

          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-3">Sub-Category</th>
                  <th className="px-4 py-3">Parent Category</th>
                  <th className="px-4 py-3">Show in Navbar</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {subCategories.map((s) => (
                  <tr key={s.id}>
                    <td className="px-4 py-3 font-semibold">{s.name}</td>
                    <td className="px-4 py-3 text-gray-600">
                      {s.category?.name}
                    </td>
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={s.showInNav}
                        onChange={() =>
                          updateSubCategory({
                            id: s.id,
                            body: { showInNav: !s.showInNav },
                          })
                        }
                        className="cursor-pointer"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() =>
                          updateSubCategory({
                            id: s.id,
                            body: { isActive: !s.isActive },
                          })
                        }
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                          s.isActive
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-gray-200 text-gray-600"
                        }`}
                      >
                        {s.isActive ? "Active" : "Inactive"}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingSub(s);
                          setSubName(s.name);
                          setSubParentId(s.categoryId);
                          setSubShowInNav(s.showInNav);
                        }}
                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          deleteSubCategory(s.id)
                            .unwrap()
                            .then(() => toast.success("Deleted"))
                            .catch((err: { data?: { message?: string } }) =>
                              toast.error(err?.data?.message || "Cannot delete"),
                            )
                        }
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
        </TabsContent>
      </Tabs>
    </div>
  );
}
