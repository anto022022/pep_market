import { PipelineStage, Types } from "mongoose";
import { ProductSpecificSortEnum } from "src/enum/liveProducts.enum";
import {
  productCategoryListQuery,
  productListQuery,
  productSearchListQuery,
  supplierListQuery,
} from "./liveProduct/productForm.interface";

export interface FilterQueryArrayInterface {
  key: string;
  title: string;
  type: string;
  value: any;
}

export interface PriceRangeFilter {
  maxPrice: number;
  minPrice: number;
}

export interface CategoryProductListPipelineParams {
  id: string | Types.ObjectId;
  skip: number;
  limitNumber: number;
  filterBy?: ProductSpecificSortEnum;
}
export interface ProductListPipelineParams {
  query?: productListQuery;
  skip: number;
  limitNumber: number;
}
export interface ProductListPipelineResult {
  dataQuery: PipelineStage[];
  countPipeline: PipelineStage[];
}
export interface SupplierListPipelineParams {
  query?: supplierListQuery;
  skip: number;
  limitNumber: number;
}
export interface SupplierListPipelineResult {
  dataQuery: PipelineStage[];
  countPipeline: PipelineStage[];
}

export interface productSearchListPipelineParams {
  query: productSearchListQuery;
  skip: number;
  limitNumber: number;
}

export interface ProductCategoryListPipelineParams{
  query?:productCategoryListQuery;
  skip: number;
  limitNumber: number;
}

export interface ProductCategoryListPipelineResult {
  dataQuery: PipelineStage[];
  countPipeline: PipelineStage[];
}
