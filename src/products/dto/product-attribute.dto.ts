import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
    IsArray,
    IsNotEmpty,
    IsOptional,
    IsString,
    ValidateNested
} from 'class-validator';
import { Type } from 'class-transformer';

export class AttributeValueDto {

    @IsString()
    @IsNotEmpty()
    @ApiProperty({ example: 'Black' })
    value!: string;

    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    @ApiPropertyOptional({
        example: ['black.jpg']
    })
    images?: string[];
}

export class ProductAttributeDto {

    @IsString()
    @IsNotEmpty()
    @ApiProperty({ example: 'Color' })
    name!: string;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => AttributeValueDto)
    @ApiProperty({ type: [AttributeValueDto] })
    values!: AttributeValueDto[];
}