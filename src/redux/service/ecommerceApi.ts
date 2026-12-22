/* eslint-disable @typescript-eslint/no-explicit-any */
import { baseApi } from "@/redux/api/baseApi";

export const ecommerceApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Categories & SubCategories
    getCategories: builder.query<any, boolean | void>({
      query: (includeInactive = false) =>
        `/categories?includeInactive=${Boolean(includeInactive)}`,
      providesTags: ["categories"],
    }),
    getNavCategories: builder.query<any, void>({
      query: () => "/categories/nav",
      providesTags: ["categories"],
    }),
    createCategory: builder.mutation<any, any>({
      query: (body) => ({ url: "/categories", method: "POST", body }),
      invalidatesTags: ["categories", "products"],
    }),
    updateCategory: builder.mutation<any, { id: string; body: any }>({
      query: ({ id, body }) => ({ url: `/categories/${id}`, method: "PATCH", body }),
      invalidatesTags: ["categories", "products"],
    }),
    deleteCategory: builder.mutation<any, string>({
      query: (id) => ({ url: `/categories/${id}`, method: "DELETE" }),
      invalidatesTags: ["categories"],
    }),
    getSubCategories: builder.query<any, { categoryId?: string; includeInactive?: boolean } | void>({
      query: (params) => ({
        url: "/categories/sub-categories",
        params: params || {},
      }),
      providesTags: ["categories"],
    }),
    createSubCategory: builder.mutation<any, any>({
      query: (body) => ({ url: "/categories/sub-categories", method: "POST", body }),
      invalidatesTags: ["categories", "products"],
    }),
    updateSubCategory: builder.mutation<any, { id: string; body: any }>({
      query: ({ id, body }) => ({
        url: `/categories/sub-categories/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["categories", "products"],
    }),
    deleteSubCategory: builder.mutation<any, string>({
      query: (id) => ({ url: `/categories/sub-categories/${id}`, method: "DELETE" }),
      invalidatesTags: ["categories"],
    }),

    // Products
    getProducts: builder.query<any, Record<string, any> | void>({
      query: (params) => ({ url: "/products", params: params || {} }),
      providesTags: ["products"],
    }),
    getTopSellingProducts: builder.query<any, number | void>({
      query: (limit = 3) => `/products/top-selling?limit=${limit}`,
      providesTags: ["products"],
    }),
    getProductDetail: builder.query<any, string>({
      query: (idOrSlug) => `/products/${idOrSlug}`,
      providesTags: ["products"],
    }),
    createProduct: builder.mutation<any, FormData>({
      query: (body) => ({ url: "/products", method: "POST", body }),
      invalidatesTags: ["products"],
    }),
    updateProduct: builder.mutation<any, { id: string; body: FormData }>({
      query: ({ id, body }) => ({ url: `/products/${id}`, method: "PATCH", body }),
      invalidatesTags: ["products"],
    }),
    deleteProduct: builder.mutation<any, string>({
      query: (id) => ({ url: `/products/${id}`, method: "DELETE" }),
      invalidatesTags: ["products"],
    }),

    // Orders
    createOrder: builder.mutation<any, any>({
      query: (body) => ({ url: "/orders", method: "POST", body }),
      invalidatesTags: ["orders", "products"],
    }),
    getMyOrders: builder.query<any, void>({
      query: () => "/orders/my-orders",
      providesTags: ["orders"],
    }),
    getOrderDetail: builder.query<any, string>({
      query: (id) => `/orders/${id}`,
      providesTags: ["orders"],
    }),
    cancelMyOrder: builder.mutation<any, string>({
      query: (id) => ({ url: `/orders/${id}/cancel`, method: "PATCH" }),
      invalidatesTags: ["orders", "products"],
    }),
    getAdminOrders: builder.query<any, Record<string, any> | void>({
      query: (params) => ({ url: "/orders", params: params || {} }),
      providesTags: ["orders"],
    }),
    updateOrderStatus: builder.mutation<any, { id: string; status: string }>({
      query: ({ id, status }) => ({
        url: `/orders/${id}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: ["orders", "products", "settings"],
    }),

    // Reviews
    getHomeReviews: builder.query<any, void>({
      query: () => "/reviews/home",
      providesTags: ["reviews"],
    }),
    getProductReviews: builder.query<any, string>({
      query: (productId) => `/reviews/product/${productId}`,
      providesTags: ["reviews"],
    }),
    createReview: builder.mutation<any, any>({
      query: (body) => ({ url: "/reviews", method: "POST", body }),
      invalidatesTags: ["reviews", "products"],
    }),
    getAdminReviews: builder.query<any, void>({
      query: () => "/reviews",
      providesTags: ["reviews"],
    }),
    toggleReviewHomeVisibility: builder.mutation<any, { id: string; showOnHome: boolean }>({
      query: ({ id, showOnHome }) => ({
        url: `/reviews/${id}/home-visibility`,
        method: "PATCH",
        body: { showOnHome },
      }),
      invalidatesTags: ["reviews"],
    }),
    deleteReview: builder.mutation<any, string>({
      query: (id) => ({ url: `/reviews/${id}`, method: "DELETE" }),
      invalidatesTags: ["reviews", "products"],
    }),

    // Banners
    getBanners: builder.query<any, boolean | void>({
      query: (includeInactive = false) =>
        `/banners?includeInactive=${Boolean(includeInactive)}`,
      providesTags: ["banners"],
    }),
    createBanner: builder.mutation<any, FormData>({
      query: (body) => ({ url: "/banners", method: "POST", body }),
      invalidatesTags: ["banners"],
    }),
    updateBanner: builder.mutation<any, { id: string; body: FormData }>({
      query: ({ id, body }) => ({ url: `/banners/${id}`, method: "PATCH", body }),
      invalidatesTags: ["banners"],
    }),
    deleteBanner: builder.mutation<any, string>({
      query: (id) => ({ url: `/banners/${id}`, method: "DELETE" }),
      invalidatesTags: ["banners"],
    }),

    // Settings & Analytics
    getSiteSettings: builder.query<any, void>({
      query: () => "/settings",
      providesTags: ["settings"],
    }),
    updateSiteSettings: builder.mutation<any, { insideDhakaCharge: number; outsideDhakaCharge: number }>({
      query: (body) => ({ url: "/settings", method: "PATCH", body }),
      invalidatesTags: ["settings"],
    }),
    getAdminAnalytics: builder.query<any, void>({
      query: () => "/settings/analytics",
      providesTags: ["orders", "products", "customers"],
    }),

    // User Dashboard, Addresses, Wishlist, Admin Customers & IP Blocking
    getUserDashboardStats: builder.query<any, void>({
      query: () => "/users/dashboard-stats",
      providesTags: ["orders"],
    }),
    updateMyProfile: builder.mutation<any, FormData | Record<string, any>>({
      query: (body) => ({ url: "/users/profile", method: "PATCH", body }),
      invalidatesTags: ["auth"],
    }),
    getMyAddresses: builder.query<any, void>({
      query: () => "/users/addresses",
      providesTags: ["addresses"],
    }),
    createAddress: builder.mutation<any, any>({
      query: (body) => ({ url: "/users/addresses", method: "POST", body }),
      invalidatesTags: ["addresses"],
    }),
    updateAddress: builder.mutation<any, { id: string; body: any }>({
      query: ({ id, body }) => ({ url: `/users/addresses/${id}`, method: "PATCH", body }),
      invalidatesTags: ["addresses"],
    }),
    deleteAddress: builder.mutation<any, string>({
      query: (id) => ({ url: `/users/addresses/${id}`, method: "DELETE" }),
      invalidatesTags: ["addresses"],
    }),
    getMyWishlist: builder.query<any, void>({
      query: () => "/users/wishlist",
      providesTags: ["wishlist"],
    }),
    toggleWishlistApi: builder.mutation<any, { productId: string }>({
      query: (body) => ({ url: "/users/wishlist/toggle", method: "POST", body }),
      invalidatesTags: ["wishlist"],
    }),
    getAdminCustomers: builder.query<any, string | void>({
      query: (search = "") =>
        `/users/admin/customers${search ? `?search=${encodeURIComponent(search)}` : ""}`,
      providesTags: ["customers"],
    }),
    updateCustomerStatus: builder.mutation<any, { id: string; status: string }>({
      query: ({ id, status }) => ({
        url: `/users/admin/customers/${id}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: ["customers"],
    }),
    deleteCustomer: builder.mutation<any, string>({
      query: (id) => ({ url: `/users/admin/customers/${id}`, method: "DELETE" }),
      invalidatesTags: ["customers"],
    }),
    changeCustomerPassword: builder.mutation<any, { id: string; newPassword: string }>({
      query: ({ id, newPassword }) => ({
        url: `/users/admin/customers/${id}/password`,
        method: "PATCH",
        body: { newPassword },
      }),
    }),
    getBlockedIps: builder.query<any, void>({
      query: () => "/users/admin/blocked-ips",
      providesTags: ["customers"],
    }),
    blockIp: builder.mutation<any, { ipAddress: string; deviceInfo?: string; reason?: string }>({
      query: (body) => ({ url: "/users/admin/blocked-ips", method: "POST", body }),
      invalidatesTags: ["customers"],
    }),
    unblockIp: builder.mutation<any, string>({
      query: (id) => ({ url: `/users/admin/blocked-ips/${id}`, method: "DELETE" }),
      invalidatesTags: ["customers"],
    }),
  }),
});

export const {
  useGetCategoriesQuery,
  useGetNavCategoriesQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
  useGetSubCategoriesQuery,
  useCreateSubCategoryMutation,
  useUpdateSubCategoryMutation,
  useDeleteSubCategoryMutation,
  useGetProductsQuery,
  useGetTopSellingProductsQuery,
  useGetProductDetailQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useCreateOrderMutation,
  useGetMyOrdersQuery,
  useGetOrderDetailQuery,
  useCancelMyOrderMutation,
  useGetAdminOrdersQuery,
  useUpdateOrderStatusMutation,
  useGetHomeReviewsQuery,
  useGetProductReviewsQuery,
  useCreateReviewMutation,
  useGetAdminReviewsQuery,
  useToggleReviewHomeVisibilityMutation,
  useDeleteReviewMutation,
  useGetBannersQuery,
  useCreateBannerMutation,
  useUpdateBannerMutation,
  useDeleteBannerMutation,
  useGetSiteSettingsQuery,
  useUpdateSiteSettingsMutation,
  useGetAdminAnalyticsQuery,
  useGetUserDashboardStatsQuery,
  useUpdateMyProfileMutation,
  useGetMyAddressesQuery,
  useCreateAddressMutation,
  useUpdateAddressMutation,
  useDeleteAddressMutation,
  useGetMyWishlistQuery,
  useToggleWishlistApiMutation,
  useGetAdminCustomersQuery,
  useUpdateCustomerStatusMutation,
  useDeleteCustomerMutation,
  useChangeCustomerPasswordMutation,
  useGetBlockedIpsQuery,
  useBlockIpMutation,
  useUnblockIpMutation,
} = ecommerceApi;
