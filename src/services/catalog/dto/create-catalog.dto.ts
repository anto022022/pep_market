/**
 * CatalogCreateDTO
 * --------------------------------------------------------------
 * Created by   : Rahulkrishnan R.
 * Created on   : August 7, 2025
 */

// -------------------------------------------
// Transformation Utilities
// -------------------------------------------
import { Type } from "class-transformer";

// -------------------------------------------
// Mongoose Types
// -------------------------------------------

// -------------------------------------------
// Class-Validator Decorators
// -------------------------------------------
import {
  IsArray,
  IsEmail,
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
  ValidateIf,
  ValidateNested,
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
export class CreateCatalogDto {
  // @IsString()
  // userId?: string;

  @IsNotEmpty()
  @IsString()
  ownerName: string;

  @IsNotEmpty()
  @IsString()
  businessType: string;

  @IsNotEmpty()
  @IsString()
  businessTypeSpecific: string[];

  // @IsNotEmpty()
  // @IsString()
  // industry: string;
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
  @IsString()
  subDomain?: string;

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => CatalogStageDto)
  catalogStage?: CatalogStageDto;
}
export class CountryOfOriginDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  code: string;
}

export class PhoneNumberDto {
  @IsString()
  countryCode: string;

  @IsString()
  number: string;
}

export class EnquiryCreateDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsEmail()
  email: string;

  @IsNotEmpty()
  mobile: PhoneNumberDto;

  @IsNotEmpty()
  country: CountryOfOriginDto;

  @IsNotEmpty()
  @IsString()
  @MaxLength(5000)
  message: string;
}
