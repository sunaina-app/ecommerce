import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { plainToInstance, Transform, Type } from "class-transformer";
import { Allow, IsArray, IsBoolean, IsMongoId, IsNotEmpty, IsNumber, IsOptional, IsString, Length, Min, ValidateNested } from "class-validator";
import { ProductAttributeDto } from "./product-attribute.dto";
import { ProductVariantDto } from "./product-variant.dto";

export class ProductDto {

    @IsString()
    @IsNotEmpty()
    @Length(3, 50, { message: 'Name must be between 3 and 50 characters long' })
    @ApiProperty({
        example: "mango",
        description: 'Product Name'
    })
    name!: string;

    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    @Min(0)
    @ApiPropertyOptional({
        example: 6,
        description: 'Product Quantity'
    })
    quantity!: number;

    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    @Min(0)
    @ApiPropertyOptional({
        example: 78,
        description: 'Product price'
    })
    price?: number;

    @Allow()
    @ApiPropertyOptional({ type: 'array', items: { type: 'string', format: 'binary' } })
    image?: any[];

    @IsNotEmpty()
    @IsMongoId()
    @ApiProperty({
        example: "6jkhkh82q88333838jhd9294",
        description: 'Product category'
    })
    category!: string;

    @IsOptional()
    @IsBoolean()
    @Transform(({ obj }) => obj.hasVariants === 'true' || obj.hasVariants === true)
    @ApiPropertyOptional({ example: true })
    hasVariants?: boolean;

    @IsOptional()
    @Transform(({ value }) => {
        try {
            return plainToInstance(ProductAttributeDto, JSON.parse(`[${value}]`).flat());
        } catch {
            return value;
        }
    })
    @IsArray()
    @ValidateNested({ each: true })
    @ApiPropertyOptional({ type: [ProductAttributeDto] })
    attributes?: ProductAttributeDto[];

    @Allow()
    @ApiPropertyOptional({ type: 'array', items: { type: 'string', format: 'binary' } })
    attributeImages?: any[];

    @IsOptional()
    @Transform(({ value }) => {
        try {
            return plainToInstance(ProductVariantDto, JSON.parse(`[${value}]`).flat());
        } catch {
            return value;
        }
    })
    @IsArray()
    @ValidateNested({ each: true })
    @ApiPropertyOptional({ type: [ProductVariantDto] })
    variants?: ProductVariantDto[];
}

export class UpdateProductDto {

    @IsString()
    @IsOptional()
    @Length(3, 50)
    @Transform(({ value }) => value === '' ? undefined : value)
    @ApiPropertyOptional({
        example: "mango",
        description: 'Product Name'
    })
    name?: string;

    @IsNumber()
    @IsOptional()
    @Min(0)
    @Transform(({ value }) => value === '' ? undefined : value)
    @Type(() => Number)
    @ApiPropertyOptional({
        example: 6,
        description: 'Product Quantity'
    })
    quantity?: number;

    @IsNumber()
    @IsOptional()
    @Min(0)
    @Transform(({ value }) => value === '' ? undefined : value)
    @Type(() => Number)
    @ApiPropertyOptional({
        example: 78,
        description: 'Product price'
    })
    price?: number;


    @Allow()
    @IsOptional()
    @ApiPropertyOptional({ type: 'array', items: { type: 'string', format: 'binary' } })
    image?: any[];

    @IsOptional()
    @Transform(({ value }) => (value === '' ? undefined : value))
    @IsMongoId()
    @ApiPropertyOptional({
        example: "6jkhkh82q88333838jhd9294",
        description: 'Product category'
    })
    category?: string;

    @IsOptional()
    @IsBoolean()
    @Transform(({ obj }) => obj.hasVariants === '' ? undefined : obj.hasVariants === 'true' || obj.hasVariants === true,)
    @ApiPropertyOptional({ example: true })
    hasVariants?: boolean;

    @IsOptional()
    @Transform(({ value }) => {
        try {
            return plainToInstance(ProductAttributeDto, JSON.parse(`[${value}]`).flat());
        } catch {
            return value;
        }
    })
    @IsArray()
    @ValidateNested({ each: true })
    @ApiPropertyOptional({ type: [ProductAttributeDto] })
    attributes?: ProductAttributeDto[];

    @Allow()
    @ApiPropertyOptional({ type: 'array', items: { type: 'string', format: 'binary' } })
    attributeImages?: any[];

    @IsOptional()
    @Transform(({ value }) => {
        try {
            return plainToInstance(ProductVariantDto, JSON.parse(`[${value}]`).flat());
        } catch {
            return value;
        }
    })
    @IsArray()
    @ValidateNested({ each: true })
    @ApiPropertyOptional({ type: [ProductVariantDto] })
    variants?: ProductVariantDto[];
}