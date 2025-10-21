import { Type } from "class-transformer";
import {
  IsArray,
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from "class-validator";
import {
  ProductSpecificSortEnum,
  RFQCategoryTypeEnum,
  SupplierSpecificSortEnum
} from "src/enum/liveProducts.enum";

export class ParamIdDto {
  @IsNotEmpty({ message: "Id param is required" })
  @IsMongoId({ message: "Invalid Id parameter" })
  _id: string;
}

export class UniqueIdDto {
  @IsNotEmpty({ message: "Id param is required" })
  @IsString({ message: "Invalid Id parameter" })
  _id: string;
}
export class CategoryProductListDto {
  filterBy?: ProductSpecificSortEnum;
  page: number;
  limit: number;
}
export class FiltersListDto {
  @IsNotEmpty({ message: "Filter type is required" })
  type: string;

  @IsOptional()
  mappedId: string;
}
export class LiveListDto {
  @IsOptional()
  @IsString()
  currencyCode?: string;

  @IsOptional()
  @IsMongoId({ message: "category_id must be a valid MongoID" })
  category_id: string;

  @IsOptional()
  @IsMongoId({ message: "subcategory_id must be a valid MongoID" })
  subcategory_id: string;

  @IsOptional()
  @IsMongoId({ message: "subcategory_id must be a valid MongoID" })
  productCategory_id: string;

  @IsOptional()
  @IsArray({ message: "filterBy must be an array" })
  filterBy?: string;

  @Type(() => Number)
  @IsNumber({}, { message: "page must be a number" })
  page: number;

  @Type(() => Number)
  @IsNumber({}, { message: "limit must be a number" })
  limit: number;
}
export class ProductListDto extends LiveListDto {
  @IsOptional()
  @IsEnum(ProductSpecificSortEnum, {
    message: "specificSort must be a valid enum value",
  })
  specificSort?: ProductSpecificSortEnum;

  @IsOptional()
  @IsString()
  productSearch?: string;

  @IsOptional()
  @IsMongoId({ message: "productOf must be a valid MongoID" })
  productOf?: string;
}
export class SupplierListDto extends LiveListDto {
  @IsOptional()
  @IsEnum(SupplierSpecificSortEnum, {
    message: "specificSort must be a valid enum value",
  })
  specificSort?: SupplierSpecificSortEnum;

  @IsOptional()
  @IsString()
  productSearch?: string;
}

export class FaqListDto {
  @IsNotEmpty({ message: 'Type required' })
  type: RFQCategoryTypeEnum;

  @IsNotEmpty({ message: 'categoryId is required' })
  categoryId: string;
}
// export class ProductListDto {
//   @IsOptional()
//   @IsString()
//   currencyCode?: string;

//   @IsOptional()
//   @IsMongoId({ message: "category_id must be a valid MongoID" })
//   category_id: string;

//   @IsOptional()
//   @IsMongoId({ message: "subcategory_id must be a valid MongoID" })
//   subcategory_id: string;

//   @IsOptional()
//   @IsMongoId({ message: "subcategory_id must be a valid MongoID" })
//   productCategory_id: string;

//   @IsOptional()
//   @IsEnum(ProductSpecificSortEnum, {
//     message: "specificSort must be a valid enum value",
//   })
//   specificSort?: ProductSpecificSortEnum;

//   @IsOptional()
//   @IsArray({ message: "filterBy must be an array" })
//   filterBy?: string;

//   @Type(() => Number)
//   @IsNumber({}, { message: "page must be a number" })
//   page: number;

//   @Type(() => Number)
//   @IsNumber({}, { message: "limit must be a number" })
//   limit: number;
// }

export class CurrencyDto {
  @IsOptional()
  @IsString()
  currencyCode: string;
}

export class SearchProductListDto {
  @IsNotEmpty({ message: "Search is required" })
  @IsString()
  search: string;

  @Type(() => Number)
  @IsNumber({}, { message: "page must be a number" })
  page: number;

  @Type(() => Number)
  @IsNumber({}, { message: "limit must be a number" })
  limit: number;
}

export class ProductCategoryDto{

  @IsOptional()
  @IsMongoId({ message: "subcategory_id must be a valid MongoID" })
  subcategory_id: string;

  @Type(() => Number)
  @IsNumber({}, { message: "page must be a number" })
  page: number;

  @Type(() => Number)
  @IsNumber({}, { message: "limit must be a number" })
  limit: number;
}
