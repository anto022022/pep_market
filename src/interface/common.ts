import { User } from "src/schema/user.schema";
import { Types } from "mongoose";

export enum StageStatus {
  COMPLETED = "completed",
  ACTIVE = "active",
  PENDING = "pending",
}

export enum ItemStatus {
  PENDING = "pending",
  LIVE = "live",
  RETRACTED = "retracted",
}

export interface GlobalPayload<
  P = Record<string, any | Types.ObjectId>, // Type for params
  Q = Record<string, any>, // Type for query
  D = any, // Type for data
  O = any,
> {
  body?: D; // Request body
  param?: P; // URL params
  query?: Q; // Query parameters
  user?: User; // Authentication info
  other?: O | { stage: any }; // Authentication info
}

export interface MongoId {
  _id: Types.ObjectId | string;
}

export interface FetchList {
  sort_by?: string;
  order?: number;
  search?: string;
  page?: number;
  limit?: number;
  status?: string;
}

export interface AiQueryDTO {
  page: string;
}

export interface AiDescriptionBody {
  lan: string;
  max_length: number;
}
