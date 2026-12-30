import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import {
    Products,
    ProductsSchema
} from '../products/schemas/products.schema';

import { RecommendationsController } from './recommendations.controller';
import { RecommendationsService } from './recommendations.service';

@Module({
    imports: [
        MongooseModule.forFeature([
            {
                name: Products.name,
                schema: ProductsSchema
            }
        ])
    ],

    controllers: [
        RecommendationsController
    ],

    providers: [
        RecommendationsService
    ],

    exports: [
        RecommendationsService
    ]
})
export class RecommendationsModule {}