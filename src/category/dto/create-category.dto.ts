import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsMongoId, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateCategoryDto {

    @IsString()
    @IsNotEmpty()
    @ApiProperty({
        example: 'Electronics',
        description: 'Category name should be there'
    })
    name!: string;

    @IsString()
    @IsNotEmpty()
    @ApiProperty({
        example: 'electronics',
        description: 'Category slug should be there'
    })
    slug!: string;

    @IsOptional()
    @IsMongoId()
    @ApiPropertyOptional({
        example: '66d8f1c2a4b5e6f789123456',
        description: 'Category id should be there if you add sub category'
    })
    parent?: string;

    @IsOptional()
    @IsBoolean()
    @ApiPropertyOptional({
        example: 'true',
        description: 'Category is active or not'
    })
    isActive?: boolean;
}