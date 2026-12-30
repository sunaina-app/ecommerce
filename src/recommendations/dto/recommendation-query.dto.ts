import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
    IsEnum,
    IsInt,
    IsOptional,
    IsString,
    Max,
    Min
} from 'class-validator';

export enum RecommendationType {
    UPSELL = 'upsell',
    DOWNSELL = 'downsell'
}

export class RecommendationQueryDto {

    @ApiPropertyOptional({
        enum: RecommendationType,
        example: 'upsell'
    })
    @IsOptional()
    @IsEnum(RecommendationType)
    type?: RecommendationType;

    @ApiPropertyOptional({
        example: 4,
        default: 4
    })
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(20)
    limit: number = 4;

    @ApiPropertyOptional({
        example: 'TSH-BLACK-M',
        description: 'Optional selected variant SKU'
    })
    @IsOptional()
    @IsString()
    variantSku?: string;
}