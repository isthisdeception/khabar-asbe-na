import type {
  FoodCategory,
  FoodItem,
  FoodDetail,
  DealItem,
  PublicStats,
  RecipeItem,
  RecipeDetail,
  ArticleItem,
  ArticleDetail,
  PaginatedResponse,
  CreateOrderPayload,
  CreateOrderResponse,
  OrderStatusResponse,
  PaymentMethod,
  ContributionSummary,
  SubmitPaymentPayload,
  SubmitPaymentResponse,
  LeaderboardResponse,
  TransparencyStats,
} from '../types/api';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/v1';

export class ApiError extends Error {
  status: number;
  data?: unknown;

  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

async function apiRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  try {
    const res = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...options.headers,
      },
    });

    if (!res.ok) {
      let errData: Record<string, unknown> | null = null;
      try {
        errData = await res.json();
      } catch {
        errData = null;
      }
      let message =
        res.status === 404
          ? 'তথ্য পাওয়া যায়নি।'
          : res.status >= 500
          ? 'সার্ভারে অভ্যন্তরীণ ত্রুটি হয়েছে। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।'
          : 'অনুরোধটি সম্পন্ন করা সম্ভব হয়নি।';

      if (errData && typeof errData === 'object' && typeof errData.error === 'string') {
        message = errData.error;
      }

      throw new ApiError(message, res.status, errData);
    }

    return (await res.json()) as T;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(
      'সার্ভারের সাথে সংযোগ স্থাপন করা যাচ্ছে না। অনুগ্রহ করে ইন্টারনেট ও ব্যাকএন্ড সংযোগ পরীক্ষা করুন।',
      0
    );
  }
}

export const api = {
  /**
   * Get all active food categories
   */
  async getCategories(): Promise<FoodCategory[]> {
    return apiRequest<FoodCategory[]>('/categories/');
  },

  /**
   * Get foods list with optional filtering, search, sorting and pagination
   */
  async getFoods(params?: {
    category?: string;
    is_drink?: boolean;
    is_featured?: boolean;
    is_trending?: boolean;
    is_vegetarian?: boolean;
    spice_level?: string;
    search?: string;
    sort?: string;
    page?: number;
    page_size?: number;
  }): Promise<PaginatedResponse<FoodItem>> {
    const query = new URLSearchParams();
    if (params) {
      if (params.category && params.category !== 'all') query.set('category', params.category);
      if (params.is_drink !== undefined) query.set('is_drink', String(params.is_drink));
      if (params.is_featured !== undefined) query.set('is_featured', String(params.is_featured));
      if (params.is_trending !== undefined) query.set('is_trending', String(params.is_trending));
      if (params.is_vegetarian !== undefined) query.set('is_vegetarian', String(params.is_vegetarian));
      if (params.spice_level) query.set('spice_level', params.spice_level);
      if (params.search) query.set('search', params.search);
      if (params.sort) query.set('sort', params.sort);
      if (params.page) query.set('page', String(params.page));
      if (params.page_size) query.set('page_size', String(params.page_size));
    }
    const qs = query.toString();
    return apiRequest<PaginatedResponse<FoodItem>>(`/foods/${qs ? `?${qs}` : ''}`);
  },

  /**
   * Get food item detail by slug
   */
  async getFoodDetail(slug: string): Promise<FoodDetail> {
    return apiRequest<FoodDetail>(`/foods/${slug}/`);
  },

  /**
   * Get active deals with live countdown
   */
  async getActiveDeals(): Promise<DealItem[]> {
    return apiRequest<DealItem[]>('/deals/active/');
  },

  /**
   * Get safe public stats (aggregate counts)
   */
  async getPublicStats(): Promise<PublicStats> {
    return apiRequest<PublicStats>('/stats/public/');
  },

  /**
   * Get recipes list
   */
  async getRecipes(params?: {
    difficulty?: string;
    search?: string;
    page?: number;
    page_size?: number;
  }): Promise<PaginatedResponse<RecipeItem>> {
    const query = new URLSearchParams();
    if (params) {
      if (params.difficulty) query.set('difficulty', params.difficulty);
      if (params.search) query.set('search', params.search);
      if (params.page) query.set('page', String(params.page));
      if (params.page_size) query.set('page_size', String(params.page_size));
    }
    const qs = query.toString();
    return apiRequest<PaginatedResponse<RecipeItem>>(`/recipes/${qs ? `?${qs}` : ''}`);
  },

  /**
   * Get single recipe detail by slug
   */
  async getRecipeDetail(slug: string): Promise<RecipeDetail> {
    return apiRequest<RecipeDetail>(`/recipes/${slug}/`);
  },

  /**
   * Get blog articles list
   */
  async getArticles(params?: {
    search?: string;
    page?: number;
    page_size?: number;
  }): Promise<PaginatedResponse<ArticleItem>> {
    const query = new URLSearchParams();
    if (params) {
      if (params.search) query.set('search', params.search);
      if (params.page) query.set('page', String(params.page));
      if (params.page_size) query.set('page_size', String(params.page_size));
    }
    const qs = query.toString();
    return apiRequest<PaginatedResponse<ArticleItem>>(`/articles/${qs ? `?${qs}` : ''}`);
  },

  /**
   * Get single blog article detail by slug
   */
  async getArticleDetail(slug: string): Promise<ArticleDetail> {
    return apiRequest<ArticleDetail>(`/articles/${slug}/`);
  },

  /**
   * Submit simulated order and receive public tracking order code
   */
  async createOrder(payload: CreateOrderPayload): Promise<CreateOrderResponse> {
    return apiRequest<CreateOrderResponse>('/orders/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  /**
   * Get safe simulated tracking order status
   */
  async getOrderStatus(publicOrderCode: string): Promise<OrderStatusResponse> {
    return apiRequest<OrderStatusResponse>(`/orders/${publicOrderCode}/status/`);
  },

  /**
   * Optionally advance or update simulation status
   */
  async updateOrderStatus(publicOrderCode: string, simulationStatus: string): Promise<OrderStatusResponse> {
    return apiRequest<OrderStatusResponse>(`/orders/${publicOrderCode}/status/`, {
      method: 'PATCH',
      body: JSON.stringify({ simulation_status: simulationStatus }),
    });
  },

  /**
   * Fetch active public payment methods
   */
  async getPaymentMethods(): Promise<PaymentMethod[]> {
    return apiRequest<PaymentMethod[]>('/contributions/payment-methods/');
  },

  /**
   * Get safe contribution status by public code
   */
  async getContribution(publicCode: string): Promise<ContributionSummary> {
    return apiRequest<ContributionSummary>(`/contributions/${publicCode}/`);
  },

  /**
   * Submit manual Send Money payment details for verification
   */
  async submitContributionPayment(
    publicCode: string,
    payload: SubmitPaymentPayload
  ): Promise<SubmitPaymentResponse> {
    return apiRequest<SubmitPaymentResponse>(`/contributions/${publicCode}/submit-payment/`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  /**
   * Fetch public leaderboard data
   */
  async getLeaderboard(
    sort: 'highest' | 'recent' = 'highest',
    timeframe: 'all' | 'month' = 'all',
    tab: 'orders' | 'contributions' = 'contributions'
  ): Promise<LeaderboardResponse> {
    const query = new URLSearchParams({ sort, timeframe, tab });
    return apiRequest<LeaderboardResponse>(`/contributions/leaderboard/?${query.toString()}`);
  },

  /**
   * Fetch public donation transparency statistics and records
   */
  async getTransparencyData(): Promise<TransparencyStats> {
    return apiRequest<TransparencyStats>('/contributions/transparency/');
  },
};

