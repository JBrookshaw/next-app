export interface ImageItem {
  large?: string | null;
  caption?: string | null;
  original?: string | null;
  thumb?: string | null;
}

export interface WantedItem {
  url?: string | null;
  reward_text?: string | null;
  details?: string | null;
  locations?: string[];
  eyes_raw?: string | null;
  scars_and_marks?: string | null;
  caution?: string | null;
  description?: string | null;
  hair?: string | null;
  reward_max?: number | null;
  reward_min?: number | null;
  aliases?: string[];
  subjects?: string[];
  uid?: string | null;
  additional_information?: string | null;
  pathId?: string | null;
  images?: ImageItem[] | null;
}

export interface WantedResponse {
  total: number;
  items: WantedItem[];
  page: number;
}
