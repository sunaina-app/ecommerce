import {
    Controller,
    Get,
    Param,
    Query
} from '@nestjs/common';

import {
    ApiOperation,
    ApiParam,
    ApiQuery,
    ApiTags
} from '@nestjs/swagger';

import { RecommendationsService } from './recommendations.service';

import { RecommendationQueryDto } from './dto/recommendation-query.dto';

@ApiTags('Recommendations')
@Controller('recommendations')
export class RecommendationsController {

    constructor(
        private readonly recommendationsService: RecommendationsService
    ) {}

    @Get(':productId')
    @ApiOperation({
        summary: 'Get automatic upsell and downsell recommendations'
    })
    @ApiParam({
        name: 'productId',
        description: 'Original product MongoDB ID'
    })
    @ApiQuery({type: RecommendationQueryDto})
    getRecommendations(
        @Param('productId') productId: string,
        @Query() query: RecommendationQueryDto
    ) {

        return this.recommendationsService.getRecommendations(
            productId,
            query
        );
    }
}