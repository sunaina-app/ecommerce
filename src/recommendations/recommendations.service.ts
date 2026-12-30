import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { Products, ProductsDocument } from '../products/schemas/products.schema';

import { RecommendationQueryDto, RecommendationType } from './dto/recommendation-query.dto';

@Injectable()
export class RecommendationsService {

    constructor(
        @InjectModel(Products.name)
        private readonly productsData: Model<ProductsDocument>
    ) { }

    // Get available prices of a product
    private getAvailablePrices(product: any): number[] {

        // Variable product
        if (product.hasVariants) {

            if (!product.variants?.length) {
                return [];
            }

            return product.variants
                .filter((variant: any) =>
                    variant.isActive !== false &&
                    variant.stock > 0
                )
                .map((variant: any) => Number(variant.price))
                .filter((price: number) =>
                    Number.isFinite(price) && price >= 0
                );
        }

        // Simple product
        if (product.quantity <= 0) {
            return [];
        }

        return [Number(product.price)];
    }


    // Get original product reference price
    private getReferencePrice(
        product: any,
        variantSku?: string
    ): number {

        // Variable product
        if (product.hasVariants) {

            const availableVariants = product.variants.filter(
                (variant: any) =>
                    variant.isActive !== false &&
                    variant.stock > 0
            );

            if (variantSku) {

                const selectedVariant = availableVariants.find(
                    (variant: any) => variant.sku === variantSku
                );

                if (!selectedVariant) {
                    throw new BadRequestException(
                        'Selected variant is unavailable'
                    );
                }

                return Number(selectedVariant.price);
            }

            if (!availableVariants.length) {
                throw new BadRequestException(
                    'No available variants for this product'
                );
            }

            // Default reference price: cheapest available variant
            return Math.min(
                ...availableVariants.map(
                    (variant: any) => Number(variant.price)
                )
            );
        }

        if (product.quantity <= 0) {
            throw new BadRequestException(
                'Original product is out of stock'
            );
        }
        // Simple product
        return Number(product.price);
    }


    // Calculate recommended product price
    private getComparablePrice(
        prices: number[],
        referencePrice: number,
        type: RecommendationType
    ): number | null {

        if (type === RecommendationType.UPSELL) {

            const higherPrices = prices.filter(
                price => price > referencePrice
            );

            if (!higherPrices.length) {
                return null;
            }

            return Math.min(...higherPrices);
        }

        const lowerPrices = prices.filter(
            price => price < referencePrice
        );

        if (!lowerPrices.length) {
            return null;
        }

        return Math.max(...lowerPrices);
    }


    // Get recommendations
    async getRecommendations(
        productId: string,
        query: RecommendationQueryDto
    ) {

        if (!Types.ObjectId.isValid(productId)) {
            throw new BadRequestException('Invalid product ID');
        }

        const {
            type,
            limit = 4,
            variantSku
        } = query;

        // 1. Find original product
        const originalProduct = await this.productsData
            .findById(productId)
            .lean()
            .exec();

        if (!originalProduct) {
            throw new NotFoundException('Product not found');
        }

        // 2. Get reference price
        const referencePrice = this.getReferencePrice(
            originalProduct,
            variantSku
        );

        // 3. Find products in the same category
        const candidateProducts = await this.productsData
            .find({
                category: originalProduct.category,
                _id: { $ne: originalProduct._id }
            })
            .lean()
            .exec();

        // 4. Generate recommendations
        const upsell: any[] = [];
        const downsell: any[] = [];

        for (const candidate of candidateProducts) {

            // Get candidate's available prices
            const availablePrices = this.getAvailablePrices(candidate);

            if (!availablePrices.length) {
                continue;
            }

            // Calculate upsell price
            const upsellPrice = this.getComparablePrice(
                availablePrices,
                referencePrice,
                RecommendationType.UPSELL
            );

            // Calculate downsell price
            const downsellPrice = this.getComparablePrice(
                availablePrices,
                referencePrice,
                RecommendationType.DOWNSELL
            );

            if (upsellPrice !== null) {
                upsell.push({
                    ...candidate,
                    recommendationPrice: upsellPrice
                });
            }

            if (downsellPrice !== null) {
                downsell.push({
                    ...candidate,
                    recommendationPrice: downsellPrice
                });
            }
        }

        // 5. Sort recommendations
        upsell.sort(
            (a, b) =>
                a.recommendationPrice - b.recommendationPrice
        );

        downsell.sort(
            (a, b) =>
                b.recommendationPrice - a.recommendationPrice
        );

        // 6. Return requested type or both
        return {
            originalProduct: {
                _id: originalProduct._id,
                name: originalProduct.name,
                referencePrice
            },

            upsell: type && type !== RecommendationType.UPSELL
                ? []
                : upsell.slice(0, limit),

            downsell: type && type !== RecommendationType.DOWNSELL
                ? []
                : downsell.slice(0, limit)
        };
    }
}