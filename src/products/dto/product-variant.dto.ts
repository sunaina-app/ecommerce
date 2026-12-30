import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
    IsBoolean,
    IsNotEmpty,
    IsNumber,
    IsObject,
    IsOptional,
    IsString,
    Min
} from 'class-validator';
import { Type } from 'class-transformer';

export class ProductVariantDto {

    @IsString()
    @IsNotEmpty()
    @ApiProperty({ example: 'TSH-BLACK-M' })
    sku!: string;

    @IsObject()
    @ApiProperty({
        example: {
            Color: 'Black',
            Size: 'M'
        }
    })
    options!: Record<string, string>;

    @Type(() => Number)
    @IsNumber()
    @Min(0)
    @ApiProperty({ example: 499 })
    price!: number;

    @Type(() => Number)
    @IsNumber()
    @Min(0)
    @ApiProperty({ example: 15 })
    stock!: number;

    @IsOptional()
    @IsBoolean()
    @ApiPropertyOptional({ example: true })
    isActive?: boolean;
}