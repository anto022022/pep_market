/**
 * CatalogCUpdateDTO
 * --------------------------------------------------------------
 * Created by   : Rahulkrishnan R.
 * Created on   : August 7, 2025
 */
// -------------------------------------------
// Class Transformer (for nested object mapping)
// -------------------------------------------
import { Type } from "class-transformer";

// -------------------------------------------
// Class Validator Decorators (for request validation)
// -------------------------------------------
import {
  IsNotEmpty,
  IsEnum,
  IsOptional,
  IsString,
  IsMongoId,
  IsArray,
  IsObject,
  ValidateNested,
  ValidateIf,
} from "class-validator";

export enum CatalogStatus {
  PENDING = "pending",
  APPROVED = "approved",
  REJECTED = "rejected",
}

class CatalogStageDto {
  @IsString()
  @IsOptional()
  homepage: string;

  @IsString()
  @IsOptional()
  products: string;
}

export class Category {
  @ValidateIf((obj, value) => value !== undefined)
  @IsNotEmpty({
    message: "Sub Category ID is required",
    context: { errorCode: 1001 },
  })
  @IsMongoId({ message: "Invalid Sub Category Id" })
  _id: string;

  @ValidateIf((obj, value) => value !== undefined)
  @IsNotEmpty({ message: "Sub Category name is required" })
  name: string;

  @IsNotEmpty({ message: "Category unique is required" })
  uniqueId: string;
}
export class UpdateCatalogDto {
  @IsNotEmpty()
  @IsString()
  @IsOptional()
  ownerName?: string;

  @IsNotEmpty()
  @IsString()
  @IsOptional()
  businessType?: string;

  @IsNotEmpty()
  @IsString()
  @IsOptional()
  businessTypeSpecific?: string[];

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => Category)
  industry?: Category;

  @IsOptional()
  @IsEnum(CatalogStatus)
  status?: CatalogStatus;

  @IsOptional()
  @IsArray()
  productIds?: string[];

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => CatalogStageDto)
  catalogStage?: CatalogStageDto;
}

export class SubdomainDto {
  @IsNotEmpty({ message: "Subdomain name is required" })
  @IsString()
  subDomain: string;
}
