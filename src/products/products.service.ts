import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { newProducts } from './interfaces/products.interface';
import { ProductDto, UpdateProductDto } from './dto/products.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Products } from './schemas/products.schema';
import { Model, Types } from 'mongoose';
import { PaginationQueryDto } from 'src/common/dto/pagination-query.dto';
import { GenerateVariantsDto } from './dto/generate-variants.dto';
import { generateVariants } from './utils/generate-variants.util';
import { CategoryService } from 'src/category/category.service';

@Injectable()
export class ProductsService {

    constructor(@InjectModel(Products.name) private products: Model<Products>,
       private category: CategoryService) { }

    async createProduct(product: ProductDto, imagepath: string[]): Promise<newProducts> {

        const categoryId = new Types.ObjectId(product.category);
        const category = await this.category.findCategoryById(categoryId);
        if (!category) throw new NotFoundException(`Category with ID ${categoryId} not found`);

        if (product.hasVariants) {
            if (!product.attributes?.length) {
                throw new BadRequestException(
                    'At least one attribute is required'
                );
            }

            if (!product.variants?.length) {
                throw new BadRequestException(
                    'At least one variant is required'
                );
            }
        }

        const newProduct = new this.products({
            name: product.name,
            quantity: product.hasVariants ? 0 : product.quantity,
            price: product.hasVariants ? 0 : product.price,
            hasVariants: product.hasVariants ?? false,
            images: imagepath ?? [],
            category: new Types.ObjectId(product.category),
            attributes: product.hasVariants ? product.attributes : [],
            variants: product.hasVariants ? product.variants : [],
        });

        const saveProduct = await newProduct.save();

        const productData = saveProduct.toObject();

        return {
            ...productData,
            _id: productData._id.toString(),
        };
    }

    async updateProduct(id: Types.ObjectId, data: UpdateProductDto, imagepath: string[]): Promise<newProducts> {
        // 1. Get the current product
        const product = await this.products.findById(id);
        if (!product) throw new NotFoundException(`Product with ID ${id} not found`);

        // 2. Collect only the fields that were sent
        const updateData: any = {};
        Object.entries(data).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') updateData[key] = value;
        });
        if (imagepath?.length) updateData.images = imagepath;
        if (updateData.category) {
            const categoryId = new Types.ObjectId(updateData.category);
            const category = await this.category.findCategoryById(categoryId);
            if (!category) throw new NotFoundException(`Category with ID ${categoryId} not found`);
            updateData.category = new Types.ObjectId(updateData.category);
        }

        // 3. Use the new value if sent, otherwise the old one
        const hasVariants = data.hasVariants ?? product.hasVariants;

        if (hasVariants) {
            const attributes = data.attributes?.length ? data.attributes : product.attributes;
            const variants = data.variants?.length ? data.variants : product.variants;
            if (!attributes?.length) throw new BadRequestException('At least one attribute is required');
            if (!variants?.length) throw new BadRequestException('At least one variant is required');
            Object.assign(updateData, { attributes, variants, price: 0, quantity: 0 });
        } else {
            if (product.hasVariants && !data.price) {
                throw new BadRequestException('Price is required when removing variants');
            }
            Object.assign(updateData, { attributes: [], variants: [] });
        }

        // 4. Save
        product.set(updateData);
        const productData = (await product.save()).toObject();
        return { ...productData, _id: productData._id.toString() };
    }


    async deleteOneProduct(id: Types.ObjectId): Promise<newProducts> {

        const deletedProduct = await this.products.findByIdAndDelete(id);

        if (!deletedProduct) {
            throw new NotFoundException(`Product with ID ${id} not found`);
        }

        const productData = deletedProduct.toObject();

        return {
            ...productData,
            _id: productData._id.toString(),
        }
    }

    async deleteAllProduct() {

        const result = await this.products.deleteMany({});

        return {
            deletedCount: result.deletedCount,
        };
    }

    async listAllProducts(paginationDto: PaginationQueryDto): Promise<newProducts[]> {

        const page = paginationDto.page ?? 1;
        const limit = paginationDto.limit ?? 10;

        const skip = (page - 1) * limit;

        const result = await this.products.find().skip(skip).limit(limit).exec();

        const productData = result.map(product => {
            const data = product.toObject();

            return {
                ...data,
                _id: data._id.toString(),
            };
        });

        return productData;
    }

    async findOneProduct(id: Types.ObjectId): Promise<newProducts> {
        const product = await this.products.findById(id);

        if (!product) {
            throw new NotFoundException(`Product with ${id} not found`)
        }

        const productData = product.toObject();

        return {
            ...productData,
            _id: productData._id.toString(),
        }
    }

    async findByProductIds(productIds: Types.ObjectId[]) {
        return await this.products.find({
            _id: { $in: productIds },
        })
    }


    async generateProductVariants(dto: GenerateVariantsDto) {


        if (!dto.attributes || dto.attributes.length === 0) {
            throw new BadRequestException(
                'At least one attribute is required'
            );
        }

        // Validate attribute names
        const names = dto.attributes.map(attribute =>
            attribute.name.trim().toLowerCase()
        );

        if (new Set(names).size !== names.length) {
            throw new BadRequestException(
                'Duplicate attribute names are not allowed'
            );
        }

        // Validate attribute values
        for (const attribute of dto.attributes) {

            const values = attribute.values.map(item =>
                item.value.trim().toLowerCase()
            );

            if (!values.length || values.some(value => !value)) {
                throw new BadRequestException(
                    `${attribute.name} must have at least one valid value`
                );
            }

            if (new Set(values).size !== values.length) {
                throw new BadRequestException(
                    `Duplicate values found in ${attribute.name}`
                );
            }
        }

        // Calculate combinations before generating
        const totalVariants = dto.attributes.reduce(
            (total, attribute) => total * attribute.values.length,
            1
        );

        if (totalVariants > 100) {
            throw new BadRequestException(
                'Maximum 100 variants are allowed'
            );
        }

        const combinations = generateVariants(dto.attributes);

        return {
            totalVariants: combinations.length,

            variants: combinations.map(options => ({
                options,
                price: 0,
                stock: 0,
                isActive: true
            }))
        };
    }

}