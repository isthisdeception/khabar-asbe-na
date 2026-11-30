export interface FoodCategory {
  id: number;
  name_bn: string;
  slug: string;
  description_bn: string;
  sort_order: number;
  is_active: boolean;
  foods_count: number;
}

export interface FoodOption {
  id: number;
  group_name_bn: string;
  option_name_bn: string;
  extra_price_bdt: number;
  sort_order: number;
  is_active: boolean;
}

export interface FoodItem {
  id: number;
  category: number;
  category_name_bn: string;
  category_slug: string;
  name_bn: string;
  slug: string;
  short_description_bn: string;
  price_bdt: number;
  image_url: string;
  image_alt_bn: string;
  tags: string[];
  spice_level: string;
  is_vegetarian: boolean;
  is_drink: boolean;
  is_featured: boolean;
  is_trending: boolean;
  is_active: boolean;
}

export interface FoodDetail extends FoodItem {
  description_bn: string;
  customization_schema: Record<string, unknown>;
  options: FoodOption[];
  created_at: string;
  updated_at: string;
}

export interface DealItem {
  id: number;
  title_bn: string;
  caption_bn: string;
  food: number;
  food_name_bn: string;
  food_slug: string;
  discount_percent: number;
  original_price_bdt: number;
  discounted_price_bdt: number;
  starts_at: string;
  ends_at: string;
  remaining_seconds: number;
  is_active: boolean;
  sort_order: number;
}

export interface PublicStats {
  total_simulated_orders: number;
  total_foods: number;
  total_categories: number;
  total_recipes: number;
  total_visitors?: number;
  total_page_views?: number;
  message_bn: string;
}

export interface VisitResponse {
  counted: boolean;
  total_visitors: number;
  total_page_views: number;
}

export interface RootLayoutOutletContext {
  visitorCount: number | null;
}

export interface RecipeItem {
  id: number;
  food?: number | null;
  food_name_bn?: string;
  food_slug?: string;
  title_bn: string;
  slug: string;
  summary_bn: string;
  difficulty_bn: string;
  prep_minutes: number;
  cook_minutes: number;
  servings: number;
  image_url: string;
  image_alt_bn: string;
  tags: string[];
  is_published: boolean;
}

export interface RecipeDetail extends RecipeItem {
  ingredients: string[];
  steps: string[];
  created_at: string;
  updated_at: string;
}

export interface ArticleItem {
  id: number;
  title_bn: string;
  slug: string;
  summary_bn: string;
  cover_image: string;
  cover_alt_bn: string;
  reading_minutes: number;
  published_at: string;
}

export interface ArticleDetail extends ArticleItem {
  body_bn: string;
  created_at: string;
  updated_at: string;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface OrderItemInput {
  food_id: number;
  quantity: number;
  selected_options?: Array<{ id?: number } | number | Record<string, unknown>>;
}

export interface CreateOrderPayload {
  customer_name?: string;
  customer_phone?: string;
  district?: string;
  area?: string;
  consent_given?: boolean;
  anonymous_session_id?: string;
  items: OrderItemInput[];
  contribution_option?: 'zero' | 'one' | 'custom';
  contribution_amount?: number;
  consent_leaderboard?: boolean;
  public_name?: string;
  is_anonymous?: boolean;
  payment_method_code?: string;
  transaction_id?: string;
  donor_note?: string;
  website?: string;
  client_render_time?: string;
  turnstile_token?: string;
}

export interface CreateOrderResponse {
  public_order_code: string;
  pseudonym?: string;
  status: string;
  status_display_bn: string;
  display_total_bdt: number;
  item_count: number;
  items_summary: Array<{
    food_name_bn: string;
    quantity: number;
    unit_price_bdt: number;
    line_total_bdt: number;
    image_url?: string;
  }>;
  track_url: string;
  is_simulator: boolean;
  disclaimer_bn: string;
  contribution?: ContributionSummary | null;
  is_donation_eligible?: boolean;
  donation_amount_bdt?: number;
  donation_credited_reason?: string;
  donation_message_bn?: string;
  next_donation_available_in_seconds?: number;
  created_at: string;
}

export interface OrderStatusTimelineStep {
  key: string;
  label_bn: string;
  completed: boolean;
  is_current: boolean;
}

export interface RiderJokeItem {
  id: number;
  title_bn: string;
  dialogue_bn: string;
  event_type: string;
  event_type_display_bn: string;
  delay_minutes: number;
}

export interface OrderStatusItem {
  food_name_bn: string;
  quantity: number;
  unit_price_bdt: number;
  line_total_bdt: number;
  selected_options: Array<Record<string, unknown>>;
  image_url?: string;
}

export interface OrderStatusResponse {
  public_order_code: string;
  pseudonym?: string;
  status: string;
  status_display_bn: string;
  display_total_bdt: number;
  created_at: string;
  items: OrderStatusItem[];
  timeline: OrderStatusTimelineStep[];
  rider_jokes: RiderJokeItem[];
  disclaimer_bn: string;
  contribution?: ContributionSummary | null;
}

export type ContributionStatus =
  | 'AWAITING_PAYMENT'
  | 'PENDING_VERIFICATION'
  | 'VERIFIED'
  | 'REJECTED'
  | 'CANCELLED';

export interface PaymentMethod {
  code: string;
  name_bn: string;
  recipient_number: string;
  instructions_bn: string;
  is_active: boolean;
  sort_order: number;
}

export interface ContributionSummary {
  public_code: string;
  order_code?: string;
  amount_bdt: number;
  status: ContributionStatus;
  status_display_bn: string;
  payment_method_code?: string;
  payment_method_name?: string;
  transaction_id?: string;
  rejection_reason_bn?: string;
  consent_leaderboard: boolean;
  public_name?: string;
  submitted_at?: string | null;
  verified_at?: string | null;
  created_at?: string;
}

export interface SubmitPaymentPayload {
  payment_method: string;
  transaction_id: string;
  sender_phone?: string;
  public_name?: string;
  is_anonymous?: boolean;
  donor_note?: string;
  consent_leaderboard?: boolean;
}

export interface SubmitPaymentResponse {
  message_bn: string;
  contribution: ContributionSummary;
}

export interface LeaderboardEntry {
  rank: number;
  display_name: string;
  total_amount_bdt: number;
  donation_amount_bdt?: number;
  is_donation_eligible?: boolean;
  items_summary?: string;
  contribution_count: number;
  order_count?: number;
  is_podium: boolean;
  donor_note?: string;
  district?: string;
  verified_at?: string | null;
}

export interface LeaderboardResponse {
  tab?: 'orders' | 'contributions';
  sort?: 'highest' | 'recent';
  timeframe: 'all' | 'month';
  total_count?: number;
  total_contributors: number;
  total_verified_amount_bdt: number;
  total_orders_count?: number;
  total_credited_orders_count?: number;
  total_donation_amount_bdt?: number;
  donation_per_order_bdt?: number;
  podium: LeaderboardEntry[];
  rankings: LeaderboardEntry[];
}

export interface DonationRecord {
  id: number;
  amount_bdt: number;
  donation_date: string;
  recipient_organization_bn: string;
  purpose_bn: string;
  description_bn: string;
  evidence_url?: string;
}

export interface TransparencyStats {
  total_collected_bdt: number;
  total_donated_bdt: number;
  remaining_to_donate_bdt: number;
  total_verified_contributions_count: number;
  total_orders_count?: number;
  total_credited_orders_count?: number;
  donation_per_order_bdt?: number;
  total_creator_pledged_bdt?: number;
  donations: DonationRecord[];
}

