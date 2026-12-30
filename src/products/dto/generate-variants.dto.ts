import { ApiProperty } from '@nestjs/swagger';
import {
    IsArray,
    IsNotEmpty,
    IsString,
    ValidateNested
} from 'class-validator';
import { Type } from 'class-transformer';

import { ProductAttributeDto } from './product-attribute.dto';

export class GenerateVariantsDto {

    @IsString()
    @IsNotEmpty()
    @ApiProperty({ example: "Men's T-Shirt" })
    name!: string;

    
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => ProductAttributeDto)
    @ApiProperty({ type: [ProductAttributeDto] })
    attributes!: ProductAttributeDto[];
}